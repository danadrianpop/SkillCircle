# SkillCircle

SkillCircle is a proof of concept for organizing internal learning and knowledge-sharing sessions. Organizers can draft an agenda with Mistral or Claude, edit it, and save it with the session. A shared, live list helps colleagues discover new sessions, and AI drafts can reduce preparation time.

## Run locally

Install the **.NET 10 SDK** and **Node.js 24**. Run the commands from the repository root in separate terminals.

**API**

```powershell
dotnet run --project api/SkillCircle.Api.csproj --launch-profile "SkillCircle API"
```

In Visual Studio, you can also open [the solution](api/SkillCircle.Api.slnx), select **SkillCircle API**, and press **F5**. The API listens on `http://127.0.0.1:5080`. On first startup, it creates `api/skillcircle.db` with three sample sessions.

**Frontend**

```powershell
cd client
npm ci
npm run dev
```

Open [SkillCircle](http://127.0.0.1:5173).

## Enable AI agenda generation

From the repository root, set a user secret for the provider you want to use. Restart the API after adding a key.

```powershell
dotnet user-secrets set "Mistral:ApiKey" "YOUR_MISTRAL_KEY" --project api/SkillCircle.Api.csproj
dotnet user-secrets set "Anthropic:ApiKey" "YOUR_CLAUDE_KEY" --project api/SkillCircle.Api.csproj
```

You can create sessions and write agendas manually without an API key. Both providers use `Agenda:Prompt` in [appsettings.json](api/appsettings.json).

## Architecture

The frontend uses React, TypeScript, Material UI, and Vite. The ASP.NET Core API uses EF Core to store sessions in SQLite. After a successful save, SignalR tells connected browsers to reload the session list.

```mermaid
flowchart LR
    Browser[React frontend] -->|REST| API[ASP.NET Core API]
    API -->|SignalR| Browser
    API -->|EF Core| Database[(SQLite)]
    API --> AI[Mistral or Claude]
```

## Demo

1. Open SkillCircle in two browser tabs.
2. In the first tab, select **New session**, fill in the details, select an AI provider, and click **Generate agenda**.
3. Edit the draft and click **Save session**. In the second tab, the new session appears automatically. Select **View agenda** to see the saved draft.
