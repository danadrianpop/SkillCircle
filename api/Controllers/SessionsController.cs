using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using SkillCircle.Api.Data;
using SkillCircle.Api.Sessions;
using SkillCircle.Api.Sessions.Agenda;

namespace SkillCircle.Api.Controllers;

[ApiController]
[Route("api/sessions")]
public sealed class SessionsController(SkillCircleDbContext database) : ControllerBase
{
    [HttpGet]
    public Task<List<LearningSession>> GetSessions(CancellationToken cancellationToken) =>
        database.LearningSessions
            .AsNoTracking()
            .OrderBy(session => session.StartsAtUtc)
            .ThenBy(session => session.Id)
            .ToListAsync(cancellationToken);

    [HttpPost]
    public Task<Results<Created<LearningSession>, ValidationProblem>> CreateSession(
        [FromBody] CreateLearningSessionRequest request,
        [FromServices] IHubContext<SessionsHub, ISessionsClient> hub,
        CancellationToken cancellationToken) =>
        CreateLearningSession.HandleAsync(request, database, hub, cancellationToken);

    [HttpPost("agenda")]
    public Task<IResult> GenerateAgenda(
        [FromBody] GenerateAgendaRequest request,
        [FromServices] AgendaEndpoint endpoint,
        CancellationToken cancellationToken) =>
        endpoint.GenerateAsync(request, cancellationToken);
}
