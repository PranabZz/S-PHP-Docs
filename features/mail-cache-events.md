# Mail, Cache & Events

S-PHP 3 includes built-in, zero-dependency services for sending email, caching computed values in your database, and dispatching priority-ordered events.

## Mail (`Sphp\Services\SMTPMailer`)

`SMTPMailer` supports both **ESMTP** delivery (`tls`, `ssl`, or `none` encryption, optional `AUTH LOGIN`, CRLF normalization, and RFC 5321 dot-stuffing) and a **`log` mailer** for zero-setup local development.

### Local Development (`MAIL_MAILER=log`)

In `.env.example`, `MAIL_MAILER=log` is enabled by default. Instead of opening a network socket, rendered emails are written to `public/storage/logs/debug.log` and streamed live in the **Logs** panel of `php do up`.

### Real SMTP or Mailpit

```ini
# Local Mailpit / Mailhog
MAIL_MAILER = smtp
MAIL_HOST = 127.0.0.1
MAIL_PORT = 1025
MAIL_ENCRYPTION = none
MAIL_USERNAME =
MAIL_PASSWORD =
MAIL_FROM_ADDRESS = hello@sphp.local

# Production SMTP (STARTTLS)
# MAIL_MAILER = smtp
# MAIL_HOST = smtp.example.com
# MAIL_PORT = 587
# MAIL_ENCRYPTION = tls
# MAIL_USERNAME = user@example.com
# MAIL_PASSWORD = app-password
# MAIL_FROM_ADDRESS = no-reply@example.com
```

### Sending an Email

```php
use Sphp\Services\SMTPMailer;

SMTPMailer::getInstance()->sendEmail(
    fromEmail: env('MAIL_FROM_ADDRESS', 'no-reply@sphp.local'),
    toEmail: 'alice@example.com',
    subject: 'Welcome to S-PHP 3',
    body: '<h1>Hello!</h1><p>Thanks for signing up.</p>'
);
```

For slow network sends, wrap `sendEmail()` inside a [queued job](./queues.md) so HTTP requests stay fast.

To test with custom settings without mutating the shared singleton, pass an override array to `SMTPMailer::getInstance($overrideConfig)`.

---

## Database Cache (`Sphp\Cache\Cache` & `cache()`)

S-PHP 3 ships with a portable database-backed cache stored in the `cache` table (works across SQLite, MySQL, and PostgreSQL using driver-aware identifier quoting). Values are JSON-encoded with Unix-timestamp expiration.

Access it anywhere with the global `cache()` helper or `Sphp\Cache\Cache::store()`:

```php
// Store a value for 5 minutes (default TTL is 3600 seconds)
cache()->put('dashboard_stats', ['users' => 42, 'jobs' => 3], ttlSeconds: 300);

// Retrieve a value (returns $default if missing or expired)
$stats = cache()->get('dashboard_stats', []);

// Check existence
if (cache()->has('dashboard_stats')) {
    // ...
}

// Compute and cache on miss
$report = cache()->remember('daily_report', 600, function () {
    return ['total' => \App\Models\Users::count()];
});

// Delete a single key or flush the entire cache table
cache()->forget('dashboard_stats');
cache()->flush();
```

---

## Events (`Sphp\Services\Event`)

`Sphp\Services\Event` provides a lightweight in-process event bus with numeric priority ordering (higher priority runs first) and optional automatic job queueing.

```php
use App\Jobs\SendWelcomeMail;
use Sphp\Services\Event;

// Register listeners (higher priority runs first; default priority is 1)
Event::handle('user.registered', function () {
    error_log('Audit: new user registered');
}, priority: 10);

Event::handle('user.registered', function () {
    cache()->forget('dashboard_stats');
}, priority: 1);

// Dispatch an event (and optionally push a JobInterface onto the queue)
Event::dispatch('user.registered', new SendWelcomeMail('alice@example.com', 'Alice'));
```
