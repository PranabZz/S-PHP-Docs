# Authentication & API Tokens

S-PHP 3 ships with both **session-based web authentication** (`Sphp\Auth\Auth`) and **database-backed Bearer tokens** (`Sphp\Auth\PersonalAccessToken`) for `/api/*` endpoints.

## Session Authentication (`Sphp\Auth\Auth`)

Passwords are hashed and verified with **Bcrypt** via `utopia-php/auth`. `Auth::login()` and `Auth::logout()` regenerate the PHP session ID automatically to prevent session fixation.

```php
use Sphp\Auth\Auth;

// Attempt login with email & password
if (Auth::attempt(['email' => $email, 'password' => $password])) {
    return redirect('/dashboard', ['success' => 'Logged in successfully']);
}

// Check authentication state
if (Auth::check()) {
    $user = Auth::user(); // ?array fetched via Users::findByID() and cached per request
}

// Log in a user directly (e.g., right after registration)
Auth::login($user);

// Sign out
Auth::logout();
```

### Built-in Web Auth Routes

`app/router/web.php` wires up a complete authentication starter out of the box:

| Method & Route | Middleware | Purpose |
| --- | --- | --- |
| `GET /login`, `POST /login` | `GuestMiddleware` | Sign-in form and credential check. |
| `GET /register`, `POST /register` | `GuestMiddleware` | User signup; queues `SendWelcomeMail` and `SendVerificationMail`, then logs the user in. |
| `POST /logout` | — (CSRF checked) | Logs out the active session. |
| `GET /forgot-password`, `POST /forgot-password` | `GuestMiddleware` | Generates a random 64-char token, stores its SHA-256 hash in `password_resets`, and queues `SendPasswordResetMail`. |
| `GET /reset-password`, `POST /reset-password` | `GuestMiddleware` | Verifies the hashed token (1-hour TTL) and updates the user's Bcrypt password. |
| `GET /verify-email` | — | Verifies an HMAC-SHA256 signed verification URL (`?id=&expires=&signature=`) using `APP_KEY` and marks `users.verified = 1`. |
| `POST /verify-email/resend` | `AuthenticatedUser` | Re-queues a signed verification email for the current user. |
| `GET /dashboard` | `AuthenticatedUser` | Authenticated user dashboard. |
| `GET /settings`, `POST /settings/profile`, `POST /settings/password`, `POST /settings/delete` | `AuthenticatedUser` | Manage profile name/email, rotate password, or permanently delete account. |

### Requiring Verified Emails

Attach `App\Middleware\VerifiedUser` to any route that requires `users.verified == 1`:

```php
$router->get('/billing', BillingController::class, 'index', [
    AuthenticatedUser::class,
    VerifiedUser::class,
]);
```

## API Bearer Tokens (`Sphp\Auth\PersonalAccessToken`)

S-PHP 3 issues opaque Bearer tokens formatted as `{id}|{plain_hex}`. Only the **SHA-256 hash** of the plain token is stored in `personal_access_tokens`, and verification uses constant-time `hash_equals()`.

### Built-in API Endpoints (`app/router/api.php`)

| Method & Endpoint | Auth | Description |
| --- | --- | --- |
| `GET /api/health` | Public | Returns `{"status": "ok", "timestamp": "..."}`. |
| `GET /api/welcome` | Public | Returns a welcome JSON payload. |
| `POST /api/login` | Public | Validates `{ "email", "password", "device_name"? }` and returns a Bearer token + user (password stripped). |
| `GET /api/me` | `ApiAuth` | Returns the authenticated user (`Authorization: Bearer <token>`). |
| `POST /api/logout` | `ApiAuth` | Revokes the active Bearer token. |

### Example API Flow

```bash
# 1. Exchange credentials for a Bearer token
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"secret123","device_name":"cli"}'

# 2. Call an authenticated endpoint
curl http://127.0.0.1:8000/api/me \
  -H "Authorization: Bearer 1|<plain_token>"

# 3. Revoke the token
curl -X POST http://127.0.0.1:8000/api/logout \
  -H "Authorization: Bearer 1|<plain_token>"
```

### Managing Tokens Programmatically

```php
use Sphp\Auth\PersonalAccessToken;

$tokens = new PersonalAccessToken();

// Issue a token (optional abilities & TTL in seconds)
$issued = $tokens->create(
    userId: (int) $user['id'],
    name: 'mobile-app',
    abilities: ['posts:read', 'posts:write'],
    ttlSeconds: 86400
);
// $issued['token'] => "12|a3f9..." (show once to the user)

// Verify a Bearer token (updates last_used_at, auto-revokes expired tokens)
$verified = $tokens->verify($bearerToken); // ['token' => [...], 'user' => [...]] | null

// List active tokens for a user (hashes omitted)
$list = $tokens->listForUser((int) $user['id']);

// Revoke a single token or all tokens for a user
$tokens->revoke($tokenId, (int) $user['id']);
$tokens->revokeAllForUser((int) $user['id']);
```

When protecting routes with `App\Middleware\ApiAuth`, the verified user and token rows are bound in the service container as `app('api_user')` and `app('api_token')`.
