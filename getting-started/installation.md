# Installation & Docker

## Requirements

- **PHP 8.1+** with `ext-pdo` and `ext-mbstring` (plus `pdo_sqlite`, `pdo_mysql`, or `pdo_pgsql` for your chosen database)
- **Composer**
- *(Optional)* **Docker & Docker Compose** for containerized development

## Quick Start (Local)

S-PHP 3 runs out of the box on zero-config **SQLite** and logs outgoing mail locally so you can start building immediately.

```bash
git clone https://github.com/PranabZz/S-PHP.git
cd S-PHP
composer install
cp .env.example .env
php do migrate
php do up
```

Open `http://127.0.0.1:8000` in your browser.

`php do up` launches the PHP dev server, background queue worker, live log tail (`error.log` & `debug.log`), and CPU/RAM monitor in one interactive terminal view (`1-5` switch panel, `r` restart, `c` clear, `q` quit).

::: tip Composer Create-Project Hook
`composer.json` defines a `post-create-project-cmd` script that automatically copies `.env.example` to `.env` (if missing) and runs `php do migrate`.
:::

## Docker Setup

S-PHP 3 includes a `Dockerfile` (PHP 8.3 + Apache with `mod_rewrite`, `pdo_mysql`, `pdo_pgsql`, and SQLite) and `docker-compose.yaml` with optional database profiles.

### Default (SQLite)

```bash
docker compose up --build
```

### With MySQL

Set `DB_CONNECTION=mysql` (and your `DB_*` credentials) in `.env`, then start with the `mysql` profile:

```bash
COMPOSE_PROFILES=mysql docker compose up --build
```

### With PostgreSQL

Set `DB_CONNECTION=pgsql` in `.env`, then start with the `pgsql` or `postgres` profile:

```bash
COMPOSE_PROFILES=pgsql docker compose up --build
```

The container maps `${APP_PORT:-8000}` on your host to port `80` in the Apache container and runs `entrypoint.sh` on boot.

## Your First Controller & Route

### 1. Scaffold a Controller

```bash
php do controller PostController
```

This creates `app/Controllers/PostController.php`:

```php
<?php

namespace App\Controllers;

use Sphp\Core\Controller;
use Sphp\Core\View;

class PostController extends Controller
{
    public function index()
    {
        View::render('posts/index.php', [
            'title' => 'Posts',
        ]);
    }
}
```

### 2. Register the Route

Open `app/router/web.php` and add your route before `$router->dispatch()`:

```php
<?php

use App\Controllers\PostController;
use Sphp\Core\Router;

$router = new Router();

$router->get('/posts', PostController::class, 'index');

$router->dispatch();
```

::: info Always Call `$router->dispatch()`
Every router file (`app/router/web.php` and `app/router/api.php`) must end with `$router->dispatch()` to match and execute the incoming request.
:::

Next, configure your database, application, and mail settings in [Configuration](./configuration.md).
