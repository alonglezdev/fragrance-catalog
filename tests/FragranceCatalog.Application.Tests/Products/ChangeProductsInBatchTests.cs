using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Application.Products;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Tests.Products;

public sealed class ChangeProductsInBatchTests
{
    private static readonly DateTimeOffset _now = new(2026, 11, 2, 10, 0, 0, TimeSpan.Zero);

    private readonly FakeAdminProductStore _store = new();

    private static CancellationToken Token => TestContext.Current.CancellationToken;

    [Fact]
    public async Task ExecuteAsync_HideVisibleAndHiddenProducts_HidesAllAndCountsOnlyTheChangedOnes()
    {
        var visible = AddProduct();
        var alreadyHidden = AddProduct();
        alreadyHidden.Hide();

        var result = await ExecuteAsync([visible.Id, alreadyHidden.Id], ProductBatchAction.Hide);

        result.Value.ShouldBe(new ProductBatchResultDto(ChangedCount: 1, UnchangedCount: 1));
        visible.IsHidden.ShouldBeTrue();
        alreadyHidden.IsHidden.ShouldBeTrue();
        _store.SaveCount.ShouldBe(1);
    }

    [Theory]
    [InlineData(ProductBatchAction.Show, false, false)]
    [InlineData(ProductBatchAction.Feature, true, true)]
    [InlineData(ProductBatchAction.Unfeature, true, false)]
    public async Task ExecuteAsync_EachAction_ChangesEveryProduct(ProductBatchAction action, bool expectedHidden, bool expectedFeatured)
    {
        var products = new[] { AddProduct(), AddProduct() };
        foreach (var product in products)
        {
            product.Hide();
            if (action == ProductBatchAction.Unfeature)
            {
                product.Feature();
            }
        }

        var result = await ExecuteAsync(products.Select(product => product.Id).ToList(), action);

        result.Value!.ChangedCount.ShouldBe(2);
        products.ShouldAllBe(product => product.IsHidden == expectedHidden && product.IsFeatured == expectedFeatured);
    }

    [Fact]
    public async Task ExecuteAsync_RepeatedIds_ChangesTheProductOnce()
    {
        var product = AddProduct();

        var result = await ExecuteAsync([product.Id, product.Id], ProductBatchAction.Feature);

        result.Value.ShouldBe(new ProductBatchResultDto(1, 0));
    }

    [Fact]
    public async Task ExecuteAsync_SomeProductsDoNotExist_ReportsEachOneByPositionAndChangesNothing()
    {
        var product = AddProduct();
        var firstMissing = Guid.CreateVersion7();
        var secondMissing = Guid.CreateVersion7();

        var result = await ExecuteAsync([firstMissing, product.Id, secondMissing], ProductBatchAction.Hide);

        result.Errors.Select(error => (error.Code, error.Value, error.Position)).ShouldBe([
            (PricingErrors.ProductNotFound, firstMissing.ToString(), 0),
            (PricingErrors.ProductNotFound, secondMissing.ToString(), 2),
        ]);
        product.IsHidden.ShouldBeFalse();
        _store.SaveCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_NoProducts_ReturnsEmptyBatch()
    {
        var result = await ExecuteAsync([], ProductBatchAction.Hide);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(ProductErrors.EmptyProductBatch);
    }

    [Fact]
    public async Task ExecuteAsync_MoreProductsThanTheLimit_ReturnsTooLargeWithTheLimit()
    {
        var productIds = Enumerable.Range(0, ChangeProductsInBatch.MaxProductCount + 1).Select(_ => Guid.CreateVersion7()).ToList();

        var result = await ExecuteAsync(productIds, ProductBatchAction.Hide);

        var error = result.Errors.ShouldHaveSingleItem();
        error.Code.ShouldBe(ProductErrors.ProductBatchTooLarge);
        error.Value.ShouldBe("100");
        _store.SaveCount.ShouldBe(0);
    }

    [Fact]
    public async Task ExecuteAsync_UnknownAction_ReturnsUnknownAction()
    {
        var product = AddProduct();

        var result = await ExecuteAsync([product.Id], (ProductBatchAction)42);

        result.Errors.ShouldHaveSingleItem().Code.ShouldBe(ProductErrors.UnknownProductBatchAction);
    }

    private Product AddProduct()
    {
        var details = new SupplierProductDetails("https://magnaperfumes.com/a/", "Asad", Guid.CreateVersion7(), Gender.Men, 100, string.Empty, true);
        var product = Product.Create(Guid.CreateVersion7(), Guid.NewGuid().ToString("N"), Slug.FromText("asad"), details, 775m, null, _now);
        _store.Products.Add(product);
        return product;
    }

    private Task<Result<ProductBatchResultDto>> ExecuteAsync(IReadOnlyList<Guid> productIds, ProductBatchAction action) =>
        new ChangeProductsInBatch(_store).ExecuteAsync(new ProductBatchRequest(productIds, action), Token);
}
