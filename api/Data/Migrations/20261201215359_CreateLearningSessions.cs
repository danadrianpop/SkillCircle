using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SkillCircle.Api.Data.Migrations
{
    public partial class CreateLearningSessions : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "LearningSessions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Title = table.Column<string>(type: "TEXT", nullable: false),
                    Description = table.Column<string>(type: "TEXT", nullable: false),
                    StartsAtUtc = table.Column<DateTime>(type: "TEXT", nullable: false),
                    DurationMinutes = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LearningSessions", x => x.Id);
                });

            migrationBuilder.InsertData(
                table: "LearningSessions",
                columns: new[] { "Id", "Title", "Description", "StartsAtUtc", "DurationMinutes" },
                values: new object[,]
                {
                    {
                        1,
                        "React for .NET Developers",
                        "Build a small component and learn how props, state, and effects shape what appears on screen.",
                        new DateTime(2026, 12, 8, 13, 0, 0, DateTimeKind.Utc),
                        60
                    },
                    {
                        2,
                        "Debugging ASP.NET Core APIs",
                        "Follow a request through a minimal API and use breakpoints to find why it returns an unexpected result.",
                        new DateTime(2026, 12, 10, 12, 30, 0, DateTimeKind.Utc),
                        45
                    },
                    {
                        3,
                        "Running Effective Code Reviews",
                        "Review a small pull request together and practice writing feedback that makes the next change clear.",
                        new DateTime(2026, 12, 15, 14, 0, 0, DateTimeKind.Utc),
                        45
                    }
                });
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "LearningSessions");
        }
    }
}
