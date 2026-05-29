using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ChronicCareDSS.API.Migrations
{
    /// <inheritdoc />
    public partial class AddSymptomNotes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "SymptomNotes",
                table: "Patients",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "SymptomNotes",
                table: "Patients");
        }
    }
}
