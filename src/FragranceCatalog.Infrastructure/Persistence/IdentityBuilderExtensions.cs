using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;

namespace FragranceCatalog.Infrastructure.Persistence;

/// <summary>Connects ASP.NET Core Identity to the catalog database.</summary>
public static class IdentityBuilderExtensions
{
    /// <summary>Stores the administrator accounts in the catalog database, next to the data they manage.</summary>
    /// <param name="builder">Identity configured by the API.</param>
    public static IdentityBuilder AddCatalogIdentityStores(this IdentityBuilder builder) =>
        builder.AddEntityFrameworkStores<FragranceCatalogDbContext>();
}
