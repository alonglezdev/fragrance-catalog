namespace FragranceCatalog.Application.Products;

/// <summary>What the administrator does to every product of a batch at once.</summary>
public enum ProductBatchAction
{
    /// <summary>Takes the products out of the public catalog.</summary>
    Hide,

    /// <summary>Puts hidden products back in the public catalog.</summary>
    Show,

    /// <summary>Shows the products among the featured perfumes of the home page.</summary>
    Feature,

    /// <summary>Takes the products out of the featured perfumes.</summary>
    Unfeature,
}
