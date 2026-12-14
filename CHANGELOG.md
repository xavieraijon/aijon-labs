# Changelog

All notable changes to the plugins and userscripts of this repository. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and each plugin or userscript follows
[Semantic Versioning](https://semver.org) on its own.

## tradesea-crt

Userscript for Tradesea (installed with Tampermonkey or Violentmonkey, not through Claude Code).

### 1.9.0 — 2026-12-14

#### Changed
- Settings move to a full-height side panel (right edge, or left with ⇄) so the chart stays visible while you
  adjust it. Folding sections that remember their state (CRT ranges, timeframes, appearance, PDH/PDL, opening
  gaps, general), switches, a one-line explanation where an option needs one, and related controls grouped on
  the same row (line styles side by side, a small table for NDOG/NWOG).
- NDOG/NWOG boxes are more translucent (12 % by default) and have no border; NWOG uses amber to tell them apart.
- The script's drawings no longer go into *Undo* nor into the saved layout.

#### Added
- Everything is customisable: line colour of each timeframe and of other chart timeframes, bullish/bearish label
  colours, line style for confirmed ranges, ranges in progress and the midpoint, line width, text size, PDH/PDL
  colour/style/width, NDOG and NWOG fill colour and opacity, gap label colour, and the recalculation interval.
- *Lock drawings* (on by default): the rays and boxes cannot be moved by accident.
- *Extend to the right* for gaps: when off, each NDOG covers its own day and each NWOG its own week.

### 1.8.0 — 2026-12-14

#### Fixed
- Setups whose range candle (C1) is not the candle right before the sweep were missed. C1 can now be followed by
  inside bars; C2 is the first candle that leaves C1's range.
- A second sweep of the same extreme that closes back inside no longer cancels the setup.

#### Added
- *Invalidate when price goes beyond C2's wick* setting (off by default) for those who want the previous,
  stricter rule.

### 1.7.0 — 2026-12-14

#### Added
- **PDH / PDL**: high and low of the previous CME trading day (18:00–17:00 New York), as orange rays from the
  start of that day. On by default.
- **NDOG / NWOG**: New Day and New Week Opening Gaps (close before the 17:00 break → 18:00 open; Friday close →
  Sunday open), as transparent yellow boxes extended to the right. Each has its own switch and number of recent
  gaps to show (defaults: 3 NDOG, 2 NWOG).
- *Levels* section in the settings panel.

#### Changed
- The script recognises its PDH/PDL rays and gap boxes by an invisible marker, so drawings of your own with the
  same names are never removed.
- 1H history extended to about 10 weeks, so older NWOG are available.

### 1.6.0 — 2026-11-24

#### Changed
- Each chart now always shows the setups of its own timeframe, whatever it is (15m, 10H, 2D, 33D, 2W, 3M,
  seconds…), read from the candles the chart itself draws. There is nothing to select any more: changing the
  timeframe changes the ranges.
- The list of timeframes becomes optional *extra timeframes* drawn on top (none by default). The *selected /
  active timeframe* modes are gone; settings from 1.5 are migrated.
- On multi-day charts the latest candle is only closed once all its trading days have ended (counted with the
  feed's daily candles), and rays are anchored by trade date so they start on the right candle.
- Recalculates every 15 seconds, and also when the chart finishes loading new data.

#### Removed
- The amber "unsupported timeframe" state: every time-based timeframe is supported.

### 1.5.0 — 2026-11-24

#### Added
- 15m, 30m, D, W and M timeframes, besides 1H to 12H. 15m and 30m are built from 15-minute candles aligned to
  the CME session; D and W are Tradesea's own trading-session candles and M is built from the daily ones.
- *From … to …* selector in the settings to tick a whole range of timeframes at once (default: 15m to D).
- *Active timeframe* mode now follows any chart timeframe in minutes (e.g. 5m, 45m, 90m) and D, W and M.

#### Changed
- On D, W and M charts, rays start on the right daily candle (a session that opens at 18:00 belongs to the next
  trading day).
- The data feed is only asked for the resolutions the selected timeframes need; D and W are refreshed at most
  once a minute.
- Installation guide: exact name of the *Allow User Scripts* switch (and *Developer mode*) in each language and
  browser, with direct links to Tampermonkey's details page.

### 1.4.0 — 2026-11-24

First public release.

#### Added
- Candle Range Theory detection on 12H, 8H, 6H, 4H, 3H, 2H and 1H, built from 1H candles aligned to the CME
  session (18:00 New York) so they match Tradesea's candles one to one.
- Each setup is drawn as two Horizontal Rays from C1 (`2H High (Bearish)`, `2H Low (Bearish)`): line colour by
  timeframe, label green for bullish and red for bearish, dashed while C2 is still open.
- Completed setups (opposite extreme reached) and invalidated ones (C2's wick broken, or optionally a later
  candle closing outside C1 on the swept side) are removed automatically.
- Recalculates every 30 seconds and at once when the symbol or timeframe changes; works on split layouts.
- Draggable badge with a settings panel: all selected timeframes or only the chart's active one, active/forming
  filters, 50% level, invalidation on close and maximum age. Settings and position are kept in the browser.
- English and Spanish interface, chosen from the browser language.
- Automatic updates from this repository through `@updateURL`.

## coolify-ops

### 0.3.1 — 2026-11-11

#### Fixed
- A connection dropped or timed out while Coolify was answering ended in a Python traceback instead of a JSON
  error, in every command. It is now reported as «Lost the connection to Coolify».
- `backup-restore` put the previous data back after **any** error when starting the import, also a 5xx, a 409 or
  a lost connection, where Coolify may already be importing. It now recovers only after a definite refusal; any
  other answer is reported as `state_unknown: true`, nothing more is touched and both copies are named.
- `backup-restore`: an ssh connection lost while the database was being emptied was reported as «could not
  empty» and the copy inside the database container was removed; lost while the previous data was being put
  back, it was reported as a failed recovery. The copy is now kept and the answer is `state_unknown: true`.
- `decommission --with-db` took any error whose text contained «404» (the database uuid, the response body) for
  «no backup API» and went on, leaving the backup files on the server. Only a real HTTP 404 counts now.
- `backup-restore`: a failed import on a database that was already empty answered `recovered: true`. It now
  answers `recovered: null` and says the database was and is empty.
- `backup-restore` reported «busy» for any error mentioning «lock timeout», not only the lock timeout of the
  reset.
- `backup-download` could write a dump inside a git repository when `git` gave no clear answer (timeout, unsafe
  ownership). A `.git` in the folder or above it is now enough to refuse.
- `backup-schedule --backup <uuid>` accepted the skill's own on-demand configuration and could change how many
  backups it keeps. It is now refused.

#### Changed
- `backup-schedule`: a schedule stopped with `--off` stays stopped when only `--frequency` or `--keep` change
  (before, any call without `--off` started it again). New `--on` to start it again; a call that changes
  nothing still does it on the skill's own schedule.
- A 403 on a backup or a restore says that they need the `deploy` permission.
- `yearly` appears in the help and the error message of `backup-schedule` (it was already accepted).
- The message of a restore that is still running after the timeout also says what to do if it ends in failure.
- `deploy-app` reads a failed restore in a fixed order (unknown state, recovered or not, still running) and says
  what to do in each case.

### 0.3.0 — 2026-11-10

#### Added
- `deploy-app` deploys Nuxt, Astro, SvelteKit, Angular with SSR and React Router (framework mode) without a
  Dockerfile of their own. The analysis reads their configuration (never runs it) and picks a Node server (new
  `node-ssr` template) or a static site served by nginx. Next.js with `output: 'export'` is served as a static
  site.
- Projects that cannot run on a plain server (SvelteKit `adapter-auto`, Astro or Nitro adapters for other
  platforms, Nuxt 2, Angular Universal) are blocked with the exact change that would make them deployable.
- React Router and Astro (server): the analysis warns when the project does not trust its own domain
  (`allowedActionOrigins`, `security.allowedDomains`). Behind HTTPS their origin checks see `http://` and reject
  every form submission (400/403); the skill shows the line to add (`stack.origin_fix`) and adds it only if the
  user asks.
- `create-app --env-domain KEY` and `env-domain <app> KEY…` set a variable to the app's own domain (used for
  Angular's `NG_ALLOWED_HOSTS`). If the variable fails, `create-app` still returns the app's uuid.
- `env-push --buildtime KEY…` and `create-postgres --buildtime` make secret variables available at build time
  (SvelteKit `$env/static/*`, which the analysis now detects and lists in `build_time_env`). `env-push` reports
  `--buildtime` keys missing from the file.
- `local_check.py --build-env KEY=value` (build-time test values, through `ARG` lines in a temporary copy of the
  Dockerfile, as Coolify does) and `--expect TEXT`; `verify.py --expect TEXT` checks the page body (e.g. that
  Angular rendered it on the server).

- `deploy-app` deploys Django without a Dockerfile of its own: gunicorn, static files with WhiteNoise,
  migrations on every start and a PostgreSQL database (also for projects that used SQLite). A generated
  `coolify_settings.py` loads the project's settings and overrides only the production values (secret key,
  `DEBUG` off, allowed hosts, HTTPS behind the proxy, `DATABASE_URL`, console logging); the project's own files
  are not changed. Settings that `manage.py` or `wsgi.py` assign instead of `setdefault`, Django < 4.2, `psycopg2`
  from source and Django with a frontend build are blocked with the change to make.
- Python projects install their dependencies from `uv.lock`, `poetry.lock`, `requirements.txt` or a plain
  `pyproject.toml` (in that order), including included requirement files and local path dependencies. The Python
  version also comes from `.python-version` and Poetry's `python` constraint.
- The Python templates have a `HEALTHCHECK` (a TCP connect run with Python, no curl needed). Coolify honours it
  even with its own health check off: it switches traffic only when the new container is healthy and keeps the
  previous version when it is not (e.g. a failing migration).
- `coolify.py env-generate <app> KEY…` and `create-app --env-generate KEY` set a random secret (e.g.
  `DJANGO_SECRET_KEY`) only if the app does not have it yet; the value is never printed. `verify.py --accept-4xx`.
- The analysis reports `env_vars.managed`: variables the deployment sets itself, never offered in `env-template`.
- `repo.py init` also ignores `db.sqlite3`, `staticfiles/` and `media/` in new repositories, and the generated
  `.dockerignore` keeps `db.sqlite3` and `staticfiles` out of the image.

- `deploy-app` deploys Laravel 11+ without a Dockerfile of its own (new `php-laravel` and `php-laravel-api`
  templates): Apache serving `public/` as a non-root user, Composer, PHP extensions from `composer.json` and
  `composer.lock`, the Vite front end built where PHP is available (Wayfinder starter kits), migrations and
  `php artisan optimize` on every start, logs to stderr, a `HEALTHCHECK`, and a PostgreSQL database (`DB_URL`).
  A generated `config/trustedproxy.php` makes Laravel trust Coolify's proxy only inside the image, so URLs and
  assets use `https://`. Only the variables the project added are asked; skeleton keys with a different value in
  `.env.example` are listed in `env_vars.changed_defaults` and the skill asks whether production needs them. Laravel 10 or older, the pre-11 structure, Laravel Mix, private Composer
  repositories and Redis are blocked with the change to make; queue workers, the scheduler, Reverb and Inertia
  SSR are reported as not deployed.
- `create-app --env-url KEY` and `env-url <app> KEY…` set `KEY=https://<the app's domain>` (Laravel `APP_URL`);
  `env-generate KEY:laravel` creates a Laravel `APP_KEY`; `create-postgres --env-key KEY` names the variable that
  receives the database URL.
- `auth.json` (Composer credentials) is reported as a sensitive file.
- `deploy-app` has a mode for «my change does not show»: it checks whether the change was pushed and, when the
  last deployment failed, reads that deployment's log (a failed migration keeps the previous version running).
- Repositories with several apps in subfolders (e.g. `backend/` + `frontend/`, no app at the root): the analysis of
  the repository lists each app folder (`monorepo.apps`), and each one is deployed from its folder as its own
  Coolify app (`base_directory`), with its own domain (`<repository>-<folder>`), in one Coolify project per
  repository, redeployed only when its folder changes (watch paths). `analyze.py` on an app folder reports the
  repository (`git.root`, `git.subdir`).
- `create-app --watch-paths GLOB` (repeatable); `--base-dir`, `--dockerfile` and watch paths are checked against
  Coolify's own path rules before anything is created.
- `decommission --with-project` keeps a project that other apps in `apps.json` still use (`project_kept`).
- Workspaces (npm/yarn/pnpm, Turborepo, Nx, Lerna, Rush, uv), a root app plus several app folders, and
  dependencies outside the app folder (`file:../`, `workspace:`, `-e ../`) are blocked with the change to make.

- PostgreSQL backups through Coolify (4.6.0 or later). `create-postgres` schedules a daily backup on the server
  keeping the last 7 (`--backup none` to skip). New commands: `backup-status`, `backup-schedule` (frequency, how
  many are kept, on/off; keeping fewer asks first), `backup-now`, `backup-restore` (asks first, backs up the
  current data, empties the `public` schema and restores a server backup with Coolify's import, so tables created since
  the backup do not block it; if the import fails the previous data is put back; needs `ssh` and PostgreSQL 15+), `backup-restore-status` and
  `backup-download` (`pg_dump` over ssh to `~/.config/coolify-ops/backups/<app>/`, never into a git repository; a
  broken dump is never kept). Manual and safety backups are kept apart from the scheduled ones (last 5), so they
  never push out the backup being restored. Failure output shows only error lines, never row data.
- `decommission --with-db` deletes the database's backups on the server first (Coolify would leave the files).
- `deploy-app` offers to download a copy before decommissioning an app with a database, and mentions restoring a
  backup after a Django or Laravel rollback.

#### Changed
- `backup-status` reports the server's `timezone` (backup crons run in it); `check` also prints `base_domain` and
  `ssh`.
- `provision-server` check mode tests the server's own IP (not the DNS answer, which may be a proxy), the ports it
  listens on, and requires filtered panel ports on a VPS; the tutorial and the skill cover proxied DNS records,
  router port forwarding, the DuckDNS updater and a missing ssh key.
- `nginx-spa.conf` falls back to the file the framework writes for client-side routes (`index.html`, `200.html`,
  `index.csr.html`, `__spa-fallback.html`) and no HTML page is cached. Static sites that are not single-page apps
  get `nginx-static.conf`, which now serves the site's own `404.html`.
- `prepare.py` refuses build folders, fallback files and environment values read from the project's config that
  are not plain paths or names, before writing anything.
- The API token also needs `read:sensitive`: Coolify 4.6 requires it to read an app's logs (`logs` answered 403).
  The docs said it was not needed.
- Angular 21 builds with Node 22 and Angular 22 with Node 24.
- `deploy-app` no longer assumes it must create the database: if the user brings their own PostgreSQL,
  `DATABASE_URL` is handled like any other variable and the summary says «external».
- `local_check.py` exits with a non-zero code when the check fails, and reports a missing Dockerfile as JSON.
- `repo.py init` also ignores the build output folder (`dist/`, `build/`…) when the image builds it, so a local
  build (which may hold inlined build-time values) is not committed. Plain static sites are not affected. In a
  repository with several apps it ignores each app's build folder (`frontend/dist/`).
- `repo.py commit` scans what the commit will include: with `--all`, the whole repository (even when run from an
  app folder), and always anything already staged.
- Compose files only block when more than one service builds from the project folder; services that only use an
  image (a local database, Redis…) are ignored, and the folders other services build from count as app folders.
- A folder inside a git repository is analysed with the repository's remote and branch (it used to have no git
  information unless `.git` was in that very folder). A folder inside a repository at the home folder (dotfiles),
  and an app folder whose name Coolify rejects as a base directory (e.g. with spaces), are blocked.
