# Directory Structure

S-PHP 3 separates framework internals (`Sphp/`) from your application code (`app/`) using PSR-4 autoloading configured in `composer.json`.

```text
s-php/
├── Sphp/                        # Framework core (namespace Sphp\)
│   ├── Auth/
│   │   ├── Auth.php             # Session authentication
│   │   └── PersonalAccessToken.php # SHA-256 Bearer API tokens
│   ├── Cache/
│   │   └── Cache.php            # DB-backed key/value cache
│   ├── Cli/
│   │   └── DevDashboard.php     # Live TUI dev dashboard (`php do up`)
│   ├── Core/
│   │   ├── ApiController.php    # JSON/CORS/Bearer base controller
│   │   ├── App.php              # Lightweight service container
│   │   ├── Authenticable.php    # Authenticable contract
│   │   ├── Controller.php       # Base controller ($db, $env)
│   │   ├── Database.php         # PDO connector (SQLite, MySQL, PostgreSQL)
│   │   ├── ErrorHandler.php     # Whoops debug page, JSON/CLI/prod handlers
│   │   ├── Models.php           # Base ORM/CRUD model with pagination
│   │   ├── Request.php          # HTTP request & input helper
│   │   ├── Response.php         # JSON response helper
│   │   ├── Router.php           # Route matching, groups, middleware, CSRF
│   │   ├── Validator.php        # Pipe-delimited input validator
│   │   └── View.php             # Template renderer (@layout, @component)
│   ├── Queue/
│   │   ├── JobInterface.php     # Contract for queued jobs
│   │   ├── JobModel.php         # Atomic job reservation & failed_jobs store
│   │   ├── Queue.php            # Job serializer & enqueuer
│   │   └── Worker.php           # Queue worker loop with retries & signals
│   ├── Services/
│   │   ├── Event.php            # Priority event dispatcher
│   │   └── SMTPMailer.php       # ESMTP + local log mailer
│   ├── views/
│   │   └── whoops.php           # Interactive debug error template
│   ├── error.html               # Production error fallback page
│   └── function.php             # Global helpers & .env loader
├── app/                         # Application code (namespace App\)
│   ├── Controllers/
│   │   ├── Api/
│   │   │   └── AuthApiController.php
│   │   ├── Authentication/
│   │   │   ├── LoginController.php
│   │   │   ├── PasswordResetController.php
│   │   │   ├── RegisterController.php
│   │   │   └── VerificationController.php
│   │   ├── Dashboard/
│   │   │   ├── DashboardController.php
│   │   │   └── ProfileController.php
│   │   └── HomeController.php
│   ├── Database/
│   │   ├── 20250506082420_users.sql
│   │   ├── 20250506082421_jobs.sql
│   │   ├── 20250506082422_failed_jobs.sql
│   │   ├── 20250506082423_password_resets.sql
│   │   ├── 20250506082424_sessions.sql
│   │   ├── 20250506082425_personal_access_tokens.sql
│   │   ├── 20250506082426_cache.sql
│   │   └── init.php             # Multi-driver SQL migration runner
│   ├── Jobs/
│   │   ├── SendPasswordResetMail.php
│   │   ├── SendVerificationMail.php
│   │   └── SendWelcomeMail.php
│   ├── Middleware/
│   │   ├── Api.php
│   │   ├── ApiAuth.php
│   │   ├── AuthenticatedUser.php
│   │   ├── GuestMiddleware.php
│   │   └── VerifiedUser.php
│   ├── Models/
│   │   └── Users.php
│   ├── config/
│   │   └── config.php           # Environment-backed DB & mail config
│   ├── router/
│   │   ├── api.php              # Routes prefixed with /api
│   │   └── web.php              # Web application routes
│   └── views/
│       ├── components/          # Reusable UI components
│       ├── layout/              # Shared layouts (main.php)
│       ├── 403.html
│       ├── 404.html
│       ├── dashboard.php
│       ├── forgot-password.php
│       ├── login.php
│       ├── register.php
│       ├── reset-password.php
│       └── welcome.php
├── bootstrap/
│   └── app.php                  # Container bootstrap & core singletons
├── public/                      # Web server document root
│   ├── css/                     # theme.css, input.css, output.css
│   ├── img/                     # logo.png
│   ├── js/                      # toaster.js, himalaya.js
│   ├── storage/logs/            # error.log & debug.log
│   └── index.php                # HTTP front controller
├── tests/                       # Runnable test suites & worker benchmark
├── .env.example                 # Environment template
├── AGENTS.md                    # AI coding agent blueprint (CLAUDE.md symlinked)
├── Command.php                  # CLI command router
├── Dockerfile                   # PHP 8.3 Apache container
├── docker-compose.yaml          # SQLite / MySQL / PostgreSQL profiles
├── composer.json
├── logo.png
└── do                           # Executable CLI entrypoint (`php do`)
```

## Key Directories Explained

- **`Sphp/`**: Core framework classes mapped to the `Sphp\` namespace. You generally leave this untouched and extend or invoke it from `app/`.
- **`app/`**: Your application code mapped to the `App\` namespace—controllers, models, middleware, queued jobs, SQL migrations, routes, config, and views.
- **`bootstrap/app.php`**: Initializes helpers, registers `ErrorHandler`, creates the `Sphp\Core\App` container, and registers the `config`, `db`, and `router` singletons.
- **`public/`**: The only directory exposed over HTTP. `public/index.php` loads autoloaders, boots `bootstrap/app.php`, and delegates `/api/*` requests to `app/router/api.php` and all other requests to `app/router/web.php`.
- **`tests/`**: Standalone PHP test suites and the queue worker benchmark script.
