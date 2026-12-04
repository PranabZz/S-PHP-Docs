# Controllers & APIs

Controllers live in `app/Controllers/` under the `App\Controllers` namespace and group the request-handling logic for your web views and JSON APIs.

Scaffold a new controller with the CLI (subdirectories map to sub-namespaces automatically):

```bash
php do controller PostController
php do controller Admin/ReportController
```

## Base Controller (`Sphp\Core\Controller`)

Extending `Sphp\Core\Controller` automatically injects the shared configuration array (`$this->env`) and PDO database connection (`$this->db`) from the application container:

```php
<?php

namespace App\Controllers;

use App\Models\Users;
use Sphp\Core\Controller;
use Sphp\Core\Request;
use Sphp\Core\View;

class UserController extends Controller
{
    public function index()
    {
        $page = (int) Request::query('page', 1);
        $users = Users::paginate(page: $page, perPage: 15);

        View::render('users/index.php', ['users' => $users]);
    }

    public function show($id)
    {
        $user = Users::findByID($id);
        View::render('users/show.php', ['user' => $user]);
    }

    public function store()
    {
        $check = Request::validate([
            'name' => 'required|string|min:2|max:80',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6|confirmed',
        ], $this->db);

        if (!$check['valid']) {
            return redirect('/users/create', ['error' => $check['first']]);
        }

        Users::save($check['data']);
        return redirect('/users', ['success' => 'User created successfully.']);
    }
}
```

## API Controller (`Sphp\Core\ApiController`)

For JSON endpoints, extend `Sphp\Core\ApiController` (which itself extends `Controller`). It provides standardized JSON response, CORS, and Bearer token authentication helpers:

| Method | Signature | Description |
| --- | --- | --- |
| `jsonResponse` | `jsonResponse(array $data, int $statusCode = 200): void` | Sends JSON with `Content-Type: application/json` and HTTP status code, then exits. |
| `successResponse` | `successResponse(string $message, array $data = [], int $statusCode = 200): void` | Sends `{"success": true, "message": "...", "data": {...}}` (`data` omitted when empty). |
| `errorResponse` | `errorResponse(string $message, int $statusCode = 400): void` | Sends `{"success": false, "error": "..."}`. |
| `setCorsHeaders` | `setCorsHeaders(): void` | Sets permissive CORS headers and handles `OPTIONS` preflight. |
| `getBearerToken` | `getBearerToken(): ?string` | Extracts the token from `Authorization: Bearer <token>`. |
| `authenticate` | `authenticate(): array` | Verifies the Bearer token via `PersonalAccessToken` and returns the authenticated user array (or exits `401`). |

### Example API Controller

```php
<?php

namespace App\Controllers\Api;

use Sphp\Core\ApiController;
use Sphp\Core\Request;

class ProfileApiController extends ApiController
{
    public function show(): void
    {
        // When using ApiAuth middleware, the verified user is bound in the container:
        $user = app()->has('api_user') ? app('api_user') : $this->authenticate();

        $this->successResponse('Profile loaded', ['user' => $user]);
    }

    public function ping(): void
    {
        $this->jsonResponse([
            'status' => 'ok',
            'client' => Request::header('User-Agent', 'unknown'),
            'timestamp' => date('c'),
        ]);
    }
}
```

## Direct JSON Responses (`Sphp\Core\Response`)

Outside of `ApiController` (for example inside middleware), use `Sphp\Core\Response::response()`:

```php
use Sphp\Core\Response;

Response::response(401, 'Missing Bearer token', 'error');
// HTTP 401 -> {"error":"Missing Bearer token"}
```
