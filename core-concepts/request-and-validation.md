# Request & Validation

S-PHP 3 provides static helpers on `Sphp\Core\Request` for reading query strings, form fields, JSON bodies, headers, and uploaded files—paired with `Sphp\Core\Validator` for declarative pipe-delimited validation.

## Reading Request Data (`Sphp\Core\Request`)

| Method | Description |
| --- | --- |
| `Request::method(): string` | Uppercase HTTP method with `_method` and `X-HTTP-Method-Override` spoofing (`PUT`, `PATCH`, `DELETE`). |
| `Request::path(): string` | URL path without query string (e.g. `/users/42`). |
| `Request::query(?string $key = null, mixed $default = null)` | Reads from `$_GET` (all or single key). |
| `Request::json(): array` | Parses and caches the JSON body when `Content-Type` contains `application/json`. |
| `Request::all(): array` | Merges `$_GET`, `$_POST`, and parsed JSON body. |
| `Request::input(?string $key = null, mixed $default = null)` | Reads a single field (or all input) from `Request::all()`. |
| `Request::only(array $keys): array` | Returns a subset of `Request::all()` matching `$keys`. |
| `Request::file(string $key): ?array` | Returns `$_FILES[$key]` if a file was uploaded, otherwise `null`. |
| `Request::header(string $name, mixed $default = null)` | Case-insensitive HTTP request header lookup. |
| `Request::bearerToken(): ?string` | Extracts the token from `Authorization: Bearer <token>`. |
| `Request::expectsJson(): bool` | Returns `true` for `/api/*`, `Accept: application/json`, or `X-Requested-With: XMLHttpRequest`. |
| `Request::request(): array` | Backwards-compatible helper returning JSON/`$_POST` on write verbs or `$_GET` on `GET`. |
| `Request::validate(array $rules, ?Database $db = null): array` | Validates `Request::all()` via `Validator::make()`. |
| `Request::resetCache(): void` | Clears the cached JSON body (useful in tests). |

### Example

```php
use Sphp\Core\Request;

$page = (int) Request::query('page', 1);
$payload = Request::only(['name', 'email']);
$avatar = Request::file('avatar');
$token = Request::bearerToken();
```

## Validating Input (`Sphp\Core\Validator`)

Validate request input with `Request::validate($rules)` or validate any custom array directly with `Validator::make($data, $rules, $db)`:

```php
use Sphp\Core\Request;

$check = Request::validate([
    'name' => 'required|string|min:2|max:80',
    'email' => 'required|email|unique:users,email',
    'role' => 'in:user,editor,admin',
    'password' => 'required|min:6|confirmed',
]);

if (!$check['valid']) {
    // Web redirect with first error:
    return redirect('/register', ['error' => $check['first']]);

    // Or API 422 response with full error map:
    // $this->jsonResponse(['success' => false, 'errors' => $check['errors']], 422);
}

$safeData = $check['data'];
```

### Return Structure

`Request::validate()` and `Validator::make()` return an associative array with four keys:

```php
[
    'valid'  => bool,                    // true when no validation errors occurred
    'errors' => array<string, string[]>, // field => list of error messages
    'first'  => ?string,                 // first error message or null
    'data'   => array<string, mixed>,    // fields that passed validation
]
```

### Built-in Validation Rules

Rules can be passed as a pipe-delimited string (`'required|email'`) or an array (`['required', 'email']`). Non-`required` rules are skipped when a field is empty.

| Rule | Description |
| --- | --- |
| `required` | Fails if the value is `null`, an empty/whitespace-only string, or an empty array. Stops checking further rules for that field. |
| `string` | Value must be a PHP string. |
| `numeric` | Value must pass `is_numeric()`. |
| `email` | Value must be a valid email address (`FILTER_VALIDATE_EMAIL`). |
| `min:N` | Minimum string length (`mb_strlen`) for strings, or minimum numeric value for non-string numbers. |
| `max:N` | Maximum string length (`mb_strlen`) for strings, or maximum numeric value for non-string numbers. |
| `confirmed` | Must strictly match `{field}_confirmation` or `confirm_{field}` in the input data. |
| `in:a,b,c` | String value must strictly match one of the comma-separated options. |
| `unique:table,column[,exceptId]` | Ensures no row exists in `table` with the same `column` value. Pass `exceptId` (e.g. `unique:users,email,5`) when updating an existing record. |
