# Local PostgreSQL

This directory contains local database runtime infrastructure. It is intentionally
separate from the Spring Boot backend in `../test`.

## Start PostgreSQL

From the repository root, create the local environment file from the example:

```bash
test -f database/.env || cp database/.env.example database/.env
```

Then start the database:

```bash
docker compose --env-file database/.env -f database/compose.yaml up -d
```

The backend defaults match the development values in `compose.yaml`:

- Host: `localhost`
- Host port: `5433` (container port `5432`)
- Database: `mcq`
- User: `mcq_user`
- Password: `mcq_dev_password`

Do not use these development credentials outside a local environment. Copy
`.env` with local values if you need to override the defaults; do not commit
`.env`.

## Provision the first doctor

Public registration creates student accounts only. Set all three
`BOOTSTRAP_DOCTOR_*` variables in the backend process environment before the
first backend start to create a doctor account. The password is BCrypt-hashed.
After the account exists, unset those variables. The bootstrap never overwrites
an existing user.

Flyway schema migrations are owned by the backend and live in
`../test/src/main/resources/db/migration`.