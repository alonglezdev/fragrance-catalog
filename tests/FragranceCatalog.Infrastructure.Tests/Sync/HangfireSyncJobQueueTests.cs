using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Sync;
using Hangfire;
using Hangfire.Common;
using Hangfire.States;
using Hangfire.Storage;
using Hangfire.Storage.Monitoring;
using NSubstitute;

namespace FragranceCatalog.Infrastructure.Tests.Sync;

public sealed class HangfireSyncJobQueueTests
{
    private static readonly Job _syncJob = Job.FromExpression<SupplierSyncJob>(job => job.RunAsync(SyncTrigger.Manual, CancellationToken.None));
    private static readonly Job _otherJob = Job.FromExpression(() => Console.WriteLine());

    private readonly IBackgroundJobClient _jobs = Substitute.For<IBackgroundJobClient>();
    private readonly IMonitoringApi _monitoring = Substitute.For<IMonitoringApi>();
    private readonly JobStorage _storage = Substitute.For<JobStorage>();

    public HangfireSyncJobQueueTests()
    {
        _storage.GetMonitoringApi().Returns(_monitoring);
        WithEnqueued();
        WithFetched();
        WithProcessing();
    }

    [Fact]
    public void EnqueueManualSync_Called_EnqueuesTheSyncJobAsManual()
    {
        CreateQueue().EnqueueManualSync();

        _jobs.Received(1).Create(
            Arg.Is<Job>(job => job.Type == typeof(SupplierSyncJob)
                && job.Method.Name == nameof(SupplierSyncJob.RunAsync)
                && Equals(job.Args[0], SyncTrigger.Manual)),
            Arg.Any<EnqueuedState>());
    }

    [Fact]
    public void HasPendingSync_EmptyQueue_IsFalse()
    {
        CreateQueue().HasPendingSync().ShouldBeFalse();
    }

    [Fact]
    public void HasPendingSync_OnlyOtherJobsQueued_IsFalse()
    {
        WithEnqueued(_otherJob);
        WithProcessing(_otherJob);

        CreateQueue().HasPendingSync().ShouldBeFalse();
    }

    [Fact]
    public void HasPendingSync_SyncWaitingInQueue_IsTrue()
    {
        WithEnqueued(_otherJob, _syncJob);

        CreateQueue().HasPendingSync().ShouldBeTrue();
    }

    [Fact]
    public void HasPendingSync_SyncTakenByWorkerButNotStarted_IsTrue()
    {
        WithFetched(_syncJob);

        CreateQueue().HasPendingSync().ShouldBeTrue();
    }

    [Fact]
    public void HasPendingSync_SyncInProgress_IsTrue()
    {
        WithProcessing(_syncJob);

        CreateQueue().HasPendingSync().ShouldBeTrue();
    }

    private HangfireSyncJobQueue CreateQueue() => new(_jobs, _storage);

    private void WithEnqueued(params Job[] jobs)
    {
        _monitoring.EnqueuedCount(EnqueuedState.DefaultQueue).Returns(jobs.Length);
        _monitoring.EnqueuedJobs(EnqueuedState.DefaultQueue, 0, jobs.Length)
            .Returns(ListOf(jobs.Select(job => new EnqueuedJobDto { Job = job })));
    }

    private void WithFetched(params Job[] jobs)
    {
        _monitoring.FetchedCount(EnqueuedState.DefaultQueue).Returns(jobs.Length);
        _monitoring.FetchedJobs(EnqueuedState.DefaultQueue, 0, jobs.Length)
            .Returns(ListOf(jobs.Select(job => new FetchedJobDto { Job = job })));
    }

    private void WithProcessing(params Job[] jobs)
    {
        _monitoring.ProcessingCount().Returns(jobs.Length);
        _monitoring.ProcessingJobs(0, jobs.Length).Returns(ListOf(jobs.Select(job => new ProcessingJobDto { Job = job })));
    }

    private static JobList<T> ListOf<T>(IEnumerable<T> items) =>
        new(items.Select((item, index) => new KeyValuePair<string, T>(index.ToString(System.Globalization.CultureInfo.InvariantCulture), item)));
}
