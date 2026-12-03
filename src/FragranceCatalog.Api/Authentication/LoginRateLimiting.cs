using System.Threading.RateLimiting;
using FragranceCatalog.Api.Common;
using Microsoft.AspNetCore.RateLimiting;

namespace FragranceCatalog.Api.Authentication;

/// <summary>
/// Limits login attempts per client IP, on top of the account lockout, so nobody can try passwords quickly against many accounts.
/// Behind a reverse proxy the IP is the proxy's unless forwarded headers are applied first.
/// </summary>
internal static class LoginRateLimiting
{
    public const string PolicyName = "Login";

    public const int AttemptsPerWindow = 10;

    public const int WindowMinutes = 1;

    public const string TooManyLoginAttempts = nameof(TooManyLoginAttempts);
    private const string UnknownClient = "unknown";

    public static IServiceCollection AddLoginRateLimiting(this IServiceCollection services) =>
        services.AddRateLimiter(limiter =>
        {
            limiter.AddPolicy(PolicyName, context => RateLimitPartition.GetFixedWindowLimiter(ClientKeyOf(context), _ => WindowOptions()));
            limiter.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            limiter.OnRejected = RejectAsync;
        });

    private static string ClientKeyOf(HttpContext context) => context.Connection.RemoteIpAddress?.ToString() ?? UnknownClient;

    private static FixedWindowRateLimiterOptions WindowOptions() => new()
    {
        PermitLimit = AttemptsPerWindow,
        Window = TimeSpan.FromMinutes(WindowMinutes),
        QueueLimit = 0,
    };

    private static async ValueTask RejectAsync(OnRejectedContext context, CancellationToken cancellationToken)
    {
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
        {
            context.HttpContext.Response.Headers.RetryAfter = ((int)Math.Ceiling(retryAfter.TotalSeconds)).ToString(System.Globalization.CultureInfo.InvariantCulture);
        }

        var problem = ResultHttpExtensions.ToProblem(StatusCodes.Status429TooManyRequests, [new ProblemError(AuthenticationErrors.TooManyLoginAttempts, null, null)]);
        await problem.ExecuteAsync(context.HttpContext);
    }
}
