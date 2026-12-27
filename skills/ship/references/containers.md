# Containers

## Do you need one?

An image packs the app with everything it needs, so that it runs the same everywhere. You do **not** need it when
the host builds your language from the repository. Use it for system programs (FFmpeg, Chromium), unusual languages,
several services that must start together, or your own server.

## A sound Dockerfile

```dockerfile
FROM node:24-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
USER node
CMD ["node", "dist/server.js"]
```

- A fixed version of the base image, never `latest`. Match the project's language version.
- Lock file first, then install, then the code: unchanged packages come from the cache.
- Two stages, so that build tools stay out. Not as root.
- The list form of `CMD`, so that the app gets the stop signal. On `SIGTERM`: take no new work, finish what runs, exit.
  The host's waiting time (often 10 to 30 seconds) has to be longer than your slowest request.
- `.dockerignore` has `**/.env*`, `.git`, `**/node_modules`, build output and local databases. Without it your secrets end
  up in the image.
- **No secrets in `ARG` or `ENV`:** the image history keeps them. Pass them when it runs, or use a build secret mount.
- Listen on `0.0.0.0` and on `PORT`.
- Built on an ARM laptop for an ordinary server: `--platform linux/amd64`.
- Tag with the commit or a version and deploy that tag. A moving tag may give you yesterday's image.
- **Before it goes out,** import every entry point inside the built image (web, worker, each cron job), for example
  `docker run --rm <image> python -c "import worker"`. A missing package shows here and not in the first job.
- A browser inside (Chromium) crashes on the small shared memory: run with `--init --ipc=host`, or start the browser
  with `--disable-dev-shm-usage`. How many run at once is a setting, sized by the memory one really takes.

## Compose, for your machine or one server

- Services reach each other by service name, not by `localhost`.
- A named volume for the database, or its data goes with the container.
- A published port is open to the whole network, and Docker's rules can pass by a firewall such as ufw. Write
  `127.0.0.1:5432:5432`, and publish no database port on a server. Check from another computer.
- `healthcheck`, plus `depends_on` with `condition: service_healthy`, because "started" is not "ready".
- One server with Compose, restart policy, backups and a proxy is a fine home for a small product.

## Health checks

- **Alive:** is the process stuck? Nothing else. If this asks the database, one database hiccup restarts every copy.
- **Ready:** can this copy take visitors now? It fails only for faults of its own, such as still starting. If it fails
  with a shared database, one hiccup takes every copy out at once.
- Give a slow start its own, longer check. Workers need a check as well, answered by the worker itself.

## Kubernetes?

Worth it with many services on many machines **and** someone whose job it is. For one app, use a managed host or one server with
Compose. If you have it anyway:
- Memory and CPU requests on everything, a memory limit, start, ready and alive checks as above.
- Secrets are only encoded, not encrypted. Do not commit them.
- Something crashes: `kubectl describe pod` for events and exit code, `kubectl logs --previous` for the last words
  of the old one. Events are gone after about an hour.
