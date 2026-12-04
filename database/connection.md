# Database Connections & Migrations

S-PHP 3 supports **SQLite**, **MySQL**, and **PostgreSQL** through `Sphp\Core\Database` (built on PDO) and ships with a timestamped SQL migration runner in `app/Database/init.php`.

## Database Connection (`Sphp\Core\Database`)

By default, S-PHP 3 uses zero-config **SQLite** at `app/Database/database.sqlite` (creating the directory and file automatically and enabling `PRAGMA foreign_keys = ON`).

Switch drivers at any time in `.env`:

::: code-group

```ini [SQLite (Default)]
DB_CONNECTION = sqlite
DB_DATABASE = app/Database/database.sqlite
```

```ini [MySQL]
DB_CONNECTION = mysql
DB_HOST = 127.0.0.1
DB_PORT = 3306
DB_DATABASE = sphp
DB_USERNAME = sphpuser
DB_PASSWORD = dbpassword
```

```ini [PostgreSQL]
DB_CONNECTION = pgsql
DB_HOST = 127.0.0.1
DB_PORT = 5432
DB_DATABASE = sphp
DB_USERNAME = sphpuser
DB_PASSWORD = dbpassword
```

:::

### Accessing the Connection

A shared `Database` singleton is registered in `bootstrap/app.php` under `'db'`:

```php
$db = app('db'); // Sphp\Core\Database instance
$pdo = $db->connection; // Underlying PDO instance
```

Inside controllers extending `Sphp\Core\Controller`, use `$this->db`.

### Running Parameterized Raw Queries

Use `$db->query($sql, $params)` for safe prepared statements. It automatically returns fetched associative rows for queries that return columns (`SELECT`), or `[]` for writes (`INSERT`, `UPDATE`, `DELETE`):

```php
$rows = app('db')->query(
    'SELECT id, name, email FROM users WHERE role = ? AND verified = ?',
    ['admin', 1]
);
```

## SQL Migrations

Migrations are plain `.sql` files stored in `app/Database/` with a 14-digit timestamp prefix (`YYYYMMDDHHMMSS_name.sql`). Executed filenames are tracked in the `migrations` table so each migration runs once.

### Built-in Migrations

S-PHP 3 ships with schema migrations for all core tables:

- `users` (`id`, `name`, `email`, `password`, `verified`, `role`, `created_at`)
- `jobs` & `failed_jobs` (DB queue system)
- `password_resets` (hashed reset tokens)
- `sessions`
- `personal_access_tokens` (API Bearer tokens)
- `cache` (DB cache store)

### Creating a Migration

```bash
php do migration create_posts
```

This generates `app/Database/<timestamp>_create_posts.sql`. Write standard MySQL-style DDL:

```sql
CREATE TABLE posts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_posts_user_id (user_id)
);
```

### Automatic Cross-Driver SQL Adaptation

When you run migrations on SQLite or PostgreSQL, `app/Database/init.php` automatically adapts common MySQL DDL constructs:

- **SQLite**: converts `INT AUTO_INCREMENT PRIMARY KEY` → `INTEGER PRIMARY KEY AUTOINCREMENT`, `NOW()` → `CURRENT_TIMESTAMP`, `TINYINT(n)` → `INTEGER`, strips backticks, and extracts inline `INDEX ...` lines into `CREATE INDEX IF NOT EXISTS` statements.
- **PostgreSQL**: converts `INT AUTO_INCREMENT PRIMARY KEY` → `SERIAL PRIMARY KEY`, `DATETIME` → `TIMESTAMP`, `TINYINT(n)` → `BOOLEAN`, strips backticks, and extracts inline `INDEX ...` lines into `CREATE INDEX IF NOT EXISTS`.
- **MySQL**: automatically runs `CREATE DATABASE IF NOT EXISTS` before migrating.

### Running Migrations

```bash
# Run all pending migrations
php do migrate

# Drop every table/view and re-run all migrations from scratch
php do migrate:fresh
# Alias:
php do fresh
```

::: warning Destructive Command
`php do migrate:fresh` drops **all** tables and views in the configured database before re-running migrations. Do not run it against production data.
:::
