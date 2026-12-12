using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.SignalR;
using SkillCircle.Api.Data;

namespace SkillCircle.Api.Sessions;

internal static class CreateLearningSession
{
    public static async Task<Results<Created<LearningSession>, ValidationProblem>> HandleAsync(
        CreateLearningSessionRequest request,
        SkillCircleDbContext database,
        IHubContext<SessionsHub, ISessionsClient> hub,
        CancellationToken cancellationToken)
    {
        var title = request.Title?.Trim() ?? string.Empty;
        var description = request.Description?.Trim() ?? string.Empty;
        var startsAtUtc = request.StartsAtUtc?.UtcDateTime ?? DateTime.MinValue;
        var durationMinutes = request.DurationMinutes.GetValueOrDefault();
        var errors = new Dictionary<string, string[]>();

        if (title.Length == 0)
        {
            errors["title"] = ["Enter a title."];
        }

        if (description.Length == 0)
        {
            errors["description"] = ["Enter a description."];
        }

        if (startsAtUtc <= DateTime.UtcNow)
        {
            errors["startsAtUtc"] = ["Choose a start date and time in the future."];
        }

        if (durationMinutes <= 0)
        {
            errors["durationMinutes"] = ["Enter a positive whole number of minutes."];
        }

        if (errors.Count > 0)
        {
            return TypedResults.ValidationProblem(errors);
        }

        var session = new LearningSession
        {
            Title = title,
            Description = description,
            StartsAtUtc = startsAtUtc,
            DurationMinutes = durationMinutes,
            Agenda = string.IsNullOrWhiteSpace(request.Agenda) ? null : request.Agenda.Trim()
        };

        database.LearningSessions.Add(session);
        await database.SaveChangesAsync(cancellationToken);
        await hub.Clients.All.SessionCreated();

        return TypedResults.Created((string?)null, session);
    }
}

internal sealed record CreateLearningSessionRequest(
    string? Title,
    string? Description,
    DateTimeOffset? StartsAtUtc,
    int? DurationMinutes,
    string? Agenda);
