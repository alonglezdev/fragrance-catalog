using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Sync;
using Hangfire;
using Hangfire.Common;
using Microsoft.Extensions.Options;
using NSubstitute;

namespace FragranceCatalog.Infrastructure.Tests.Sync;

public sealed class HangfireSyncSchedulerTests
{
    private readonly IRecurringJobManager _recurringJobs = Substitute.For<IRecurringJobManager>();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ApplyScheduleAsync_DailySyncOn_SchedulesTheSyncJobAtTheTimeAndZone()
    {
        var settings = SyncSettings.CreateDefault();
        settings.Update(true, new TimeOnly(5, 30), "America/Cancun", 20, 1000, 30);

        await CreateScheduler().ApplyScheduleAsync(settings, Token);

        _recurringJobs.Received(1).AddOrUpdate(
            HangfireSyncScheduler.DailySyncJobId,
            Arg.Is<Job>(job => job.Type == typeof(SupplierSyncJob) && Equals(job.Args[0], SyncTrigger.Scheduled)),
            "30 5 * * *",
            Arg.Is<RecurringJobOptions>(options => options.TimeZone.Id == "America/Cancun"));
        _recurringJobs.DidNotReceive().RemoveIfExists(Arg.Any<string>());
    }

    [Fact]
    public async Task ApplyScheduleAsync_DailySyncOff_RemovesTheJob()
    {
        var settings = SyncSettings.CreateDefault();
        settings.Update(false, settings.DailySyncTime, settings.TimeZoneId, 20, 1000, 30);

        await CreateScheduler().ApplyScheduleAsync(settings, Token);

        _recurringJobs.Received(1).RemoveIfExists(HangfireSyncScheduler.DailySyncJobId);
        _recurringJobs.DidNotReceiveWithAnyArgs().AddOrUpdate(default!, default!, default!, default!);
    }

    [Fact]
    public async Task ApplyScheduleAsync_EnvironmentTurnsDailyJobOff_RemovesTheJobEvenIfSettingsHaveItOn()
    {
        var settings = SyncSettings.CreateDefault();

        await CreateScheduler(scheduleDailyJob: false).ApplyScheduleAsync(settings, Token);

        settings.IsDailySyncEnabled.ShouldBeTrue();
        _recurringJobs.Received(1).RemoveIfExists(HangfireSyncScheduler.DailySyncJobId);
        _recurringJobs.DidNotReceiveWithAnyArgs().AddOrUpdate(default!, default!, default!, default!);
    }

    private HangfireSyncScheduler CreateScheduler(bool scheduleDailyJob = true) =>
        new(_recurringJobs, Options.Create(new SyncJobOptions { ScheduleDailyJob = scheduleDailyJob }));
}
