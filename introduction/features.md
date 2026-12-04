# Key Features of S-PHP 3

S-PHP 3 ships with a cohesive set of built-in features covering web apps, REST APIs, background processing, and developer experience.

## 1. Live Dev Dashboard (`php do up`)

Launch the built-in PHP server, background queue worker, live log tail (`error.log` & `debug.log`), and CPU/RAM usage monitor inside a single terminal dashboard with keyboard shortcuts (`1-5`, `r`, `c`, `q`) and a `--plain` streaming mode. See [CLI & Live Dev Dashboard](../cli/commands.md).

## 2. Router & Middleware Chains

Define `GET`, `POST`, `PUT`, `PATCH`, and `DELETE` routes (including `_method` spoofing for HTML forms), capture dynamic `{param}` segments, organize routes with nested `group()` prefixes and shared middleware arrays, and rely on built-in CSRF validation and `/api/*` CORS preflight handling. See [Routing](../core-concepts/routing.md).

## 3. Request Helpers & Validator

Read query strings, form payloads, JSON request bodies, headers, uploaded files, and Bearer tokens via `Sphp\Core\Request`, and validate input using pipe-delimited rules (`required|email|min:6|confirmed|unique:users,email`). See [Request & Validation](../core-concepts/request-and-validation.md).

## 4. Multi-Database Models & SQL Migrations

Run immediately on SQLite or switch `.env` to MySQL or PostgreSQL. Write timestamped `.sql` migrations in `app/Database/` that adapt automatically across drivers, and query tables with static or instance model methods including safe `WHERE` operators, `count()`, and `paginate()`. See [Connections & Migrations](../database/connection.md) and [Models & CRUD](../database/crud.md).

## 5. DB-Backed Queues & Workers

Offload slow work like emails to background jobs implementing `Sphp\Queue\JobInterface`. Jobs are locked atomically (`BEGIN IMMEDIATE` on SQLite, `FOR UPDATE SKIP LOCKED` on MySQL/PostgreSQL), retried with linear backoff, recovered after worker crashes, and inspected or retried from `failed_jobs`. See [Queues & Workers](../features/queues.md).

## 6. Session Auth & API Bearer Tokens

Includes ready-to-use session auth (`Sphp\Auth\Auth`), login, registration, profile settings, password reset, and HMAC-signed email verification, alongside SHA-256 hashed `PersonalAccessToken` Bearer tokens for `/api/*` endpoints. See [Authentication & API Tokens](../features/authentication.md).

## 7. Views, Layouts & UI Components

Compose views with `@layout()` and `@component()` directives, light/dark CSS tokens (`public/css/theme.css`), reusable UI components (`button`, `input`, `badge`, `theme-toggle`, `toaster`), and both server-side flash and JavaScript `toast.*` notifications. See [Views & UI Components](../core-concepts/views-and-ui.md).

## 8. Interactive Error Handler

Get syntax-highlighted code snippets, clickable stack frames, contextual solution hints, and masked credentials during development (`APP_DEBUG=true`), clean JSON payloads for APIs, colorized CLI traces, and safe production error pages (`APP_DEBUG=false`). See [Error Handling](../core-concepts/error-handling.md).

## 9. Mail, DB Cache & Events

Send HTML emails over ESMTP (`tls`, `ssl`, `none`) or log them locally with `MAIL_MAILER=log`, store expiring JSON values in the portable `cache` table via `cache()`, and wire priority-sorted hooks with `Sphp\Services\Event`. See [Mail, Cache & Events](../features/mail-cache-events.md).
