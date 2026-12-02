using System.Reflection;
using FragranceCatalog.Application.Sync;
using FragranceCatalog.Domain.Sync;
using FragranceCatalog.Infrastructure.Sync;
using Hangfire;
using Microsoft.Extensions.DependencyInjection;
using NSubstitute;

namespace FragranceCatalog.Infrastructure.Tests.Sync;

public sealed class SupplierSyncJobTests
{
    private static readonly MethodInfo _runMethod = typeof(SupplierSyncJob).GetMethod(nameof(SupplierSyncJob.RunAsync))!;

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public void RunAsync_Attributes_NeverRetryAutomatically()
    {
        var retry = _runMethod.GetCustomAttribute<AutomaticRetryAttribute>();

        retry.ShouldNotBeNull();
        retry.Attempts.ShouldBe(0);
    }

    [Fact]
    public void RunAsync_Attributes_PreventConcurrentExecutionWithAShortWait()
    {
        var attribute = _runMethod.GetCustomAttribute<DisableConcurrentExecutionAttribute>();

        attribute.ShouldNotBeNull();
        SupplierSyncJob.ConcurrentExecutionTimeoutSeconds.ShouldBeLessThanOrEqualTo(30);
    }

    [Fact]
    public async Task RunAsync_TwoExecutions_EachUsesItsOwnSupplierSource()
    {
        var createdSources = new List<ISupplierCatalogSource>();
        await using var provider = BuildProvider(createdSources);
        var job = new SupplierSyncJob(provider.GetRequiredService<IServiceScopeFactory>());

        await job.RunAsync(SyncTrigger.Manual, Token);
        await job.RunAsync(SyncTrigger.Scheduled, Token);

        createdSources.Count.ShouldBe(2);
        createdSources[0].ShouldNotBeSameAs(createdSources[1]);
    }

    private static ServiceProvider BuildProvider(List<ISupplierCatalogSource> createdSources)
    {
        var store = Substitute.For<ICatalogSyncStore>();
        store.GetRunningRunsAsync(Arg.Any<CancellationToken>()).Returns([]);
        store.GetSettingsAsync(Arg.Any<CancellationToken>()).Returns(SyncSettings.CreateDefault());

        return new ServiceCollection()
            .AddLogging()
            .AddSingleton(TimeProvider.System)
            .AddSingleton(store)
            .AddScoped<ISupplierCatalogSource>(_ =>
            {
                var source = Substitute.For<ISupplierCatalogSource>();
                source.GetProductUrlsAsync(Arg.Any<SupplierRequestPacing>(), Arg.Any<CancellationToken>()).Returns([]);
                createdSources.Add(source);
                return source;
            })
            .AddScoped<CloseInterruptedSyncRuns>()
            .AddScoped<SyncSupplierCatalog>()
            .BuildServiceProvider(validateScopes: true);
    }
}
