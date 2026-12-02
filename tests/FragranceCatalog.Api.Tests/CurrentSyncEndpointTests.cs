using System.Net;
using System.Text.Json;
using FragranceCatalog.Domain.Sync;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Api.Tests;

public sealed class CurrentSyncEndpointTests(PostgresContainerFixture postgres)
{
    private const string CurrentPath = "/api/admin/sync/current";

    private static readonly DateTimeOffset _startedAt = new(2026, 11, 3, 4, 0, 0, TimeSpan.Zero);
    private static readonly DateTimeOffset _downloadStartedAt = _startedAt.AddSeconds(5);

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task GetCurrent_NothingQueuedOrRunning_ReturnsNoContent()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        using var client = await api.CreateSignedInClientAsync(Token);

        var response = await client.GetAsync(CurrentPath, Token);

        response.StatusCode.ShouldBe(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task GetCurrent_SyncQueuedWithoutRun_ReturnsQueued()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token, usesHangfireJobQueue: true);
        using var client = await api.CreateSignedInClientAsync(Token);
        (await client.PostAsync("/api/admin/sync", null, Token)).StatusCode.ShouldBe(HttpStatusCode.Accepted);

        var current = await client.GetFromJsonAsync<JsonElement>(CurrentPath, Token);

        current.GetProperty("status").GetString().ShouldBe("Queued");
        current.GetProperty("runId").ValueKind.ShouldBe(JsonValueKind.Null);
    }

    [Fact]
    public async Task GetCurrent_RunDownloading_ReturnsProgressAndRemainingTimeFromRealPace()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        await using var atFixedTime = api.WithWebHostBuilder(builder => builder.ConfigureTestServices(
            services => services.AddSingleton<TimeProvider>(new FixedTimeProvider(_downloadStartedAt.AddSeconds(40)))));
        using var client = atFixedTime.CreateClient(new() { BaseAddress = new Uri("https://localhost") });
        await client.PostAsJsonAsync("/api/auth/login", new { Email = CatalogApiFactory.AdminEmail, Password = CatalogApiFactory.AdminPassword }, Token);
        var run = await SaveDownloadingRunAsync(api, totalProductCount: 100, processedProductCount: 20);

        var current = await client.GetFromJsonAsync<JsonElement>(CurrentPath, Token);

        current.GetProperty("status").GetString().ShouldBe("Running");
        current.GetProperty("runId").GetGuid().ShouldBe(run.Id);
        current.GetProperty("stage").GetString().ShouldBe("DownloadingProducts");
        current.GetProperty("totalProductCount").GetInt32().ShouldBe(100);
        current.GetProperty("processedProductCount").GetInt32().ShouldBe(20);
        current.GetProperty("errorCount").GetInt32().ShouldBe(0);
        current.GetProperty("percentComplete").GetDecimal().ShouldBe(20.0m);
        current.GetProperty("startedAt").GetDateTimeOffset().ShouldBe(_startedAt);
        current.GetProperty("estimatedRemainingSeconds").GetInt32().ShouldBe(160);
    }

    [Fact]
    public async Task ListRuns_RunDownloading_IncludesStageAndCounts()
    {
        await using var api = await CatalogApiFactory.CreateWithMigratedDatabaseAsync(postgres, Token);
        using var client = await api.CreateSignedInClientAsync(Token);
        await SaveDownloadingRunAsync(api, totalProductCount: 100, processedProductCount: 20);

        var history = await client.GetFromJsonAsync<JsonElement>("/api/admin/sync/runs", Token);

        var run = history.GetProperty("items")[0];
        run.GetProperty("stage").GetString().ShouldBe("DownloadingProducts");
        run.GetProperty("totalProductCount").GetInt32().ShouldBe(100);
        run.GetProperty("processedProductCount").GetInt32().ShouldBe(20);
    }

    private static async Task<SyncRun> SaveDownloadingRunAsync(CatalogApiFactory api, int totalProductCount, int processedProductCount)
    {
        var run = SyncRun.Start(SyncTrigger.Manual, _startedAt);
        run.BeginDownloadingProducts(totalProductCount, _downloadStartedAt);
        for (var processed = 0; processed < processedProductCount; processed++)
        {
            run.RecordProductProcessed(_downloadStartedAt.AddSeconds(processed));
        }

        await using var context = api.CreateDbContext();
        context.SyncRuns.Add(run);
        await context.SaveChangesAsync(Token);
        return run;
    }
}
