# Middleware & Service Container

## Middleware

Middleware intercepts HTTP requests before they reach your controller. Middleware classes live in `app/Middleware/` under the `App\Middleware` namespace and expose a single `handle()` method.

### How `Router` Evaluates `handle()`

`Sphp\Core\Router` runs each middleware attached to a route (including inherited `group()` middleware) in order:

- **Return `true`**: Continue to the next middleware or controller action.
- **Return `false`**: Stop execution and return HTTP `403 Forbidden` (JSON `{"error": "Forbidden"}` for JSON/API requests, or `app/views/403.html` for browser requests).
- **Return `null` (or anything else)** *(e.g. after calling `redirect()` or `Response::response()`)*: Stop execution cleanly without sending a 403.

### Built-in Middleware (`app/Middleware/`)

| Class | Behavior |
| --- | --- |
| `App\Middleware\AuthenticatedUser` | Requires `Auth::check()`; redirects guests to `/login` with a flash error. |
| `App\Middleware\GuestMiddleware` | Allows only unauthenticated visitors; redirects signed-in users to `/dashboard`. |
| `App\Middleware\VerifiedUser` | Ensures the authenticated user has `verified` set (returns `401`/`403` JSON for APIs or redirects to `/login` / `/settings`). |
| `App\Middleware\Api` | Applies permissive CORS headers (`setCorsHeaders()`) for `/api/*` routes. |
| `App\Middleware\ApiAuth` | Extracts and verifies the `Authorization: Bearer` token via `PersonalAccessToken`, returns `401` JSON if invalid, and binds `api_user` and `api_token` into `app()`. |

### Creating Custom Middleware

Scaffold a new middleware with the CLI:

```bash
php do middleware AdminOnly
```

Edit `app/Middleware/AdminOnly.php`:

```php
<?php

namespace App\Middleware;

use Sphp\Auth\Auth;

class AdminOnly
{
    public function handle(): mixed
    {
        $user = Auth::user();

        if (!$user) {
            redirect('/login', ['error' => 'Please sign in first.']);
            return null;
        }

        // Return false to render 403 Forbidden (or JSON 403 on API requests)
        return ($user['role'] ?? 'user') === 'admin';
    }
}
```

### Attaching Middleware to Routes & Groups

```php
use App\Controllers\AdminController;
use App\Middleware\AdminOnly;
use App\Middleware\AuthenticatedUser;
use Sphp\Core\Router;

// On a route group (chaining multiple middleware)
$router->group([
    'prefix' => '/admin',
    'middleware' => [AuthenticatedUser::class, AdminOnly::class],
], function (Router $r) {
    $r->get('/users', AdminController::class, 'users');
});

// Or on a single route
$router->post('/admin/clear-cache', AdminController::class, 'clearCache', [
    AuthenticatedUser::class,
    AdminOnly::class,
]);
```

---

## Service Container (`Sphp\Core\App`)

S-PHP 3 includes a lightweight service container initialized in `bootstrap/app.php` and accessible globally via `app()`.

### Default Core Singletons

`bootstrap/app.php` registers three core singletons at boot:

- `'config'` — Configuration array loaded from `app/config/config.php`
- `'db'` — Shared `Sphp\Core\Database` instance
- `'router'` — Shared `Sphp\Core\Router` instance

### Container API

```php
// Register a transient binding (resolved on every make())
app()->bind('notifier', fn ($app) => new \App\Services\Notifier($app->make('config')));

// Register a lazy singleton (resolved once and reused)
app()->singleton('mailer', fn () => \Sphp\Services\SMTPMailer::getInstance());

// Register an already-constructed instance (used by ApiAuth for 'api_user' & 'api_token')
app()->instance('current_tenant', $tenant);

// Check & resolve bindings (auto-instantiates existing class names if not explicitly bound)
if (app()->has('api_user')) {
    $user = app('api_user'); // shorthand for app()->make('api_user')
}
```
