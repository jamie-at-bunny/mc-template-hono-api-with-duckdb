# Hono API with DuckDB for Magic Containers

A minimal Hono API running on Bun with DuckDB for persistent key-value storage, ready to deploy on [Bunny Magic Containers](https://bunny.net/magic-containers/).

## What's included

- `src/index.ts` - Hono HTTP server with a key-value API backed by DuckDB
- `Dockerfile` - Multi-stage build using the official Bun image
- `docker-compose.yml` - Local development setup with a persistent volume
- `bunny.json` - Magic Containers app config with a persistent volume for DuckDB
- `.github/workflows/deploy.yml` - GitHub Actions workflow to build, push to GitHub Container Registry, and deploy to Magic Containers

## Run locally

```bash
docker compose up
```

```bash
# Set a value
curl -X PUT http://localhost:3000/kv/greeting \
  -H 'Content-Type: application/json' \
  -d '{"value": "Hello DuckDB!"}'

# Get a value
curl http://localhost:3000/kv/greeting

# Delete a value
curl -X DELETE http://localhost:3000/kv/greeting
```

## Deploy to Magic Containers

### 1. Fork and push

Fork this repository and push to the `main` branch. The GitHub Actions workflow will automatically build the Docker image and push it to `ghcr.io/<your-username>/mc-template-hono-api-with-duckdb` tagged with both `latest` and the commit SHA.

### 2. Make the package public

Go to your GitHub profile > **Packages** > select the `mc-template-hono-api-with-duckdb` package > **Package settings** > change visibility to **Public**.

### 3. Create an app on Magic Containers

1. Log in to the [bunny.net dashboard](https://dash.bunny.net) and navigate to **Magic Containers**.
2. Click **Create App**.
3. Add the **app** container:
   - **Registry**: GitHub Container Registry (`ghcr.io`)
   - **Image**: `ghcr.io/<your-username>/mc-template-hono-api-with-duckdb:latest`
   - Add an **Endpoint** on port `3000`
   - Add a **Volume** mounted at `/data` for DuckDB persistence
4. Confirm and deploy.

### 4. Test it

Once deployed, you'll get a `*.bunny.run` URL:

```bash
curl -X PUT https://mc-xxx.bunny.run/kv/greeting \
  -H 'Content-Type: application/json' \
  -d '{"value": "Hello from Magic Containers!"}'

curl https://mc-xxx.bunny.run/kv/greeting
```

## Continuous deployment

The workflow automatically deploys to Magic Containers on every push to `main`. Configure the following in your repository settings:

- **Variable** `APP_ID` - your Magic Containers app ID
- **Secret** `BUNNYNET_API_KEY` - your bunny.net API key
