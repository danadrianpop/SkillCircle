using Microsoft.AspNetCore.SignalR;

namespace SkillCircle.Api.Sessions;

public interface ISessionsClient
{
    Task SessionCreated();
}

internal sealed class SessionsHub : Hub<ISessionsClient>
{
}
