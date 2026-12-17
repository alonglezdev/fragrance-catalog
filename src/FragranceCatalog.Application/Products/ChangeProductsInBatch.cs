using FragranceCatalog.Application.Common;
using FragranceCatalog.Application.Pricing;
using FragranceCatalog.Domain.Products;

namespace FragranceCatalog.Application.Products;

/// <summary>
/// Hides, shows, features or unfeatures several products at once, all or none: when any product does not exist, nothing
/// changes. The sync never undoes these changes.
/// </summary>
/// <param name="store">Product data.</param>
public sealed class ChangeProductsInBatch(IAdminProductStore store)
{
    /// <summary>Most products one request may change, so a batch stays one short transaction; a page of the panel has 20.</summary>
    public const int MaxProductCount = 100;

    /// <summary>Applies the action to every product of the batch in one save.</summary>
    /// <param name="request">The products and the action.</param>
    /// <param name="cancellationToken">Stops the operation.</param>
    public async Task<Result<ProductBatchResultDto>> ExecuteAsync(ProductBatchRequest request, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);

        var productIds = request.ProductIds.Distinct().ToList();
        if (FindRequestError(productIds, request.Action) is { } requestError)
        {
            return Result.Failure<ProductBatchResultDto>([requestError]);
        }

        var products = await store.FindManyForUpdateAsync(productIds, cancellationToken);
        var missingErrors = MissingProductErrors(productIds, products);
        if (missingErrors.Count > 0)
        {
            return Result.Failure<ProductBatchResultDto>(missingErrors);
        }

        var changedCount = products.Count(product => Apply(product, request.Action));
        await store.SaveChangesAsync(cancellationToken);
        return Result.Success(new ProductBatchResultDto(changedCount, products.Count - changedCount));
    }

    private static Error? FindRequestError(List<Guid> productIds, ProductBatchAction action)
    {
        if (!Enum.IsDefined(action))
        {
            return ProductErrors.UnknownAction(action);
        }

        if (productIds.Count == 0)
        {
            return ProductErrors.EmptyBatch();
        }

        return productIds.Count > MaxProductCount ? ProductErrors.BatchTooLarge(MaxProductCount) : null;
    }

    private static List<Error> MissingProductErrors(List<Guid> productIds, IReadOnlyList<Product> products)
    {
        var foundIds = products.Select(product => product.Id).ToHashSet();
        return productIds
            .Select((productId, position) => (productId, position))
            .Where(candidate => !foundIds.Contains(candidate.productId))
            .Select(missing => Error.NotFound(PricingErrors.ProductNotFound, missing.productId) with { Position = missing.position })
            .ToList();
    }

    private static bool Apply(Product product, ProductBatchAction action)
    {
        var isAlreadyDone = action switch
        {
            ProductBatchAction.Hide => product.IsHidden,
            ProductBatchAction.Show => !product.IsHidden,
            ProductBatchAction.Feature => product.IsFeatured,
            _ => !product.IsFeatured,
        };
        if (isAlreadyDone)
        {
            return false;
        }

        ApplyAction(product, action);
        return true;
    }

    private static void ApplyAction(Product product, ProductBatchAction action)
    {
        switch (action)
        {
            case ProductBatchAction.Hide:
                product.Hide();
                break;
            case ProductBatchAction.Show:
                product.Show();
                break;
            case ProductBatchAction.Feature:
                product.Feature();
                break;
            default:
                product.Unfeature();
                break;
        }
    }
}
