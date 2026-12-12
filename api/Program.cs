using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using SkillCircle.Api.Data;
using SkillCircle.Api.Sessions;
using SkillCircle.Api.Sessions.Agenda;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("SkillCircle")
    ?? new SqliteConnectionStringBuilder
    {
        DataSource = Path.Combine(builder.Environment.ContentRootPath, "skillcircle.db")
    }.ToString();

builder.Services.AddDbContext<SkillCircleDbContext>(options => options.UseSqlite(connectionString));
builder.Services.AddSignalR();
builder.Services.AddHttpClient<AgendaEndpoint>(client => client.Timeout = TimeSpan.FromSeconds(30))
    .ConfigurePrimaryHttpMessageHandler(() => new HttpClientHandler { AllowAutoRedirect = false });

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

app.MapPost("/api/sessions", CreateLearningSession.HandleAsync);
app.MapHub<SessionsHub>("/api/sessions/hub");
app.MapPost("/api/sessions/agenda",
    (GenerateAgendaRequest request, AgendaEndpoint endpoint, CancellationToken cancellationToken) =>
        endpoint.GenerateAsync(request, cancellationToken));

app.Run();
