# Deploying Decodify to your VPS (Docker)

The game is a static site (built by Vite) served by nginx inside a container.
I built and ran this image locally and verified it serves the game at HTTP 200
with the "Decodify" title intact — so these steps are tested, not theoretical.

> **Why you run these, not me:** I don't have access to your server and I can't
> enter SSH passwords or credentials. Everything below is copy-paste ready.

---

## Files that make this work (in the project root)

| File | Purpose |
| :--- | :--- |
| `Dockerfile` | 2-stage build: `node:22-alpine` builds `dist/`, `nginx:1.27-alpine` serves it |
| `nginx.conf` | gzip, long-cache for `/assets/`, SPA fallback, optional AI proxy block |
| `docker-compose.yml` | one-command run, maps host `8080` → container `80`, auto-restart |
| `.dockerignore` | keeps `node_modules`, `.env.local`, `.git` etc. out of the image |

Final image size: **~75 MB**.

---

## Option 1 — build on the VPS (simplest)

On a VPS with Docker + the Docker Compose plugin installed:

```bash
# 1. get the code onto the server (pick one)
git clone <your-repo-url> decodify && cd decodify
#   …or copy the folder up with scp/rsync (exclude node_modules):
#   rsync -av --exclude node_modules --exclude dist ./Decodify_Starter/ user@vps:~/decodify/

# 2. build and start
docker compose up -d --build

# 3. verify
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/   # expect 200
```

Browse to `http://<your-vps-ip>:8080`. Open firewall port 8080 if needed
(`ufw allow 8080`).

To update after a code change: `docker compose up -d --build` again.
To stop: `docker compose down`.

---

## Option 2 — build locally, ship the image (no Node on the VPS)

```bash
# on your machine
docker build -t decodify:latest .
docker save decodify:latest | gzip > decodify.tar.gz
scp decodify.tar.gz user@vps:~

# on the VPS
docker load < decodify.tar.gz
docker run -d --name decodify --restart unless-stopped -p 8080:80 decodify:latest
```

---

## Put it on a domain with HTTPS (recommended)

Keep Decodify on `8080` and front it with a TLS reverse proxy. Easiest is Caddy
(automatic Let's Encrypt). On the VPS, a one-line `Caddyfile`:

```
decodify.yourdomain.com {
    reverse_proxy localhost:8080
}
```

Then `caddy run` (or run Caddy as its own container/service). Point an `A`
record for `decodify.yourdomain.com` at the VPS IP first. Traefik or an nginx
reverse proxy work equally well.

---

## Turning on AI in production (later, optional)

The game ships **fallback-ready**: with no key it plays normally and NPCs use
their authored lines. To make NPC dialogue live in production without exposing a
key in the JS bundle:

1. In `nginx.conf`, uncomment the `location /llm/ { … }` block.
2. Set `proxy_pass` to your OpenAI-compatible endpoint and put the key in the
   `Authorization` header there (server-side only).
3. Rebuild: `docker compose up -d --build`.

The browser calls `/llm/v1/chat/completions`; nginx adds the key and forwards
it. Nothing secret reaches the client. If the endpoint is down, `askLines()`
times out and the authored lines remain — the game never stalls.

---

## Health check

The container has a built-in `HEALTHCHECK`; `docker ps` shows `healthy` once it's
serving. Logs: `docker compose logs -f decodify`.
