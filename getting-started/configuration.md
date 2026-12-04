# Configuration

S-PHP 3 is configured via a `.env` file in the project root, loaded automatically by `Sphp/function.php` and mapped into an array by `app/config/config.php`.

## Environment File (`.env`)

Copy `.env.example` to `.env` to customize your environment:

```bash
cp .env.example .env
```

```ini
# Database configuration
# Supported drivers: sqlite, mysql, pgsql
DB_CONNECTION = sqlite

# For SQLite:
DB_DATABASE = app/Database/database.sqlite

# For MySQL / PostgreSQL:
# DB_HOST = 127.0.0.1
# DB_PORT = 3306
# DB_DATABASE = sphp
# DB_USERNAME = sphpuser
# DB_PASSWORD = dbpassword
# DB_ROOT_PASSWORD = dbrootpassword
# COMPOSE_PROFILES = ${DB_CONNECTION}

# Application settings
APP_ENV = local
APP_DEBUG = true
APP_NAME = S-PHP
APP_TIMEZONE = UTC
APP_KEY = your-secret-key
APP_URL = http://127.0.0.1:8000
APP_PORT = 8000

# Mail configuration
# Supported mailers: smtp, log (log writes rendered emails to public/storage/logs/debug.log)
MAIL_MAILER = log
MAIL_HOST = 127.0.0.1
MAIL_PORT = 1025
MAIL_USERNAME =
MAIL_PASSWORD =
# Encryption: tls, ssl, or none (use none for local Mailpit/Mailhog)
MAIL_ENCRYPTION = none
MAIL_FROM_ADDRESS = hello@sphp.local
MAIL_FROM_NAME = S-PHP
```

### How `.env` Loading Works

- `loadEnv()` runs automatically when `Sphp/function.php` is loaded.
- If `.env` does not exist, S-PHP 3 gracefully falls back to `.env.example`.
- Existing system/container environment variables are never overwritten, making Docker and CI overrides seamless.
- `env('KEY', $default)` automatically casts `'true'` / `'false'` to booleans, `'null'` to `null`, and `'empty'` to `''`.

## Environment Variable Reference

### Database

| Variable | Default | Description |
| --- | --- | --- |
| `DB_CONNECTION` | `sqlite` | Driver: `sqlite`, `mysql`, or `pgsql` (`postgres`, `postgresql`). |
| `DB_DATABASE` | `app/Database/database.sqlite` | SQLite file path (or `:memory:`), or database name for MySQL/PostgreSQL. |
| `DB_HOST` | `127.0.0.1` | Database host for MySQL/PostgreSQL. |
| `DB_PORT` | `3306` / `5432` | Port (`5432` when `DB_CONNECTION=pgsql`, otherwise `3306`). |
| `DB_USERNAME` | `root` / `postgres` | Database username. |
| `DB_PASSWORD` | `''` | Database password. |

### Application

| Variable | Default | Description |
| --- | --- | --- |
| `APP_ENV` | `''` | Set to `production` to disable debug pages when `APP_DEBUG` is unset. |
| `APP_DEBUG` | `true` | Enables (`true`) or disables (`false`) the interactive debug error page and verbose JSON traces. |
| `APP_NAME` | `S-PHP` | Application display name used in outgoing emails. |
| `APP_KEY` | *(path hash fallback)* | Secret key used for HMAC-SHA256 email verification signatures. Always set a strong random value in production. |
| `APP_URL` | `http://127.0.0.1:<APP_PORT>` | Base URL used when generating password reset and verification links. |
| `APP_PORT` | `8000` | Default HTTP port for `php do up` and Docker Compose. |

### Mail

| Variable | Default | Description |
| --- | --- | --- |
| `MAIL_MAILER` | `smtp` (`log` in `.env.example`) | `smtp` for real ESMTP delivery or `log` to append rendered emails to `public/storage/logs/debug.log`. |
| `MAIL_HOST` | `smtp.gmail.com` | SMTP server hostname. |
| `MAIL_PORT` | `587` | SMTP port (`587` for TLS, `465` for SSL, `1025` for local Mailpit/Mailhog). |
| `MAIL_USERNAME` | `''` | SMTP auth username (leave empty for unauthenticated local servers). |
| `MAIL_PASSWORD` | `''` | SMTP auth password. |
| `MAIL_ENCRYPTION` | `tls` | `tls` (STARTTLS), `ssl`, or `none`. |
| `MAIL_FROM_ADDRESS` | `MAIL_USERNAME` fallback | Default sender email address. |
| `MAIL_LOG_PATH` | `public/storage/logs/debug.log` | Custom log file path when `MAIL_MAILER=log`. |

## Application Config (`app/config/config.php`)

`app/config/config.php` reads these `.env` keys into a configuration array registered as the `config` singleton in `bootstrap/app.php`:

```php
$config = app('config');
$db = app('db'); // Shared Sphp\Core\Database instance
```

::: warning Security Reminder
Never commit your `.env` file to version control. Always set a unique `APP_KEY` and set `APP_DEBUG=false` and `APP_ENV=production` in production deployments.
:::
