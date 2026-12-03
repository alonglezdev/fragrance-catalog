using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FragranceCatalog.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddRuleOfferAndFixSyncTimeZone : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "time_zone_id",
                table: "sync_settings");

            migrationBuilder.AddColumn<bool>(
                name: "show_as_offer",
                table: "pricing_rules",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "show_as_offer",
                table: "pricing_rules");

            migrationBuilder.AddColumn<string>(
                name: "time_zone_id",
                table: "sync_settings",
                type: "character varying(64)",
                maxLength: 64,
                nullable: false,
                defaultValue: "");

            migrationBuilder.UpdateData(
                table: "sync_settings",
                keyColumn: "id",
                keyValue: 1,
                column: "time_zone_id",
                value: "America/Mexico_City");
        }
    }
}
