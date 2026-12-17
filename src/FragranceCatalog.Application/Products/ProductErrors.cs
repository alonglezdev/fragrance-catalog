using System.Globalization;
using FragranceCatalog.Application.Common;

namespace FragranceCatalog.Application.Products;

/// <summary>Errors of changing several products at once.</summary>
public static class ProductErrors
{
    /// <summary>Code of a batch without any product.</summary>
    public const string EmptyProductBatch = nameof(EmptyProductBatch);

    /// <summary>Code of a batch with more products than one request may change.</summary>
    public const string ProductBatchTooLarge = nameof(ProductBatchTooLarge);

    /// <summary>Code of a batch whose action is not one the panel offers.</summary>
    public const string UnknownProductBatchAction = nameof(UnknownProductBatchAction);

    /// <summary>Error for a batch without any product.</summary>
    public static Error EmptyBatch() => new(EmptyProductBatch, ErrorKind.Validation);

    /// <summary>Error for a batch with too many products.</summary>
    /// <param name="maxProductCount">Most products one request may change, for the message.</param>
    public static Error BatchTooLarge(int maxProductCount) =>
        new(ProductBatchTooLarge, ErrorKind.Validation, maxProductCount.ToString(CultureInfo.InvariantCulture));

    /// <summary>Error for an action the batch does not know.</summary>
    /// <param name="action">The action received.</param>
    public static Error UnknownAction(ProductBatchAction action) =>
        new(UnknownProductBatchAction, ErrorKind.Validation, action.ToString());
}
