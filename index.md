---
layout: home

hero:
  name: "S-PHP 3"
  text: "Build fast. Stay lightweight."
  tagline: "A lightweight, zero-bloat MVC PHP framework with routing, multi-DB models, queues & workers, auth, reusable UI components, and a live CLI dev dashboard."
  image:
    src: /logo.png
    alt: S-PHP 3 Logo
  actions:
    - theme: brand
      text: Get Started
      link: /getting-started/installation
    - theme: alt
      text: What's New in v3
      link: /introduction/what-is-sphp
    - theme: alt
      text: GitHub
      link: https://github.com/PranabZz/S-PHP

features:
  - title: Live Dev Dashboard (php do up)
    details: Run your PHP server, queue worker, live error/debug log tail, and CPU/RAM monitor together in a single interactive terminal UI.
    link: /cli/commands

  - title: Multi-Database & Migrations
    details: Zero-config SQLite out of the box with seamless MySQL and PostgreSQL support, timestamped SQL migrations, static models, count(), and paginate().
    link: /database/connection

  - title: DB-Backed Queues & Workers
    details: Atomic job locking (BEGIN IMMEDIATE on SQLite, FOR UPDATE SKIP LOCKED on MySQL/Postgres), automatic retries with backoff, crash recovery, and failed_jobs CLI tooling.
    link: /features/queues

  - title: Auth & API Bearer Tokens
    details: Full session auth (login, registration, profile settings, password reset, HMAC-signed email verification) plus SHA-256 hashed Bearer tokens for /api/* routes.
    link: /features/authentication

  - title: Router, Validation & Security
    details: Full REST verbs with _method spoofing, route groups, middleware chains, automatic CSRF validation on web routes, pipe-delimited Request::validate(), and an interactive debug error page.
    link: /core-concepts/routing

  - title: Views, UI Components & Services
    details: Build pages with @layout() and @component() (button, input, badge, theme-toggle, bottom-right toaster), ESMTP mail with local log mode, DB cache(), and priority events.
    link: /core-concepts/views-and-ui
---
