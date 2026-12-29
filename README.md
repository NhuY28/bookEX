# Library Management — Docker deployment

Both the backend and frontend have their own Dockerfiles. The frontend is built with Vite and served by Nginx. The browser calls `/api` on the same frontend domain; Nginx proxies requests to the backend while preserving the `/api` prefix.

```text
Browser -> Frontend (Nginx) -> Backend (Express + Prisma) -> PostgreSQL
```

## Deployment files

| File | Purpose |
| --- | --- |
| `backend/Dockerfile` | Build TypeScript, generate Prisma Client, and run the API |
| `backend/docker-entrypoint.sh` | Apply migrations before starting the API |
| `frontend/Dockerfile` | Build React and create the Nginx image |
| `frontend/nginx/default.conf.template` | API proxy, health check, and React Router fallback |
| `docker-compose.yaml` | Run frontend, backend, and PostgreSQL locally or on a VPS |
| `.env.example` | Environment variable template for Compose in the root directory |
| `render.yaml` | Empty Blueprint with no automatically declared resources |

## Manual setup on Render

Create services in the order **PostgreSQL -> backend -> frontend** in the Render Dashboard.
Render builds directly from each Dockerfile in the GitHub repository. Do not create a
Blueprint; `render.yaml`, `backend/render.yaml`, and `docker-compose.yaml` are not
used in this workflow. Service names are optional and do not need to match the YAML files.

If the repository was previously linked to a Blueprint, open the Blueprint in the
Render Dashboard -> **Settings -> Auto Sync -> No** to stop automatic syncing.
Blueprint Auto Sync is independent of each Web Service's Auto-Deploy; you can still
keep Auto-Deploy enabled for manually configured services.

The `render.yaml` file currently has an empty resource list. To remove management of
resources from an old Blueprint, push this update to the exact branch the Blueprint
tracks, then sync and review the changes. Removing the declarations does not
automatically delete existing databases or services. Only delete unused resources in
the Dashboard after confirming they are not used by the application and necessary data
has been preserved. Deleting resources while the Blueprint still declares them may
cause Render to recreate them on the next sync.

Commit and push the Docker files and Nginx configuration to the branch you want to
deploy (for example, `main`) before creating the Web Services.

### 1. Create PostgreSQL

In Render, select **New -> Postgres** and fill in:

| Field | Example value |
| --- | --- |
| Name | `library-db-docker` |
| Database | `library` |
| User | `library` |
| Region | `Singapore` |
| PostgreSQL Version | `16` (same version tested with Compose) |
| Plan | Choose the plan you want to use |

Wait for the database status to become **Available**, open **Connect**, and copy the
**Internal Database URL**. The backend must be in the same region as the database to
use the internal URL. Use the exact URL provided by Render; do not manually append the
password to the URL.

### 2. Create the backend Docker Web Service

Select **New -> Web Service -> Git Provider**, connect the repository, and fill in:

| Field | Value |
| --- | --- |
| Name | For example `library-backend-docker` |
| Branch | The branch you pushed, e.g. `main` |
| Region | `Singapore` (same as database) |
| Language / Runtime | `Docker` |
| Root Directory | `backend` |
| Dockerfile Path | `./Dockerfile` |
| Docker Build Context Directory | `.` (if shown) |
| Docker Command | Leave blank to use the entrypoint and CMD in the image |
| Health Check Path | `/api/health` |

Set these variables in **Environment** before deploying:

| Backend variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `PORT` | `10000` |
| `DATABASE_URL` | The Internal Database URL copied earlier |
| `DIRECT_URL` | Same Internal Database URL if connecting directly to Render PostgreSQL |
| `JWT_SECRET` | Your own random secret string |
| `JWT_EXPIRES_IN` | `7d` |
| `ADMIN_EMAIL` | Email that will be granted the `ADMIN` role upon registration (optional) |
| `CLOUDINARY_CLOUD_NAME` | Your cloud name, required if using image uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key, required if using image uploads |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret, required if using image uploads |

