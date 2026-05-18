# Pelebel

Adaptive, multisensory learning platform for children.

---

## Local development setup

1. Install and start [Docker](https://www.docker.com/products/docker-desktop/).
2. Start the local Postgres container:
   ```bash
   make db-local-up
   ```
3. Apply migrations:
   ```bash
   make db-migrate-dev
   ```
4. Install Node dependencies:
   ```bash
   yarn install
   ```
5. Run the dev server:
   ```bash
   yarn dev
   ```

App is served at <http://localhost:3000>.

---

## Production setup (first time)

### 1. Authenticate with GCP

```bash
make gc-login
gcloud auth application-default login
```

### 2. Bootstrap GCP project

```bash
make gc-setup
```

Creates the Artifact Registry repo, service account, IAM roles, and Terraform state bucket.

### 3. Configure secrets

Copy `.env.private.example` to `.env.private`, fill in all values, then push to Secret Manager:

```bash
make gc-secrets-push
```

### 4. Provision infrastructure

```bash
make gc-tf-init
make gc-tf-apply
```

Creates the Cloud SQL instance, database, and Cloud Run service via Terraform.

### 5. Build and deploy

```bash
make gc-build
make gc-deploy
```

---

## Deploying a new version

```bash
make gc-build && make gc-deploy
```

If the release includes schema changes, apply them against the production database (via `cloud-sql-proxy` with the prod connection string) before building the new image.

---

## Useful commands

| Command | Description |
|---|---|
| `make db-local-up` | Start the local Postgres container (detached) |
| `make db-local-down` | Stop the local Postgres container |
| `make db-migrate-dev` | Create/apply a migration against the local DB |
| `make db-reset` | Drop and recreate the local DB |
| `make gc-db-proxy` | Open a Cloud SQL proxy tunnel to the prod DB |
| `make gc-secrets-pull` | Pull secrets from Secret Manager to `.env.private` |
| `make gc-tf-plan` | Preview infrastructure changes |
