using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FragranceCatalog.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddStorePublicContact : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "business_hours",
                table: "store_settings",
                type: "character varying(80)",
                maxLength: 80,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "facebook_url",
                table: "store_settings",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "instagram_url",
                table: "store_settings",
                type: "character varying(200)",
                maxLength: 200,
                nullable: true);

            migrationBuilder.UpdateData(
                table: "store_settings",
                keyColumn: "id",
                keyValue: 1,
                columns: new[] { "business_hours", "facebook_url", "instagram_url" },
                values: new object[] { null, null, null });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "business_hours",
                table: "store_settings");

            migrationBuilder.DropColumn(
                name: "facebook_url",
                table: "store_settings");

            migrationBuilder.DropColumn(
                name: "instagram_url",
                table: "store_settings");
        }
    }
}