- `coolify.py status` reports each app's `base_dir`, and each PostgreSQL database's `backups` (on/off,
  frequency, last successful backup).
- `coolify.py` exits with code 1 whenever its answer has `ok: false` (e.g. a failed `wait`), not only on errors.
- Build folders of the new frameworks (`.output`, `.nuxt`, `.svelte-kit`, `.astro`, `.react-router`) are left out
  of the image, the analysis and the `.gitignore` written for new repositories.

#### Fixed
- `verify.py --routes` with no route after it crashed with `--external`; it now probes `/`.
- `provision-server` health checks on a VPS could never pass when the ssh user is not in the docker group: the
  skill now says how to check through the panel instead.
- `init` run again (e.g. to add `--ssh`) keeps the saved server and GitHub App instead of picking `localhost` and
  the first app.
- Build-time variables (`VITE_*`, `NEXT_PUBLIC_*`, `NUXT_PUBLIC_*`, `REACT_APP_*`, SvelteKit's `$env/static`) never
  reached a real deployment: Coolify drops a build argument the Dockerfile does not declare with `ARG`, and no
  template declared one. `local_check.py` patched it in only for the local check, so every real build silently
  built with `undefined`/empty values. `prepare.py` now declares `ARG` for every such variable.
- Laravel projects with a `package.json` (nearly all) were treated as a Vite single-page app and got an nginx
  image that could not run them.
- A compose file's `networks:` and `volumes:` keys were counted as services, so a project with one service and a
  named volume was reported as multi-service. Services indented with 4 spaces (Laravel Sail) are now recognised.
- Python projects without a `requirements.txt` (uv, Poetry, plain `pyproject.toml`) got a Dockerfile that failed
  at `COPY requirements.txt`.
- Plain `psycopg` (without `[binary]`) made the app fail at start on the slim image (no libpq): the image now adds
  `psycopg[binary]`.
- `prepare.py --overwrite` regenerates a Dockerfile it wrote before (it used to skip any project that already had
  one, so the documented way to change e.g. the Node version did nothing).
- nginx redirects (e.g. `/about` → `/about/`) are relative, so they keep HTTPS and the host behind the proxy.
- React Router, Remix with Vite, SolidStart, Qwik City, Vike and TanStack Start projects were treated as a Vite
  single-page app served from `dist/`, which deployed a broken site without any warning; Analog was treated as a
  plain Angular app. Classic Remix keeps working with the `node-server` template.
- Angular with SSR was deployed with the static template and only a warning.
- Next.js with `output: 'export'` got the `nextjs` template, whose `next start` refuses to run with that option.

### 0.2.1 — 2026-11-07

#### Fixed
- `rollback` works again: Coolify 4.6 only accepts `{"commit": "<tag>"}` and rejected the `docker_tag` field
  with a 422. The rollback now returns its `deployment_uuid`, so the skill waits for it and verifies the app.
- `env-push` no longer uploads empty values. An empty `DATABASE_URL=` line used to overwrite the URL that
  `create-postgres` had just set. Skipped keys are reported by name (`skipped_empty`).
- Commands that take an app name now find apps missing from the local `apps.json` by looking them up on the
  server. Ambiguous names ask for the uuid.
- `provision-server` no longer depends on files that are not installed with the plugin. The hardening commands,
  the GitHub webhook proxy configuration and the example app are in `reference/server-setup.md`, and the guide
  is linked by URL.
- `provision-server` on a VPS: the health check no longer targets the panel port closed by the firewall, and
  the port check targets the public IP instead of the bare domain.
- `provision-server` on a VPS no longer lets the install start without a provider firewall: before installing,
  the panel ports must be `filtered`, not just `closed` (`server.py ports --require-filtered`).
- `decommission --with-db/--with-project` refuses before deleting anything when the database or project is not
  in the local registry, instead of silently skipping them; the registry entry is also found by uuid.
- A project that was not a git repository is now committed whole (with a `.gitignore`) before its first push,
  and a new repository is added to the GitHub App's access before deploying.

#### Added
- `repo.py`: the skill's only way to use git (`state`, `init` with a `.gitignore`, `commit` after a secrets scan).
  It has no push. `git` is no longer in `allowed-tools`, so a push can never be approved by the skill's
  permissions (the old `git -C *` pattern also matched `git -C <path> push`).
- `protect` command: user and password on an app's domain (Coolify's basic auth). The password is generated
  locally, saved in `secrets/<app>.access` (mode 600) and never printed.
