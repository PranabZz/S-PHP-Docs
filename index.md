---
layout: home

hero:
  name: "S-PHP 3"
  text: "Build fast. Prototype with AI."
  tagline: "Zero-bloat MVC PHP framework with zero-config SQLite, plain SQL migrations, built-in auth, queues, UI components, AGENTS.md, and llms.txt—built for rapid human and AI prototypes."
  image:
    src: /logo.png
    alt: S-PHP 3 Logo
  actions:
    - theme: brand
      text: Get Started
      link: /getting-started/installation
    - theme: alt
      text: AI Prototyping Guide
      link: /ai/prototyping
    - theme: alt
      text: llms-full.txt
      link: /llms-full.txt
      target: _blank
    - theme: alt
      text: GitHub
      link: https://github.com/PranabZz/S-PHP

features:
  - title: Built for AI Prototyping
    details: Ships with AGENTS.md, CLAUDE.md, /llms.txt, /llms-full.txt, one-command `php do resource`, and `php do test` so coding agents ship working prototypes on the first try.
    link: /ai/prototyping

  - title: Live Dev Dashboard (php do up)
    details: Run your PHP server, queue worker, live error/debug log tail, and CPU/RAM monitor together—or pass `--plain` for clean non-TTY streaming.
    link: /cli/commands

  - title: Multi-Database & Plain SQL Migrations
    details: Zero-config SQLite out of the box with seamless MySQL and PostgreSQL support, timestamped SQL migrations, static models, count(), and paginate().
    link: /database/connection

  - title: DB-Backed Queues & Workers
    details: Atomic job locking (BEGIN IMMEDIATE on SQLite, FOR UPDATE SKIP LOCKED on MySQL/Postgres), automatic retries with backoff, crash recovery, and failed_jobs CLI tooling.
    link: /features/queues

  - title: Auth & API Bearer Tokens
    details: Full session auth (login, registration, profile settings, password reset, HMAC-signed email verification) plus SHA-256 hashed Bearer tokens for /api/* routes.
    link: /features/authentication

  - title: Router, Validation & UI Components
    details: Full REST verbs with _method spoofing, auto-CSRF, Request::validate(), interactive debug error page, @layout/@component UI kit, and ESMTP/log mailer.
    link: /core-concepts/routing
---
