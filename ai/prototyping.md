# AI Prototyping Guide

**S-PHP 3** is designed to be the easiest PHP framework for AI coding agents (Claude Code, Cursor, Codex, Antigravity, Windsurf, Copilot) to build working prototypes on the first try.

## Why S-PHP 3 Works So Well for AI Agents

- **Zero external infrastructure** — Boots immediately on local SQLite (`app/Database/database.sqlite`) with `MAIL_MAILER=log`, so an agent can migrate, queue jobs, test auth, and render pages without Docker, MySQL, Redis, or SMTP credentials.
- **Tiny, readable core** — ~20 concise classes under `Sphp/` fit comfortably in a single context window—no opaque facades, service providers, or magic proxies to guess.
- **Plain SQL migrations** — LLMs write clean `CREATE TABLE` SQL effortlessly, and `app/Database/init.php` adapts it across SQLite, MySQL, and PostgreSQL automatically.
- **One-command scaffold & verify** — `php do resource Tasks` generates the migration, model, controller, and view together; `php do test` verifies every test suite in under a second; `php do up --plain` streams non-TTY server, worker, and log output.
- **Machine-first documentation** — Ships with `AGENTS.md` / `CLAUDE.md` in the repository root and `/llms.txt` + `/llms-full.txt` on this docs site.

## Giving Your AI Full S-PHP 3 Context

### Inside the Repository (Automatic)

S-PHP 3 includes `AGENTS.md` (and a `CLAUDE.md` symlink) at the project root. Claude Code, Cursor, Codex, Antigravity, Copilot, and Windsurf read it automatically when you open the project.

### From Any External AI / Chat / `@Docs`

Point your AI tool directly at the machine-readable docs endpoints:

- **Index**: [`https://docs-delta-amber.vercel.app/llms.txt`](/llms.txt)
- **Full single-file spec** *(~1 fetch, complete API + prototype recipe)*: [`https://docs-delta-amber.vercel.app/llms-full.txt`](/llms-full.txt)

## Starter Prompt for Building a Prototype

Paste this into any coding agent inside a cloned S-PHP 3 workspace:

```text
Read AGENTS.md first. Build a working prototype for [YOUR IDEA] using S-PHP 3 conventions:
- Scaffold entities with `php do resource <Name>` and run `php do migrate`.
- Use `Sphp\Core\Models` ($table, $fillables), `Request::validate()`, and raw PHP views with `@layout('main', ...)` and `@component(...)`.
- Include `<?php csrf(); ?>` on all web write forms and escape user output with `htmlspecialchars()`.
- Add a small runnable test in `tests/<feature>_test.php` and verify everything with `php do test`.
```

## S-PHP 3 vs. Laravel Cheat Sheet

Most LLM errors on custom PHP frameworks happen when a model falls back to Laravel habits. Keep this mapping in mind:

| Need | S-PHP 3 (Correct) | Laravel (Do Not Use) |
| --- | --- | --- |
| Core namespaces | `Sphp\Core\*`, `Sphp\Auth\*`, `Sphp\Queue\*`, `Sphp\Cache\*` | `Illuminate\*` |
| Model class | `extends Sphp\Core\Models` | `extends Model` |
| Mass-assignment | `protected $fillables = ['title'];` | `$fillable` |
| Query records | `Tasks::select(['*'], [['done', '=', 0]], 'id DESC', 20)` | `Task::where(...)->get()` |
| Register route | `$router->get('/tasks/{id}', TasksController::class, 'show', AuthenticatedUser::class);` | `Route::get('/tasks/{id}', [Ctrl::class, 'show'])` |
| Dispatch routes | End `web.php` & `api.php` with `$router->dispatch();` | *(implicit)* |
| Templates | Plain PHP (`<?= htmlspecialchars($v, ENT_QUOTES, 'UTF-8') ?>`) + `@layout` / `@component` | Blade `{{ }}`, `@extends`, `@foreach` |
| CSRF field | `<?php csrf(); ?>` inside non-`/api` write forms | `@csrf` |
| PUT/PATCH/DELETE | `<input type="hidden" name="_method" value="DELETE">` | `@method('DELETE')` |
| Queued jobs | Implement `Sphp\Queue\JobInterface` with constructor properties (JSON) | `ShouldQueue` / `SerializesModels` |

## 60-Second Prototype Workflow

### 1. Scaffold the Resource

```bash
php do resource Tasks
```

Creates:
- `app/Database/<timestamp>_create_tasks.sql`
- `app/Models/Tasks.php` (pre-filled with `protected $table = 'tasks';` and `protected $fillables = [];`)
- `app/Controllers/TasksController.php`
- `app/views/tasks/index.php` (pre-filled with `@layout('main', ...)` and `@component('toaster')`)

### 2. Define the Table & Migrate

Edit the generated SQL file:

```sql
CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  done TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

```bash
php do migrate
```

### 3. Set `$fillables` & Controller Actions

```php
// app/Models/Tasks.php
protected $table = 'tasks';
protected $fillables = ['title', 'done'];
```

```php
// app/Controllers/TasksController.php
<?php

namespace App\Controllers;

use App\Models\Tasks;
use Sphp\Core\Controller;
use Sphp\Core\Request;
use Sphp\Core\View;

class TasksController extends Controller
{
    public function index(): void
    {
        View::render('tasks/index.php', [
            'tasks' => Tasks::select(['*'], [], 'id DESC'),
        ]);
    }

    public function store(): void
    {
        $check = Request::validate(['title' => 'required|string|min:2|max:160'], $this->db);
        if (!$check['valid']) {
            redirect('/tasks', ['error' => $check['first']]);
            return;
        }

        Tasks::create(['title' => trim($check['data']['title']), 'done' => 0]);
        redirect('/tasks', ['success' => 'Task created.']);
    }

    public function destroy($id): void
    {
        Tasks::delete($id);
        redirect('/tasks', ['success' => 'Task deleted.']);
    }
}
```

### 4. Wire Routes & Verify

Add routes in `app/router/web.php` before `$router->dispatch()`:

```php
$router->get('/tasks', \App\Controllers\TasksController::class, 'index');
$router->post('/tasks', \App\Controllers\TasksController::class, 'store');
$router->delete('/tasks/{id}', \App\Controllers\TasksController::class, 'destroy');
```

Run tests and start the server:

```bash
php do test
php do up --plain
```