- `env-push --only KEY…`: upload only some keys, so values changed in the panel are not overwritten.
- `provision-server` reference blocks for users without an ssh key, working as root on a fresh VPS, and a private
  network (Tailscale) to reach the API of a VPS.
- `env-template` command: creates `secrets/<app>.env` with empty keys (mode 600) without touching existing values.
- `analyze.py` blocks apps that need MySQL/MariaDB, MongoDB or Redis (only PostgreSQL can be created).

#### Changed
- Git remotes are printed without any credentials they contain, and GitHub repository names may contain dots.
- `decommission` also deletes the app's local `secrets/<app>.env` and `.access` files.
- `verify.py --protected`: for an app with a user and password, its routes must answer 401.
- A project with its own `Dockerfile` is deployed as is whatever its framework; the docs and the skill now agree.
- Listing rollback images is read-only and no longer needs `--confirmed`; rolling back still does.
- `deploy-app`: clear steps for folders without git or a GitHub remote, for local checks of apps that need a
  database, and for each result of the server check.
- `provision-server`: what to do if a password is pasted in the chat; also triggers on «check my server»;
  `check` works without a configuration.
- Spanish security policy completed (reporting steps, supported versions); both versions now describe what
  `allowed-tools` really allows.
- The guide's webhook check is done from outside the network and says which answers are expected.

