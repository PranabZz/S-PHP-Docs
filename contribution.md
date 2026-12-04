# Contribution & Testing

Contributions to **S-PHP 3** and its documentation are welcome.

## Contributing to S-PHP

### 1. Fork & Clone

Fork [PranabZz/S-PHP](https://github.com/PranabZz/S-PHP) on GitHub, then clone your fork locally:

```bash
git clone https://github.com/YOUR-USERNAME/S-PHP.git
cd S-PHP
composer install
cp .env.example .env
php do migrate
```

### 2. Create a Feature Branch

```bash
git checkout -b feat/your-feature-name
```

### 3. Follow Project Conventions

- Follow PSR-4 namespaces (`Sphp\` for framework internals, `App\` for application code).
- Keep implementations lightweight, readable, and dependency-minimal.
- **UI Guidelines**: Keep interfaces clean and uncluttered—avoid adding decorative or fake status pills/badges (such as `● active` or `● live`).

### 4. Run the Test Suite

Run all test scripts in `tests/` before opening a pull request:

```bash
php tests/framework_test.php
php tests/core_security_test.php
php tests/queue_test.php
php tests/dev_dashboard_test.php
php tests/mail_test.php
php tests/benchmark_workers.php
```

### 5. Commit, Push & Open a Pull Request

```bash
git add .
git commit -m "feat: describe your change"
git push origin feat/your-feature-name
```

Open a Pull Request against `PranabZz/S-PHP` describing what changed and how you tested it.

## Contributing to Documentation

This site is built with [VitePress](https://vitepress.dev/) in [PranabZz/S-PHP-Docs](https://github.com/PranabZz/S-PHP-Docs):

```bash
npm install
npm run docs:dev     # Local dev server with live reload
npm run docs:build   # Production build verification
npm run docs:preview # Preview production build locally
```
