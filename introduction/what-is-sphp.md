# What is S-PHP 3?

**S-PHP 3** (Simply PHP) is a lightweight, zero-bloat MVC PHP framework inspired by Laravel. It gives you the essentials needed to build modern full-stack web apps and JSON APIs—without heavy boilerplate, opaque magic, or slow cold starts.

Everything in S-PHP 3 is readable, modular, and built directly on PHP 8.1+, PDO, and PSR-4 autoloading (`Sphp\` for framework internals, `App\` for your application code).

## What's New in S-PHP 3

S-PHP 3 is a major milestone over earlier releases, introducing a redesigned brand identity alongside full-stack framework capabilities:

- **Live CLI Dev Dashboard (`php do up`)** — Interactive 5-panel terminal UI running the dev server, background queue worker, live `error.log` / `debug.log` tail, and process CPU/RAM usage together, plus `--plain` mode for CI/non-TTY environments.
- **DB-Backed Queues & Workers** — First-class `JobInterface`, `dispatch()`, atomic cross-database locking (`BEGIN IMMEDIATE` on SQLite, `FOR UPDATE SKIP LOCKED` on MySQL & PostgreSQL), retries with backoff, crash recovery, and `queue:failed` / `queue:retry` / `queue:flush` CLI commands.
- **Zero-Config Multi-Database Support** — Starts instantly on SQLite with automatic SQL dialect adaptation for MySQL and PostgreSQL migrations, plus static model helpers (`Users::findByID()`, `Users::count()`, `Users::paginate()`, and safe `WHERE` operators).
- **Complete Auth & API Bearer Tokens** — Session authentication with registration, dashboard, profile settings, password resets, and HMAC-SHA256 signed email verification, plus SHA-256 hashed `PersonalAccessToken` Bearer authentication for `/api/*`.
- **Upgraded Router, Request & Validator** — `GET`, `POST`, `PUT`, `PATCH`, `DELETE` (with `_method` & `X-HTTP-Method-Override` spoofing), `group()` prefixes and middleware chains, automatic CSRF protection on web state-changing routes, and pipe-delimited `Request::validate()`.
- **Native Debug Error Page (`ErrorHandler`)** — Interactive stack-trace explorer with syntax-highlighted source snippets, smart fix suggestions, automatic secret masking, and JSON/CLI/production renderers.
- **Views, Reusable Components & Design Tokens** — `@layout()` and `@component()` directives, reusable `button`, `input`, `badge`, `theme-toggle`, and bottom-right `toaster` components, plus light/dark brand tokens.
- **Built-in Mail, DB Cache & Events** — Zero-dependency ESMTP mailer (`tls`/`ssl`/`none`) with a local `MAIL_MAILER=log` mode, a portable DB-backed `cache()` store, and priority-sorted `Event` listeners.

## Design Philosophy

- **Minimal footprint** — Core classes live cleanly under `Sphp/` with minimal external dependencies (`firebase/php-jwt` and `utopia-php/auth`).
- **Zero-config start** — Clone, install dependencies, migrate SQLite, and run `php do up`.
- **Transparent internals** — Every class (router, container, models, queue worker, mailer, error handler) is concise and easy to inspect or extend.

Continue to [Key Features](./features.md) or jump straight into [Installation](../getting-started/installation.md).
