using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using SkillCircle.Api.Data;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("SkillCircle")
    ?? new SqliteConnectionStringBuilder
    {
        DataSource = Path.Combine(builder.Environment.ContentRootPath, "skillcircle.db")
    }.ToString();

builder.Services.AddDbContext<SkillCircleDbContext>(options => options.UseSqlite(connectionString));

var app = builder.Build();

await using (var scope = app.Services.CreateAsyncScope())
{
    var database = scope.ServiceProvider.GetRequiredService<SkillCircleDbContext>();
    await database.Database.MigrateAsync();
}

app.MapGet("/api/health", () => Results.NoContent());

app.MapGet("/api/sessions", (SkillCircleDbContext database, CancellationToken cancellationToken) =>
    database.LearningSessions
        .AsNoTracking()
        .OrderBy(session => session.StartsAtUtc)
        .ThenBy(session => session.Id)
        .ToListAsync(cancellationToken));

app.Run();