You can generate `JWT_SECRET` locally with the following command and paste the output into Render:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Select **Deploy Web Service**. No separate npm build/start commands are needed:
the Dockerfile already builds TypeScript, and the entrypoint automatically runs
`prisma migrate deploy` before starting the API. Migrations create the schema on a
new database; they do not migrate old data or seed sample data. The backend does not
pre-create an admin account.

Example setting in the **backend's Environment**:

```env
ADMIN_EMAIL=admin@example.com
```

After deploying, register through the UI using that email and a password of your choice.
The account is created with the `ADMIN` role immediately upon registration, including
in the returned token. Other emails receive the `USER` role; any role sent from the
browser is not used to determine permissions.

Emails are compared after normalizing to lowercase and trimming leading/trailing
whitespace. No separate admin password variable is needed: the password is entered
at registration and hashed through the standard account flow. The system currently
does not include an email ownership verification step.

Leaving `ADMIN_EMAIL` blank or unset ensures new registrations always receive the
`USER` role. Changing this variable and redeploying the backend only affects future
registrations; it does not automatically change the role or password of existing
accounts in the database.

Any account with `role=ADMIN` in the database has administrative privileges, even if
its email differs from `ADMIN_EMAIL` or the variable has been removed. Additional
admins can be added by updating the role in the database or using an existing admin's
role-update endpoint (`PUT /api/users/:id/role`, body `{"role":"ADMIN"}`). The backend
checks the current role in the database on every request. A user whose role was
updated can reload the page or log in again for the UI to reflect the new permissions.

Wait for the backend to become **Live**, and verify that `https://<backend-host>/api/health`
returns JSON with `status: "OK"`. Copy the actual hostname assigned by Render to
configure the frontend.

### 3. Create the frontend Docker Web Service

Select **New -> Web Service**, connect the same repository, and fill in:

| Field | Value |
| --- | --- |
| Name | For example `library-frontend-docker` |
| Branch | Same branch as backend, e.g. `main` |
| Region | `Singapore` |
| Language / Runtime | `Docker` |
| Root Directory | `frontend` |
| Dockerfile Path | `./Dockerfile` |
| Docker Build Context Directory | `.` (if shown) |
| Docker Command | Leave blank so Nginx uses its default CMD |
| Health Check Path | `/healthz` |

The frontend must be a **Web Service**, not a Static Site. Set three variables:

```env
PORT=10000
BACKEND_SCHEME=https
BACKEND_HOST=<actual-backend-hostname>
```

For example, if the backend URL is `https://library-backend-abc.onrender.com`, set:

```env
BACKEND_HOST=library-backend-abc.onrender.com
```

`BACKEND_HOST` must not include `https://`, `/api`, or a trailing `/`.
A Free backend does not accept requests over the private network, so this setup uses
the backend's public HTTPS endpoint.

The frontend always builds with `VITE_API_BASE_URL=/api`; the browser calls the same
frontend domain and Nginx proxies to the backend. No additional Vite variables are
needed on Render. Do not put the database URL, JWT secret, or Cloudinary API secret
in the frontend. When the backend changes, update `BACKEND_HOST` and redeploy the
frontend.

### 4. Verification and subsequent deploy configuration

Post-deploy checks:

- `https://<frontend-host>/`: React UI.
- `https://<frontend-host>/books`: direct load/refresh still serves the React app.
- `https://<frontend-host>/healthz`: Nginx returns `OK`.
- `https://<frontend-host>/api/health`: Nginx forwards to the API.
- Register, log in, and load the book list to verify the database connection as well.

`/api/health` currently checks that the API is running without querying the database.

With manual setup, configure auto-deploy in each Web Service's **Settings**. If you
want automatic deploys only after GitHub Actions succeeds, select the option to wait
for CI checks there; modifying `render.yaml` does not configure these services.

Render only allows one active Free PostgreSQL instance per workspace, and Free
databases expire after 30 days. Two Free Web Services share a 750 hours/month quota
and may sleep after 15 minutes of inactivity. The first request may have to wait for
the backend to spin up. If an old Free database already exists, handle it or choose
an appropriate plan before creating a new one; back up any needed data before deleting.

