# CLI & Live Dev Dashboard (`php do`)

S-PHP 3 provides a unified CLI entrypoint via `./do` (run as `php do <command>` from the project root) handled by `Command.php`.

## Live Dev Dashboard (`php do up`)

Running `php do up` launches `Sphp\Cli\DevDashboard`, an interactive terminal UI that runs and monitors your entire local stack in one window:

- **HTTP Server** (`php -S <host>:<port> -t public`)
- **Queue Worker** (`php do work --queue=... --tries=... --sleep=...`)
- **Live Log Tail** (`public/storage/logs/error.log` & `public/storage/logs/debug.log`)
- **Process Usage & Queue Metrics** (live CPU %, RAM RSS, HTTP request count, completed/pending/reserved/failed jobs)

```bash
php do up
```

### Interactive Keyboard Controls

| Key | Action |
| --- | --- |
| `1` | **All** — 2×2 grid showing Server, Queue, Logs, and Usage simultaneously. |
| `2` | **Server** — Full-screen HTTP server access log. |
| `3` | **Queue** — Full-screen queue worker output. |
| `4` | **Logs** — Full-screen `error.log` & `debug.log` tail (including `MAIL_MAILER=log` emails). |
| `5` | **Usage** — Full-screen process CPU/RAM and queue depth metrics. |
| `r` | Restart the PHP server and queue worker child processes. |
| `c` | Clear output buffer(s) for the active panel (or all panels in view `1`). |
| `q` / `Ctrl+C` | Gracefully shut down child processes and restore terminal state. |

### `php do up` Flags

| Flag | Default | Description |
| --- | --- | --- |
| `--host=<ip>` | `127.0.0.1` | Bind host for the PHP built-in server. |
| `--port=<port>` | `APP_PORT` (`8000`) | Bind port for the PHP built-in server. |
| `--queue=<name>` | `default` | Queue name for the embedded worker. |
| `--tries=<n>` | `3` | Max job attempts for the embedded worker. |
| `--sleep=<sec>` | `2` | Worker polling interval in seconds. |
| `--plain` | `false` | Disable TUI and stream color-tagged plain log lines (also auto-enabled in non-TTY / CI shells). |

```bash
php do up --port=8080 --queue=emails
php do up --plain
```

---

## Queue Commands

```bash
# Start a standalone queue worker
php do work [--queue=default] [--tries=3] [--sleep=2] [--backoff=5] [--retry-after=90] [--once] [--stop-when-empty]

# List failed jobs stored in failed_jobs
php do queue:failed

# Re-queue a failed job by ID or re-queue all failed jobs
php do queue:retry 42
php do queue:retry all

# Delete all rows from failed_jobs
php do queue:flush
```

---

## Database Migration Commands

```bash
# Execute all pending timestamped SQL files in app/Database/
php do migrate

# Drop all tables & views and re-run every migration from scratch
php do migrate:fresh
php do fresh
php do migrate fresh
```

---

## Scaffolding Commands

Subdirectories in class names (e.g. `Admin/UserController`) automatically create folders and append the corresponding PSR-4 sub-namespace (`App\Controllers\Admin`).

| Command | Output Path | Base Class / Template |
| --- | --- | --- |
| `php do resource Name` | Migration + Model + Controller + View | Full feature scaffold in one command |
| `php do controller Name` | `app/Controllers/{Name}.php` | Extends `Sphp\Core\Controller` |
| `php do model Name` | `app/Models/{Name}.php` | Extends `Sphp\Core\Models` with `$table` & `$fillables` |
| `php do middleware Name` | `app/Middleware/{Name}.php` | Generates `handle(): mixed` method |
| `php do job Name` | `app/Jobs/{Name}.php` | Implements `Sphp\Queue\JobInterface` |
| `php do views path/name` | `app/views/{path/name}.php` | Generates `@layout('main', ...)` + `@component('toaster')` starter |
| `php do migration name` | `app/Database/{YYYYMMDDHHMMSS}_{name}.sql` | Creates a timestamped SQL migration |
| `php do test [filter]` | *(stdout / exit code)* | Runs `tests/*_test.php` suites |
| `php do help` | *(stdout)* | Displays the full command reference |

### Examples

```bash
php do resource Tasks
php do controller Admin/InvoiceController
php do model Invoices
php do middleware AdminOnly
php do job SendInvoice
php do views invoices/index
php do migration create_invoices
```

---

## Running Tests & Worker Benchmarks

S-PHP 3 includes zero-dependency runnable PHP tests and a queue throughput benchmark in `tests/`:

```bash
# Run all tests/*_test.php suites (exits non-zero if any fails)
php do test

# Run a single filtered test suite (e.g., queue_test.php, cli_test.php)
php do test queue

# Real SendWelcomeMail throughput & multi-worker concurrency benchmark
php tests/benchmark_workers.php

# Enqueue 50 jobs into the live app DB to watch processing inside `php do up`
php tests/benchmark_workers.php --live 50
```
