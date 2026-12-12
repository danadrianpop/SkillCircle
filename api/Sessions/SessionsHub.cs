using Microsoft.AspNetCore.SignalR;

namespace SkillCircle.Api.Sessions;

public interface ISessionsClient
{
    Task SessionCreated();
    Task SessionDeleted();
}

public sealed class SessionsHub : Hub<ISessionsClient>
{
}
