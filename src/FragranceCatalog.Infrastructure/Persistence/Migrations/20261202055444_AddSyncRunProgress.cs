using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FragranceCatalog.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddSyncRunProgress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "download_started_at",
                table: "sync_runs",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "last_progress_at",
                table: "sync_runs",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTimeOffset(new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), new TimeSpan(0, 0, 0, 0, 0)));

            migrationBuilder.AddColumn<int>(
                name: "processed_product_count",
                table: "sync_runs",
                type: "integer",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "stage",
                table: "sync_runs",
                type: "character varying(32)",
                maxLength: 32,
                nullable: false,
                defaultValue: "ReadingSitemap");

            migrationBuilder.AddColumn<int>(
                name: "total_product_count",
                table: "sync_runs",
                type: "integer",
                nullable: true);

            migrationBuilder.Sql("UPDATE sync_runs SET stage = 'ApplyingChanges' WHERE status = 'Succeeded';");
            migrationBuilder.Sql("UPDATE sync_runs SET last_progress_at = COALESCE(finished_at, started_at);");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "download_started_at",
                table: "sync_runs");

            migrationBuilder.DropColumn(
                name: "last_progress_at",
                table: "sync_runs");

            migrationBuilder.DropColumn(
                name: "processed_product_count",
                table: "sync_runs");

            migrationBuilder.DropColumn(
                name: "stage",
                table: "sync_runs");

            migrationBuilder.DropColumn(
                name: "total_product_count",
                table: "sync_runs");
        }
    }
}
