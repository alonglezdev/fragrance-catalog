using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FragranceCatalog.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddSyncErrorKinds : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "failure_reason",
                table: "sync_runs",
                type: "character varying(32)",
                maxLength: 32,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "kind",
                table: "sync_run_errors",
                type: "character varying(32)",
                maxLength: 32,
                nullable: false,
                defaultValue: "Unknown");

            migrationBuilder.Sql("UPDATE sync_runs SET failure_reason = 'Unknown' WHERE status = 'Failed';");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "failure_reason",
                table: "sync_runs");

            migrationBuilder.DropColumn(
                name: "kind",
                table: "sync_run_errors");
        }
    }
}
