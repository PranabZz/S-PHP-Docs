# Error Handling

S-PHP 3 registers `Sphp\Core\ErrorHandler` automatically during bootstrap (`Sphp/function.php` and `bootstrap/app.php`). It converts PHP errors into `ErrorException`, captures uncaught exceptions, and handles fatal shutdown errors (`E_ERROR`, `E_CORE_ERROR`, `E_COMPILE_ERROR`, `E_PARSE`).

All errors are logged via PHP's `error_log()` with exception class, message, file, line, and full stack trace.

## Context-Aware Rendering

`ErrorHandler::handleException()` automatically selects the right output format based on the environment and request type:

1. **CLI (`php_sapi_name() === 'cli'`)** — Prints a colorized terminal report with exception type, message, file/line, contextual fix suggestion (if matched), and numbered stack frames.
2. **API / JSON Requests** — Triggered when the path starts with `/api`, `Accept` contains `application/json`, or `X-Requested-With: XMLHttpRequest` is set. Returns structured JSON:
   - In debug mode: includes `error`, `message`, `code`, `exception`, `file`, `line`, `suggestion`, and `trace`.
   - In production mode: returns only `error`, `message`, and `code`.
3. **Browser in Debug Mode (`APP_DEBUG=true`)** — Renders `Sphp/views/whoops.php`, a native Laravel-inspired interactive error explorer featuring:
   - Syntax-highlighted source snippets (`±8` lines around the target line)
   - Clickable application vs. vendor stack trace frames
   - Request metadata (method, URL, IP, headers, query/POST params, session, server env)
   - Automatic sensitive-data masking
4. **Browser in Production Mode (`APP_DEBUG=false` or `APP_ENV=production`)** — Clears output buffers and renders the safe fallback page `Sphp/error.html` without leaking internal paths or traces.

## Debug Mode Resolution

`ErrorHandler::isDebug()` checks `.env` in this order:

1. If `APP_DEBUG` is explicitly set (`true`/`false`), its boolean value is used.
2. Otherwise, if `APP_ENV=production`, debug mode is **disabled**.
3. Otherwise, debug mode defaults to **enabled** for local development.

## Built-in Solution Suggestions

`ErrorHandler::getSolutionSuggestion()` inspects common framework and database errors and surfaces actionable fix tips in both the browser debug UI and CLI output:

- Missing `.env` file (`cp .env.example .env`)
- Unresolvable Docker DB hostname (`DB_HOST = mysql` outside Docker)
- Database authentication failures (`Access denied for user`)
- Refused DB connections (`Connection refused`)
- Unknown database errors (`php do migrate`)
- Missing required files / autoload issues (`composer install`)

## Automatic Secret Masking

Before rendering request, session, or server arrays on the debug page, `ErrorHandler::maskSensitive()` recursively redacts any key containing:

`password`, `pwd`, `secret`, `token`, `key`, `auth`, `api_key`, `private_key`, `hash`, `db_password`, `root_password`, `app_key`

Masked values display as `••••••••`.
