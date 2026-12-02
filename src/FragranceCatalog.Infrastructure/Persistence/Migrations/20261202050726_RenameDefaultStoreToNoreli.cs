using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FragranceCatalog.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class RenameDefaultStoreToNoreli : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("UPDATE store_settings SET store_name = 'Noreli' WHERE id = 1 AND store_name = 'Dolce Aroma';");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("UPDATE store_settings SET store_name = 'Dolce Aroma' WHERE id = 1 AND store_name = 'Noreli';");
        }
    }
}
