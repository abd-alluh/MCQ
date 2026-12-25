# MCQ

Angular 22 standalone frontend backed by Spring Boot 4 and PostgreSQL.

## GitHub prototype

The standalone Arabic prototype in [`docs/index.html`](docs/index.html) mirrors the current Angular navigation, red toolbar, purple subject tiles, red exam heading, student results table, and doctor exam-creation flow. Open it locally, or publish it with GitHub Pages by choosing **Settings → Pages → Deploy from a branch → your default branch → `/docs`**. Its sample exams and results stay in the browser and are not connected to the backend.

## Architecture

```text
Angular (port 4200 in development, port 4000 for built SSR)
  -> same-origin /api proxy
Spring Boot (port 8080)
  -> Spring Data JPA + Flyway
PostgreSQL (host port 5433)
```

The Angular app does not connect directly to PostgreSQL. The backend owns authentication, role checks, validation, exam data, scoring, and migrations. Student exam responses never include correct answers.

## Prerequisites

- Node.js 24+ and npm
- JDK 25 or newer
- Docker Compose, or an existing PostgreSQL server

## Start locally

1. Start PostgreSQL:

   ```powershell
   if (-not (Test-Path database/.env)) {
     Copy-Item database/.env.example database/.env
   }
   docker compose --env-file database/.env -f database/compose.yaml up -d
   ```

   The local defaults are documented in `database/README.md`. Change the local `database/.env` values when needed; do not commit that file.

2. Start the Spring Boot backend:

   ```bash
   cd test
   ./mvnw spring-boot:run
   ```

   On Windows PowerShell use `.\mvnw.cmd spring-boot:run`. Spring runs Flyway migrations automatically and serves `/api` on port 8080.

3. In another terminal, start Angular:

   ```bash
   npm install
   npm start
   ```

   Open `http://localhost:4200`. The dev-server proxy forwards `/api` to Spring Boot.

4. To run the built SSR server instead:

   ```bash
   npm run build
   npm run serve:ssr:MCQ
   ```

   Open `http://localhost:4000`. The SSR Express server proxies `/api` to `API_SERVER_ORIGIN`, defaulting to `http://localhost:8080`. It allows `localhost` and `127.0.0.1` by default; set `SSR_ALLOWED_HOSTS` to a comma-separated list of hostnames when deploying SSR on another domain.

## First doctor account

Public registration only creates students. Provision the first doctor through backend environment variables before starting Spring Boot:

- `BOOTSTRAP_DOCTOR_EMAIL`
- `BOOTSTRAP_DOCTOR_PASSWORD`
- `BOOTSTRAP_DOCTOR_USER_NAME`

Set all three together. The password is BCrypt-hashed, and an existing email is never overwritten. Unset the variables after the first successful startup. Keep real credentials out of source control and logs.

## Verification

```bash
cd test
./mvnw test
cd ..
npm run test -- --watch=false --browsers=ChromeHeadless
npm run build
```

The backend tests use an isolated H2 database; local PostgreSQL migrations run when the normal backend profile starts.

## Security notes

- Never use real or reused credentials in the included local database defaults.
- Authentication uses a server session cookie and CSRF protection.
- Student exam answers are scored by Spring Boot, not Angular.
