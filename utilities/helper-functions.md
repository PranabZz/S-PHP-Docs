# Helper Functions

S-PHP 3 autoloads `Sphp/function.php` via Composer (`autoload.files`), making these global helper functions available everywhere in your application.

## Environment & Container

### `env($key, $default = null)` & `get_env($key, $default = null)`

Reads an environment variable from `$_ENV`, `$_SERVER`, or `getenv()` with automatic casting (`true`, `false`, `null`, `empty`). Returns `$default` when unset or empty. `get_env()` is an alias for `env()`.

```php
$driver = env('DB_CONNECTION', 'sqlite');
$debug = env('APP_DEBUG', true);
```

### `loadEnv($filePath)`

Loads `KEY = VALUE` pairs from a `.env` file into `$_ENV`, `$_SERVER`, and `putenv()` without overwriting existing environment variables. Falls back to `.env.example` in the same directory if the target file does not exist. Called automatically on boot for `.env`.

### `app(?string $abstract = null, array $parameters = []): mixed`

Returns the global `Sphp\Core\App` service container instance when called with no arguments, or resolves a binding/class via `make()`.

```php
$container = app();
$db = app('db');
$config = app('config');
$apiUser = app('api_user');
```

## Views, Assets & Redirects

### `asset($path)`

Resolves a URL path for files inside `public/`. Automatically returns `/<path>` under PHP's built-in server (`cli-server`) and `/public/<path>` under Apache/standard docroots.

```php
<img src="<?= asset('img/logo.png') ?>" alt="S-PHP 3">
<link href="<?= asset('css/theme.css') ?>" rel="stylesheet">
```

### `component(string $name, array $props = []): string`

Renders `app/views/components/{$name}.php` with `$props` extracted as local variables and returns the buffered HTML string. Also invoked under the hood by `@component()` in views.

```php
<?= component('button', ['label' => 'Save', 'type' => 'submit', 'variant' => 'primary']) ?>
```

### `redirect($url, $message = "")`

Sends a `Location` header and optionally flashes `$message` into `$_SESSION['message']` (consumed automatically by `@component('toaster')`).

```php
return redirect('/settings', ['success' => 'Settings saved.']);
return redirect('/login', ['error' => 'Invalid credentials.']);
```

## Security

### `csrf()`

Generates a cryptographically secure 64-character hex CSRF token (`bin2hex(random_bytes(32))`) if none is present in `$_SESSION['csrf_token']`, and echoes the hidden `<input type="hidden" name="csrf_token" ...>` field.

```html
<form action="/settings/profile" method="POST">
    <?php csrf(); ?>
    ...
</form>
```

### `validateCsrfToken($token): bool`

Validates a submitted CSRF token against `$_SESSION['csrf_token']` using constant-time `hash_equals()`. Called automatically by `Router::dispatch()` on non-`/api` write requests (`POST`, `PUT`, `PATCH`, `DELETE`).

### `sanitizeHtml($input)`

Recursively sanitizes rich HTML strings (or arrays of strings) to help prevent XSS while preserving safe formatting tags (`<p>`, `<br>`, `<b>`, `<strong>`, `<i>`, `<em>`, `<ul>`, `<ol>`, `<li>`, `<a>`, `<img>`, `<blockquote>`, `<span>`, `<div>`, `<h1>`–`<h6>`):

- Strips `<script>` and `<style>` blocks and all disallowed tags
- Removes inline `on*` event handlers and `style="..."` attributes
- Neutralizes `javascript:` and non-image `data:` URLs in `href` / `src` attributes (allowing safe base64 image data URIs in `src`)

## Services & Debugging

### `cache(): \Sphp\Cache\Cache`

Returns a database-backed `Cache` instance (`put`, `get`, `has`, `forget`, `remember`, `flush`).

```php
$count = cache()->remember('users_count', 300, fn () => \App\Models\Users::count());
```

### `dispatch(\Sphp\Queue\JobInterface $job, string $queue = 'default', int $delay = 0): void`

Serializes and pushes a job onto the database queue.

```php
dispatch(new \App\Jobs\SendWelcomeMail('alice@example.com', 'Alice'));
```

### `dd($value)`

Prints a formatted `<pre>` dump of any variable via `print_r()` and halts execution immediately (`die()`).