### 0.2.0 — 2026-11-07

First public release.

#### Added
- Skill `provision-server`: guides the setup of a Coolify server on a VPS or a home server (diagnosis over ssh,
  wildcard DNS, ports seen from the Internet, hardening, install, API, GitHub App), checking every step. It never
  runs `sudo`, never handles passwords and never accepts unknown ssh host keys.
- Script `server.py` with `diagnose`, `dns`, `ports` and `health`.
- `env-delete` command (removes a variable and its preview copy).
- The API token can also be read from `~/.config/coolify-ops/token` (Linux and other systems without a Keychain).
- Tutorial «Coolify from scratch» in English and Spanish (`docs/en`, `docs/es`).
- Example app `examples/hello-fastapi` to try the whole flow.
- Bilingual repository: `README.md` / `README.es.md`, contributor guides, `SECURITY.md`, `CONTRIBUTING.md`, issue
  and pull request templates.
- CI on Python 3.10 and 3.13, plugin validation, and a check that no private IPs or e-mail addresses are committed.

#### Changed
- **Breaking:** plugin renamed `coolify-deploy` → `coolify-ops` and skill `desplegar-coolify` → `deploy-app`.
- **Breaking:** code, commands, JSON keys and messages in English (Claude still answers in the user's language).
  Commands: `check`, `init`, `status`, `domain-check`, `create-project`, `create-app`, `create-postgres`,
  `env-set`, `env-push`, `env-list`, `env-delete`, `deploy`, `wait`, `last-deployment`, `logs`, `rollback`,
  `decommission`.
- The configuration moves to `~/.config/coolify-ops/` (mode 700); a v0.1 configuration in
  `~/.config/coolify-deploy/` is migrated automatically.
- The API token needs the `delete` permission as well.
- `server.py ports` checks Coolify's realtime ports (6001/6002) too, submits all ports at once, waits longer for
  slow check-host nodes and backs off when check-host rate-limits.

#### Fixed
- `decommission` left volumes, images and folders on the server: Coolify answers 404 before its background
  cleanup runs, and deleting the project in between made that cleanup fail. It now watches the server over ssh
  until the cleanup has finished, only then deletes the project, and removes the deleted app's own images.
- `status` showed auto-deploy as unknown: it is now read from the app settings.
- `env-list` listed the preview copies of every variable.
- Remote ssh commands gave wrong results when the server user's login shell was zsh or fish: they now run
  through `sh -s`.
- `verify.py --external` failed when a check-host node gave no answer: that is now reported as partial.

## coolify-deploy (old name)

### 0.1.0 — 2026-11-06

#### Added
- First version of the `desplegar-coolify` skill: project analysis, Dockerfile from templates (FastAPI, Flask,
  Node, Next.js, SPA with nginx, static, PHP), local check with Docker, deployment through the Coolify API with
  HTTPS, optional private PostgreSQL, variables from a file, verification (certificate, routes, external access,
  server health) and the `estado`, `logs`, `actualizar`, `variables`, `rollback` and `retirar` modes.
