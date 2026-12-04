# Queues & Workers

S-PHP 3 includes a database-backed job queue (`Sphp\Queue\*`) built for reliable background processing across **SQLite**, **MySQL**, and **PostgreSQL**—with zero external broker required.

## Creating a Job

Scaffold a new job class in `app/Jobs/`:

```bash
php do job SendInvoice
```

Every job implements `Sphp\Queue\JobInterface` (which requires a single `handle(): void` method). Store constructor arguments on matching properties (PHP 8 promoted properties work cleanly) so `Queue` can serialize them safely to JSON:

```php
<?php

namespace App\Jobs;

use Sphp\Queue\JobInterface;
use Sphp\Services\SMTPMailer;

class SendInvoice implements JobInterface
{
    public function __construct(
        private string $email,
        private int $invoiceId,
    ) {}

    public function handle(): void
    {
        $from = env('MAIL_FROM_ADDRESS', 'no-reply@sphp.local');
        SMTPMailer::getInstance()->sendEmail(
            $from,
            $this->email,
            "Invoice #{$this->invoiceId}",
            "<p>Your invoice #{$this->invoiceId} is ready.</p>"
        );
    }
}
```

::: warning JSON Serialization Rule
`Queue` serializes jobs as `{"job": ClassName, "data": {...}}` using reflection over constructor parameters and matching properties (avoiding unsafe PHP `unserialize()`). Every required constructor parameter must have a matching property name with JSON-serializable values.
:::

S-PHP 3 ships with three ready-to-use mail jobs in `app/Jobs/`:
- `App\Jobs\SendWelcomeMail`
- `App\Jobs\SendVerificationMail`
- `App\Jobs\SendPasswordResetMail`

## Dispatching Jobs

Use the global `dispatch()` helper or `Sphp\Queue\Queue::push()`:

```php
use App\Jobs\SendInvoice;
use Sphp\Queue\Queue;

// Default queue, runs immediately
dispatch(new SendInvoice('user@example.com', 42));

// Named queue with a 30-second delay
dispatch(new SendInvoice('user@example.com', 42), queue: 'billing', delay: 30);

// Direct Queue API
Queue::push(new SendInvoice('user@example.com', 42), queue: 'default', delay: 0);
```

## Running Workers

During local development, `php do up` automatically starts and monitors a queue worker alongside the HTTP server.

To run standalone workers (for production, Docker, or dedicated queues):

```bash
php do work
```

### Worker Options

| Flag | Default | Description |
| --- | --- | --- |
| `--queue=<name>` | `default` | Queue name to consume. |
| `--tries=<n>` | `3` | Maximum attempts before moving a job to `failed_jobs`. |
| `--sleep=<sec>` | `2` | Seconds to sleep when no jobs are available. |
| `--backoff=<sec>` | `5` | Base retry backoff in seconds (linear delay: `backoff * attempts`). |
| `--retry-after=<sec>` | `90` | Seconds before a reserved job from a crashed worker becomes eligible again. |
| `--once` | `false` | Process at most one job and exit. |
| `--stop-when-empty` | `false` | Drain the queue and exit once no available jobs remain. |

```bash
php do work --queue=billing --tries=5 --sleep=1 --backoff=10
php do work --stop-when-empty
```

## Reliability & Concurrency Guarantees

- **Atomic Locking**:
  - **SQLite**: Uses `BEGIN IMMEDIATE` transactions with `PRAGMA busy_timeout = 5000`.
  - **MySQL / PostgreSQL**: Uses `SELECT ... FOR UPDATE SKIP LOCKED` so multiple concurrent workers never execute the same job twice.
- **Retries with Backoff**: If `handle()` throws an exception and `attempts < maxTries`, the job is released with `available_at = time() + ($backoff * $attempts)`.
- **Crash Recovery**: If a worker dies mid-job, any reservation older than `--retry-after` seconds is automatically re-claimed by another worker.
- **Graceful Shutdown**: On systems with `ext-pcntl`, `SIGTERM` and `SIGINT` let the active job finish before stopping cleanly.

## Managing Failed Jobs

When a job exhausts `--tries` (or has an invalid payload), it is moved transactionally from `jobs` into `failed_jobs` along with the full exception trace.

```bash
# List failed jobs with ID, queue, class, timestamp, and error summary
php do queue:failed

# Re-queue a single failed job by ID
php do queue:retry 7

# Re-queue all failed jobs
php do queue:retry all

# Delete all failed jobs
php do queue:flush
```
