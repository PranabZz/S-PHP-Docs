# Routing

S-PHP 3 routes HTTP requests through `Sphp\Core\Router`. Entrypoint `public/index.php` automatically splits traffic between two route files:

- Requests whose path starts with `/api` are handled by **`app/router/api.php`**.
- All other requests are handled by **`app/router/web.php`**.

## HTTP Methods & Method Spoofing

`Router` supports five HTTP verbs:

```php
$router->get('/posts', PostController::class, 'index');
$router->post('/posts', PostController::class, 'store');
$router->put('/posts/{id}', PostController::class, 'update');
$router->patch('/posts/{id}', PostController::class, 'patch');
$router->delete('/posts/{id}', PostController::class, 'destroy');
```

Because HTML `<form>` elements only send `GET` and `POST`, `Request::method()` automatically supports spoofing `PUT`, `PATCH`, and `DELETE` on `POST` requests using either:

- A hidden form field: `<input type="hidden" name="_method" value="DELETE">`
- An HTTP header: `X-HTTP-Method-Override: PUT`

## Dynamic Route Parameters

Use `{param}` placeholders in route paths. Matched values are passed as positional arguments to your controller method in order:

```php
$router->get('/users/{id}/posts/{slug}', PostController::class, 'show');
```

```php
public function show($id, $slug)
{
    // $id and $slug receive the matched URL segments
}
```

## Route Groups & Middleware Chains

Use `group()` to share a path `prefix` and/or `middleware` list across routes. Groups can be nested cleanly:

```php
<?php

use App\Controllers\PostController;
use App\Middleware\AuthenticatedUser;
use App\Middleware\VerifiedUser;
use Sphp\Core\Router;

$router = new Router();

$router->group([
    'prefix' => '/posts',
    'middleware' => [AuthenticatedUser::class, VerifiedUser::class],
], function (Router $r) {
    $r->get('/', PostController::class, 'index');
    $r->post('/', PostController::class, 'store');
    $r->put('/{id}', PostController::class, 'update');
    $r->delete('/{id}', PostController::class, 'destroy');
});

$router->dispatch();
```

You can also attach a single middleware class or an array of middleware classes directly as the fourth argument of any route:

```php
$router->get('/dashboard', DashboardController::class, 'index', AuthenticatedUser::class);
$router->post('/admin/reset', AdminController::class, 'reset', [
    AuthenticatedUser::class,
    VerifiedUser::class,
]);
```

## API Routes & CORS Preflight (`app/router/api.php`)

Routes under `/api/*` live in `app/router/api.php`. `Router::dispatch()` automatically handles `OPTIONS` CORS preflight requests on `/api/*` with `204 No Content`.

```php
<?php

use App\Controllers\Api\AuthApiController;
use App\Controllers\HomeController;
use App\Middleware\Api;
use App\Middleware\ApiAuth;
use Sphp\Core\Router;

$api = new Router();

$api->group(['prefix' => '/api', 'middleware' => [Api::class]], function (Router $r) {
    $r->get('/welcome', HomeController::class, 'welcome');
    $r->get('/health', HomeController::class, 'health');
    $r->post('/login', AuthApiController::class, 'login');

    $r->group(['middleware' => [ApiAuth::class]], function (Router $auth) {
        $auth->get('/me', AuthApiController::class, 'me');
        $auth->post('/logout', AuthApiController::class, 'logout');
    });
});

$api->dispatch();
```

## Automatic CSRF Protection

Every non-`/api` state-changing request (`POST`, `PUT`, `PATCH`, `DELETE`) is automatically checked for a valid CSRF token before middleware or controllers run.

- Include `<?php csrf(); ?>` inside HTML forms (submits `$_POST['csrf_token']`), **or**
- Send the token via the `X-CSRF-Token` request header for AJAX calls.

If the token is missing or invalid, S-PHP 3 responds with HTTP `419`—returning JSON for JSON/AJAX requests, or redirecting back with a flash error message for browser requests.

## 404 & 403 Responses

- **Unmatched route (`404`)**: Returns JSON `{"error": "Not Found"}` for `/api/*` or JSON requests; otherwise renders `app/views/404.html`.
- **Blocked middleware (`403`)**: When a middleware's `handle()` returns `false`, returns JSON `{"error": "Forbidden"}` for JSON requests or renders `app/views/403.html`.
- **Previous URL tracking**: On every matched `GET` route, `Router` updates `$_SESSION['previous_url']` and `$_SESSION['current_url']`.
