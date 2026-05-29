using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ChronicCareDSS.API.Migrations
{
    /// <inheritdoc />
    public partial class AddIsCriticalAndMeasurementFields : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Type",
                table: "Measurements",
                newName: "MeasurementType");

            migrationBuilder.AddColumn<bool>(
                name: "IsCritical",
                table: "Patients",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<bool>(
                name: "IsCritical",
                table: "Measurements",
                type: "boolean",
                nullable: false,
                defaultValue: false);

            migrationBuilder.AddColumn<string>(
                name: "Notes",
                table: "Measurements",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Unit",
                table: "Measurements",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsCritical",
                table: "Patients");

            migrationBuilder.DropColumn(
                name: "IsCritical",
                table: "Measurements");

            migrationBuilder.DropColumn(
                name: "Notes",
                table: "Measurements");

            migrationBuilder.DropColumn(
                name: "Unit",
                table: "Measurements");

            migrationBuilder.RenameColumn(
                name: "MeasurementType",
                table: "Measurements",
                newName: "Type");
        }
    }
}
