using System.Net;
using System.Text.Json;
using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Sync;
using Hangfire;
using Hangfire.Common;
using Hangfire.States;
using Hangfire.Storage;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using NSubstitute;

namespace FragranceCatalog.Api.Tests;

public sealed class AdminSyncEndpointsTests(PostgresContainerFixture postgres)
{
    private static readonly DateTimeOffset _interruptedSyncStartedAt = new(2026, 11, 1, 4, 0, 0, TimeSpan.Zero);

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task StartSync_NoSyncRunning_AcceptsAndEnqueuesOneSync()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        using var client = await api.CreateSignedInClientAsync(Token);

        var response = await client.PostAsync("/api/admin/sync", null, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.Accepted);
        api.SyncJobQueue.Received(1).EnqueueManualSync();
    }

    [Fact]
    public async Task StartSync_SyncRunning_ReturnsConflictAndEnqueuesNothing()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        using var client = await api.CreateSignedInClientAsync(Token);
        await SaveRunningRunAsync(api);

        var response = await client.PostAsync("/api/admin/sync", null, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe(SyncErrors.SyncAlreadyRunning);
        api.SyncJobQueue.DidNotReceive().EnqueueManualSync();
    }

    [Fact]
    public async Task StartSync_TwoRequestsInARow_SecondIsConflictAndOnlyOneJobIsQueued()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token, usesHangfireJobQueue: true);
        using var client = await api.CreateSignedInClientAsync(Token);

        var first = await client.PostAsync("/api/admin/sync", null, Token);
        var second = await client.PostAsync("/api/admin/sync", null, Token);

        first.StatusCode.ShouldBe(HttpStatusCode.Accepted, await first.Content.ReadAsStringAsync(Token));
        second.StatusCode.ShouldBe(HttpStatusCode.Conflict, await second.Content.ReadAsStringAsync(Token));
        var problem = await second.Content.ReadFromJsonAsync<JsonElement>(Token);
        problem.GetProperty("errors")[0].GetProperty("code").GetString().ShouldBe(SyncErrors.SyncAlreadyRunning);
        var statistics = api.Services.GetRequiredService<JobStorage>().GetMonitoringApi().GetStatistics();
        (statistics.Enqueued + statistics.Processing + statistics.Succeeded + statistics.Failed).ShouldBe(1);
    }

    [Fact]
    public async Task Startup_DailyJobAllowed_RegistersTheRecurringJob()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);

        var recurringJobIds = RecurringJobIdsOf(api.Services);

        recurringJobIds.ShouldBe(["daily-supplier-sync"]);
    }

    [Fact]
    public async Task Startup_DailyJobTurnedOffByConfiguration_RegistersNoRecurringJobAndManualSyncStillWorks()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token, usesHangfireJobQueue: true);
        await using var withoutDailyJob = api.WithWebHostBuilder(builder => builder.UseSetting("Sync:ScheduleDailyJob", "false"));
        using var client = withoutDailyJob.CreateClient(new() { BaseAddress = new Uri("https://localhost") });
        await client.PostAsJsonAsync(
            "/api/auth/login",
            new { Email = CatalogApiFactory.AdminEmail, Password = CatalogApiFactory.AdminPassword },
            Token);

        var response = await client.PostAsync("/api/admin/sync", null, Token);

        RecurringJobIdsOf(withoutDailyJob.Services).ShouldBeEmpty();
        response.StatusCode.ShouldBe(HttpStatusCode.Accepted);
        withoutDailyJob.Services.GetRequiredService<JobStorage>().GetMonitoringApi().EnqueuedCount("default").ShouldBe(1);
    }

    [Fact]
    public async Task Startup_RunLeftRunning_ClosesItAsInterruptedAndAcceptsANewSync()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        var orphanedRun = await SaveRunningRunAsync(api);

        using var client = await api.CreateSignedInClientAsync(Token);
        var response = await client.PostAsync("/api/admin/sync", null, Token);

        var closedRun = await LoadRunAsync(api, orphanedRun.Id);
        closedRun.Status.ShouldBe(SyncStatus.Failed);
        closedRun.FinishedAt.ShouldNotBeNull();
        var error = closedRun.Errors.ShouldHaveSingleItem();
        error.Url.ShouldBe(CloseInterruptedSyncRuns.SyncErrorLocation);
        error.Message.ShouldBe(CloseInterruptedSyncRuns.InterruptedMessage);
        response.StatusCode.ShouldBe(HttpStatusCode.Accepted);
        api.SyncJobQueue.Received(1).EnqueueManualSync();
    }

    [Fact]
    public async Task Startup_SyncJobsInProgressAndInQueue_DeletesTheOneInProgressAndKeepsTheQueuedOne()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        var jobs = api.Services.GetRequiredService<IBackgroundJobClient>();
        using var connection = api.Services.GetRequiredService<JobStorage>().GetConnection();
        var interruptedJobId = EnqueueSync(jobs);
        using var fetchedJob = connection.FetchNextJob([EnqueuedState.DefaultQueue], Token);
        jobs.ChangeState(interruptedJobId, new InProgressState()).ShouldBeTrue();
        var queuedJobId = EnqueueSync(jobs);

        await using var restartedApi = api.WithWebHostBuilder(_ => { });
        _ = restartedApi.Services;

        fetchedJob.JobId.ShouldBe(interruptedJobId);
        connection.GetStateData(interruptedJobId).Name.ShouldBe(DeletedState.StateName);
        connection.GetStateData(queuedJobId).Name.ShouldBe(EnqueuedState.StateName);
    }

    [Fact]
    public async Task GetRun_ClosedOrphanedRun_ReturnsItWithItsError()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        var orphanedRun = await SaveRunningRunAsync(api);
        using var client = await api.CreateSignedInClientAsync(Token);

        var history = await client.GetFromJsonAsync<JsonElement>("/api/admin/sync/runs", Token);
        var detail = await client.GetFromJsonAsync<JsonElement>($"/api/admin/sync/runs/{orphanedRun.Id}", Token);

        history.GetProperty("totalCount").GetInt32().ShouldBe(1);
        detail.GetProperty("run").GetProperty("status").GetString().ShouldBe("Failed");
        detail.GetProperty("errors")[0].GetProperty("url").GetString().ShouldBe(CloseInterruptedSyncRuns.SyncErrorLocation);
        detail.GetProperty("errors")[0].GetProperty("kind").GetString().ShouldBe("Interrupted");
        detail.GetProperty("errors")[0].GetProperty("product").ValueKind.ShouldBe(JsonValueKind.Null);
        detail.GetProperty("run").GetProperty("failureReason").GetString().ShouldBe("Interrupted");
        history.GetProperty("items")[0].GetProperty("failureReason").GetString().ShouldBe("Interrupted");
    }

    [Fact]
    public async Task GetSchedule_DailySyncOn_ReturnsTheNextRunInUtc()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        await using var atFixedTime = api.WithWebHostBuilder(builder => builder.ConfigureTestServices(
            services => services.AddSingleton<TimeProvider>(new FixedTimeProvider(new DateTimeOffset(2026, 12, 17, 11, 0, 0, TimeSpan.Zero)))));
        using var client = atFixedTime.CreateClient(new() { BaseAddress = new Uri("https://localhost") });
        await client.PostAsJsonAsync("/api/auth/login", new { Email = CatalogApiFactory.AdminEmail, Password = CatalogApiFactory.AdminPassword }, Token);

        var schedule = await client.GetFromJsonAsync<JsonElement>("/api/admin/sync/schedule", Token);

        schedule.GetProperty("isDailySyncOn").GetBoolean().ShouldBeTrue();
        schedule.GetProperty("dailySyncTime").GetString().ShouldBe("04:00:00");
        schedule.GetProperty("nextRunAt").GetDateTimeOffset().ShouldBe(new DateTimeOffset(2026, 12, 18, 10, 0, 0, TimeSpan.Zero));
    }

    [Fact]
    public async Task GetSchedule_DailyJobTurnedOffByConfiguration_ReturnsOffWithoutNextRun()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        await using var withoutDailyJob = api.WithWebHostBuilder(builder => builder.UseSetting("Sync:ScheduleDailyJob", "false"));
        using var client = withoutDailyJob.CreateClient(new() { BaseAddress = new Uri("https://localhost") });
        await client.PostAsJsonAsync("/api/auth/login", new { Email = CatalogApiFactory.AdminEmail, Password = CatalogApiFactory.AdminPassword }, Token);

        var schedule = await client.GetFromJsonAsync<JsonElement>("/api/admin/sync/schedule", Token);

        schedule.GetProperty("isDailySyncOn").GetBoolean().ShouldBeFalse();
        schedule.GetProperty("nextRunAt").ValueKind.ShouldBe(JsonValueKind.Null);
        schedule.GetProperty("lastSucceededAt").ValueKind.ShouldBe(JsonValueKind.Null);
    }
    private static string EnqueueSync(IBackgroundJobClient jobs) =>
        jobs.Enqueue<SupplierSyncJob>(job => job.RunAsync(SyncTrigger.Manual, CancellationToken.None));

    private static List<string> RecurringJobIdsOf(IServiceProvider services)
    {
        using var connection = services.GetRequiredService<JobStorage>().GetConnection();
        return connection.GetRecurringJobs().Select(job => job.Id).ToList();
    }

    private static async Task<SyncRun> SaveRunningRunAsync(CatalogApiFactory api)
    {
        var run = SyncRun.Start(SyncTrigger.Scheduled, _interruptedSyncStartedAt);
        await using var context = api.CreateDbContext();
        context.SyncRuns.Add(run);
        await context.SaveChangesAsync(Token);
        return run;
    }

    private static async Task<SyncRun> LoadRunAsync(CatalogApiFactory api, Guid runId)
    {
        await using var context = api.CreateDbContext();
        return await context.SyncRuns.AsNoTracking().Include(run => run.Errors).SingleAsync(run => run.Id == runId, Token);
    }

    private sealed class InProgressState : IState
    {
        public string Name => ProcessingState.StateName;

        public string Reason => "Left in progress by a restart";

        public bool IsFinal => false;

        public bool IgnoreJobLoadException => false;

        public Dictionary<string, string> SerializeData() => new()
        {
            ["StartedAt"] = JobHelper.SerializeDateTime(_interruptedSyncStartedAt.UtcDateTime),
            ["ServerId"] = "stopped-server",
            ["WorkerId"] = "stopped-worker",
        };
    }
}
