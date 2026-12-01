# SkillCircle Development Log

## 2026-11-22 — Initial scaffold

- Used Reactivities commit `cc3656d` as a reference and recorded the SkillCircle project rules and goal in `AGENTS.md`.
- Created an ASP.NET Core project targeting `net10.0` in `api` and a Vite application with React, TypeScript, and Material UI in `client`.
- Added `GET /api/health` and a home page that shows whether the frontend can reach the API. This provided a runnable starting point for feature development.
- Built both projects and confirmed in the browser that the home page displayed `API connected`.

## 2026-11-29 — Separate API and frontend startup

- Added the `SkillCircle API` launch profile so Visual Studio 2026 starts the API on port `5080`, where the Vite proxy expects it.
- Documented how to run the API in Visual Studio and the frontend in VS Code. Added `.vs/` to `.gitignore` for local Visual Studio files.
- Tested the launch profile from the command line and confirmed that the health endpoint returned HTTP `204` both directly and through Vite.

## 2026-12-01 — Frontend dependency recovery

- Retried `npm ci` after Windows reported `EBUSY` while npm was removing `node_modules/resolve`. The installation completed using the existing lockfile.
- Confirmed that Vite started and served both the home page and the React module.
- Updated the startup instructions to distinguish daily use of `npm run dev` from dependency installation and to stop Vite before reinstalling.

## 2026-12-01 — Git and GitHub setup

- Initialized the local Git repository on `main` to track the working scaffold before starting feature development.
- Reviewed the staged files and ran `git diff --cached --check`. The initial snapshot contains the application source, configuration, lockfile, and project documentation.
- Connected the local repository to the private GitHub repository and pushed `main`. Verified that `origin/main` on GitHub matched the initial local commit.

## 2026-12-01 — Learning session list

- Added the `LearningSession` model, an EF Core SQLite context, and an initial migration that inserts three English sample sessions. The API applies the migration at startup so a fresh local checkout has data to display.
- Added `GET /api/sessions` to read sessions in chronological order and return their start times in UTC.
- Added a responsive list of Material UI cards that fetches sessions from the API, formats dates and times in English, and handles loading, empty, and error states.
- Documented local database creation and added the project rule for English UI text and sample data and source files without code comments.
- Built both projects and verified the migration, the API through Vite, and the rendered list. Using a temporary database, changed a session and confirmed its new title and sort order after a page reload. Also verified the empty and unavailable API messages in the browser.
