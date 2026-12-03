using System.Reflection;
using FragranceCatalog.Application.Common;
using FragranceCatalog.Domain.Pricing;

namespace FragranceCatalog.Api.Common;

/// <summary>
/// Every code a <see cref="ProblemError"/> can carry, found by convention so the OpenAPI enum follows the code without a list to keep in step:
/// the names of every public enum in Domain whose name ends in <c>ErrorCode</c>, and the public string constants of every class
/// in Application or Api whose name ends in <c>Errors</c>. A new code only needs to follow that convention.
/// </summary>
internal static class ApiErrorCodes
{
    private const string ErrorCodeEnumSuffix = "ErrorCode";
    private const string ErrorClassSuffix = "Errors";

    public static IReadOnlyList<string> All { get; } = DomainErrorCodes()
        .Concat(ErrorClassCodes(typeof(Error).Assembly))
        .Concat(ErrorClassCodes(typeof(ApiErrorCodes).Assembly))
        .Distinct(StringComparer.Ordinal)
        .Order(StringComparer.Ordinal)
        .ToList();

    private static IEnumerable<string> DomainErrorCodes() => typeof(PricingRule).Assembly
        .GetExportedTypes()
        .Where(type => type.IsEnum && type.Name.EndsWith(ErrorCodeEnumSuffix, StringComparison.Ordinal))
        .SelectMany(Enum.GetNames);

    private static IEnumerable<string> ErrorClassCodes(Assembly assembly) => assembly
        .GetTypes()
        .Where(type => type.IsClass && type.Name.EndsWith(ErrorClassSuffix, StringComparison.Ordinal))
        .SelectMany(CodeConstantsOf);

    private static IEnumerable<string> CodeConstantsOf(Type errorClass) => errorClass
        .GetFields(BindingFlags.Public | BindingFlags.Static)
        .Where(field => field.IsLiteral && field.FieldType == typeof(string))
        .Select(field => (string)field.GetRawConstantValue()!);
}
