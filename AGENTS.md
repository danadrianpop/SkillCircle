# Reguli pentru SkillCircle

1. Scrie codul și documentația în engleză. În `AGENTS.md` poți scrie în română.
2. Alege cea mai simplă soluție care îndeplinește cerința și evită codul inutil.
3. Explică fiecare pas făcut, ce ai schimbat și de ce. Am experiență cu Angular și învăț React. De fiecare dată când adaugi sau modifici cod React, explică pe scurt ce face și de ce îl folosim. Când ajută, fă o paralelă cu Angular și explică unde diferă comportamentul.
4. Dă interfeței SkillCircle o identitate vizuală proprie, cât mai distinctă de Reactivities.
5. Folosește obiectivul de mai jos pentru a ghida deciziile și verifică pe parcurs ce puncte sunt îndeplinite și ce mai rămâne de făcut.
6. Nu adăuga comentarii în cod, inclusiv în fișierele sursă generate. Scrie textele interfeței și datele demonstrative în engleză.

## Obiectivul proiectului

> Design and implement SkillCircle, a proof-of-concept application for organizing internal learning and knowledge-sharing sessions, using React, TypeScript, Material UI, .NET 10 LTS, SignalR, and SQLite. Integrate AI-powered agenda generation to simplify session planning. Deliver the working application in source control, demonstrate it to the team, and document its architecture, technologies, and potential business value.

## Referință Reactivities

- Clona locală este în `C:\Dan\Learn\Reactivities`.
- Sursa este `https://github.com/TryCatchLearn/Reactivities`, commitul `cc3656d` pentru varianta .NET 10 cu SQLite.
- Consultă clona locală pentru referință și fă modificările SkillCircle în `C:\Dan\Learn\SkillCircle\code`.

## Jurnal de lucru

La finalul fiecărei etape, adaugă în [DEVELOPMENT_LOG.md](DEVELOPMENT_LOG.md) data, ce s-a schimbat, de ce și cum a fost verificat rezultatul.

## Run locally

The scaffold was verified with Node.js 24, the .NET 11 SDK, and the ASP.NET Core 10 runtime. The API targets .NET 10.

**API in Visual Studio 2026.** Open `C:\Dan\Learn\SkillCircle\code\api\SkillCircle.Api.csproj` with **File > Open > Project/Solution**. Select **SkillCircle API** in the toolbar and press `F5`. The API listens on `http://127.0.0.1:5080`.

**Frontend in VS Code.** Open `C:\Dan\Learn\SkillCircle\code\client` with **File > Open Folder** and choose **Terminal > New Terminal**. Run `npm ci` on first setup or after the lockfile changes. Stop any running Vite server with `Ctrl+C` before reinstalling because `npm ci` replaces `node_modules`. To start the frontend for daily work, run:

```powershell
npm run dev
```

Open `http://127.0.0.1:5173` to see the learning sessions. Vite forwards `/api` requests to the API. On first startup, the API creates `api/skillcircle.db` and applies the initial migration, which adds three sample sessions.
