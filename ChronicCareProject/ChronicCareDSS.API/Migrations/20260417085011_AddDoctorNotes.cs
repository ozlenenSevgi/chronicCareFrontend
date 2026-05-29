using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ChronicCareDSS.API.Migrations
{
    /// <inheritdoc />
    public partial class AddDoctorNotes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "DoctorNotes",
                table: "Patients",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DoctorNotes",
                table: "Patients");
        }
    }
}
