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

## 2026-12-02 — Create a learning session

- Added `POST /api/sessions` so users can save a session from the application. The API validates the title, description, future start time, and whole-minute duration, then saves the session in the existing SQLite table and returns HTTP `201`.
- Added a controlled Material UI form on the learning sessions page. It converts local time to UTC, shows field errors while keeping the entered values, and disables submission while saving.
- Refetched the session list after a successful save so the session appears in chronological order without a page reload.
- Built the API and frontend. Verified HTTP `400` field errors and HTTP `201` through Vite. In the browser, corrected an invalid submission, saved the session, and confirmed it appeared once in the sorted list after a page reload. Used temporary SQLite data and separate ports for verification.

## 2026-12-03 — Session form event typing

- Replaced the deprecated React `FormEvent` type with `SubmitEvent<HTMLFormElement>` to match `onSubmit`. Verified with `tsc --noEmit` and confirmed that TypeScript no longer reports a deprecation diagnostic for the form.

## 2026-12-03 — Agenda generation API

- Added `POST /api/sessions/agenda`. It accepts `provider`, `title`, `description`, and `durationMinutes`, then returns the selected provider and an English agenda draft.
- Kept provider-specific HTTP requests and response parsing in `api/Sessions/Agenda`. Both clients use the same instructions and read their credentials from `Mistral:ApiKey` and `Anthropic:ApiKey` in server configuration.
- Added input validation, a provider timeout, and actionable responses for missing credentials and billing failures. The endpoint generates a draft for review before it is saved with a session.
- Built the API and verified HTTP `400` for invalid input, HTTP `503` for missing configuration, and HTTP `200` with a live Claude request. The first live Mistral request returned HTTP `402`. Simulated Mistral responses verified request formatting, text extraction, and billing error handling. A live Mistral retest returned HTTP `200` and a five-part agenda totaling 30 minutes.

## 2026-12-06 — AI provider selector and saved agendas

- Moved the existing shared prompt into `api/appsettings.json` under `Agenda:Prompt` so it can be edited in one place for both providers.
- Added a Mistral and Claude selector to the session form. Changing the provider preserves the current draft. Generating fills an editable agenda field, and the form keeps its input if generation fails.
- Added a nullable SQLite agenda column and a disclosure on the session card so organizers can reopen the text they saved.
- Built both projects, verified the upgrade from the original SQLite schema, and generated drafts with both providers through the browser. Confirmed that switching providers preserved the current draft and that saving and reloading preserved the edited agenda. Verified that the API still accepts session creation without an agenda.

## 2026-12-06 — Live session form validation

- After a rejected generation or save attempt, revalidate edited fields in the browser so organizers can see when each value is corrected. Clear the validation banner when all field errors are resolved and keep provider failures visible until the next attempt.
- Ran `npm run build` and verified the form in the browser against a separate local API and SQLite database. Checked empty, whitespace-only, and overlong titles, a missing description, a fractional duration, and a missing start time. Confirmed that corrections cleared the field messages and banner without resubmitting, and that editing left a provider configuration error visible.
