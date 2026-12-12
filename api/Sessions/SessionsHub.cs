using Microsoft.AspNetCore.SignalR;

namespace SkillCircle.Api.Sessions;

public interface ISessionsClient
{
    Task SessionCreated();
}

public sealed class SessionsHub : Hub<ISessionsClient>
{
}