## Running with Docker Compose locally or on a VPS

Requires Docker Engine and Docker Compose v2.

1. In the project root directory, copy the template:

   PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   Linux/macOS:

   ```bash
   cp .env.example .env
   ```

2. Fill in `POSTGRES_PASSWORD` and `JWT_SECRET` in `.env`. You can run the following
   command twice to generate two different random values:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Use a hex-formatted password to avoid having to URL-encode special characters in
   the PostgreSQL URL. To grant admin privileges upon registration, also set
   `ADMIN_EMAIL` in `.env` at the root directory. Keep `POSTGRES_DB` and `POSTGRES_USER`
   as simple names like `library`. Cloudinary variables can be left blank if image
   uploads are not used yet.

3. Build and start:

   ```bash
   docker compose config --quiet
   docker compose up -d --build --wait --wait-timeout 180
   ```

4. Open `http://localhost:8080`. On a VPS, use `http://<server-ip>:8080` and open the
   corresponding port. You can change `FRONTEND_PORT` in `.env`; for example, `80` to
   serve HTTP on port 80. To enable HTTPS on a VPS, place a TLS-terminating reverse
   proxy in front of the frontend. Render handles HTTPS automatically for service
   domains.

Compose only exposes the frontend port. Backend and PostgreSQL stay inside the Docker
network; Nginx uses `http://backend:10000`. Do not use `localhost` as the database or
backend address inside containers.

Compose reads `.env` from the project root, not `backend/.env` or `frontend/.env`.
`.env` files are excluded from the Docker build context and are not committed.

Checking status and viewing logs:

```bash
docker compose ps
docker compose logs --tail=100 backend frontend
docker compose exec frontend nginx -t
```

The database is stored in the named volume `postgres-data`. The following command stops
containers while keeping data:

```bash
docker compose down
```

Do not add `-v` if you want to keep data. The `POSTGRES_*` database initialization
variables only take effect when the volume is empty; editing the password in `.env`
does not change the password of an existing database.

When updating code, re-run `docker compose up -d --build --wait`. Compose waits for
PostgreSQL to be healthy before starting the backend, and then waits for the backend
to be healthy before starting the frontend. After rebuilding the backend, the frontend
is also restarted so Nginx re-resolves the backend address.

## Migrations and standalone image usage

The backend requires `DATABASE_URL` and `JWT_SECRET` at runtime. If `DIRECT_URL` is
not set, the entrypoint uses the same value as `DATABASE_URL`. When using a database
with a connection pooler, set `DIRECT_URL` to the direct connection URL for running
migrations.

The backend image keeps the Prisma CLI to apply migrations at startup, then uses
`exec` to run Node so it receives container stop signals. Migrations are not run
during image build. The Dockerfile uses a dummy URL only to generate the Prisma Client.

Example standalone image builds:

```bash
docker build -t library-backend ./backend
docker build -t library-frontend ./frontend
```

The frontend accepts `PORT` (default `8080`), `BACKEND_SCHEME` (`http` or `https`),
and `BACKEND_HOST` (`hostname[:port]`) at startup. The backend listens on port `10000`
by default. Both Dockerfiles define health checks.

## Verification performed

- Successfully built both Docker images and ran all three services in a healthy state.
- Applied migrations on an empty PostgreSQL database; restarts ran without migration errors.
- Ran auth, library, and admin-email registration role-assignment test suites.
- Tested registration, login, and profile flows through Nginx to the backend/database.
- Verified React Router fallback, JavaScript assets, and JSON 404 API responses.
- Verified the frontend accepts `PORT=10000` and HTTPS proxying with certificate verification.
- Validated Compose config and Nginx config.

These checks ran on local Docker with a dedicated database and have not yet been
deployed to a Render account.

References:

- [Docker on Render](https://render.com/docs/docker)
- [Creating and Connecting to PostgreSQL](https://render.com/docs/postgresql-creating-connecting)
- [Render Free Tier Limits](https://render.com/docs/free)
- [Startup Order in Compose](https://docs.docker.com/compose/how-tos/startup-order/)
