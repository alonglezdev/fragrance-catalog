using System.Reflection;
using FragranceCatalog.Application.Catalog;

namespace FragranceCatalog.Application.Tests.Catalog;

public sealed class PublicDtoTests
{
    private static readonly string[] _forbiddenNameParts = ["Cost", "Profit", "Margin", "Supplier", "SourceUrl", "Rule"];

    private static readonly Assembly _applicationAssembly = typeof(SearchCatalog).Assembly;

    private static IEnumerable<Type> PublicDtoTypes =>
        _applicationAssembly.GetTypes()
            .Where(type => type.Namespace == typeof(SearchCatalog).Namespace && type.Name.EndsWith("Dto", StringComparison.Ordinal));

    [Fact]
    public void PublicDtos_InCatalogFeature_AreFound()
    {
        PublicDtoTypes.ShouldContain(typeof(CatalogProductDto));
        PublicDtoTypes.ShouldContain(typeof(CatalogProductDetailDto));
        PublicDtoTypes.ShouldContain(typeof(CatalogPageDto));
        PublicDtoTypes.ShouldContain(typeof(CatalogBrandDto));
        PublicDtoTypes.ShouldContain(typeof(StoreInfoDto));
    }

    [Fact]
    public void PublicDtos_AnyReachableProperty_NeverExposesInternalData()
    {
        var properties = ReachableTypes(PublicDtoTypes).SelectMany(PropertiesOf).ToList();

        properties.ShouldNotBeEmpty();
        properties
            .Where(property => HasForbiddenPart(property.Name))
            .Select(property => $"{property.DeclaringType!.Name}.{property.Name}")
            .ShouldBeEmpty();
    }

    [Fact]
    public void ReachableTypes_ListOfAnotherType_FollowsTheElementType()
    {
        var types = ReachableTypes([typeof(CatalogPageDto)]);

        types.ShouldContain(typeof(CatalogProductDto));
    }

    [Fact]
    public void ReachableTypes_PropertyTypeWithoutDtoSuffix_IsInspectedAndItsCostDetected()
    {
        var types = ReachableTypes([typeof(CatalogProductDetails)]);

        types.ShouldContain(typeof(CatalogProductRecord));
        types.SelectMany(PropertiesOf).Select(property => property.Name).Where(HasForbiddenPart).ShouldContain(nameof(CatalogProductRecord.Cost));
    }

    [Theory]
    [InlineData("SupplierCost")]
    [InlineData("ProfitAmount")]
    [InlineData("LowMarginThreshold")]
    [InlineData("AppliedRuleId")]
    [InlineData("SourceUrl")]
    public void HasForbiddenPart_NameContainingForbiddenWord_IsDetected(string name)
    {
        HasForbiddenPart(name).ShouldBeTrue();
    }

    [Fact]
    public void StoreInfoDto_AnyProperty_DoesNotExposeTheMessageTemplate()
    {
        var names = typeof(StoreInfoDto).GetProperties().Select(property => property.Name);

        names.ShouldNotContain(name => name.Contains("Template", StringComparison.Ordinal));
    }

    private static bool HasForbiddenPart(string name) =>
        _forbiddenNameParts.Any(part => name.Contains(part, StringComparison.OrdinalIgnoreCase));

    private static PropertyInfo[] PropertiesOf(Type type) => type.GetProperties(BindingFlags.Public | BindingFlags.Instance);

    private static HashSet<Type> ReachableTypes(IEnumerable<Type> roots)
    {
        var visited = new HashSet<Type>();
        var pending = new Stack<Type>(roots);
        while (pending.TryPop(out var type))
        {
            if (!visited.Add(type))
            {
                continue;
            }

            foreach (var propertyType in PropertiesOf(type).SelectMany(property => ApplicationTypesIn(property.PropertyType)))
            {
                pending.Push(propertyType);
            }
        }

        return visited;
    }

    private static IEnumerable<Type> ApplicationTypesIn(Type type)
    {
        if (type.IsArray)
        {
            return ApplicationTypesIn(type.GetElementType()!);
        }

        var ownType = type.Assembly == _applicationAssembly ? [type] : Array.Empty<Type>();
        return type.IsGenericType
            ? ownType.Concat(type.GetGenericArguments().SelectMany(ApplicationTypesIn))
            : ownType;
    }
}
