using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SkillCircle.Api.Data.Migrations
{
    public partial class AddSessionAgenda : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Agenda",
                table: "LearningSessions",
                type: "TEXT",
                nullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Agenda",
                table: "LearningSessions");
        }
    }
}
