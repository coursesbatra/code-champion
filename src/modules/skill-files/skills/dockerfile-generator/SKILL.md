---
name: dockerfile-generator
description: Creates a small and secure Dockerfile, .dockerignore and Docker Compose file for an existing Node.js, React, Java or Python project, then builds and runs it to check that it works. Use when the user wants to dockerize an app or improve an existing Dockerfile.
---

# Dockerfile Generator

Put an existing app in a container that is small, safe and quick to build.

## 1. Learn the app

Find: the language and its version, the package manager and lock file, the build and start commands, the port, the
environment variables, and the database. If Docker files already exist, improve them and explain each change.
Ask only about what the code cannot tell you.

## 2. Dockerfile rules

- **Several stages:** build in one stage, copy only the result to the last stage.
- Use an exact base version that is still supported and matches the project. Never `latest`.
- Copy the lock file and install packages **before** copying the source, so Docker can reuse that layer.
- Install exactly what the lock file says: `npm ci`, `uv sync --frozen`.
- Run as a normal user, not root.
- Use the list form, `CMD ["node", "server.js"]`, so the app receives the stop signal.
- Never put secrets in `ENV`, `ARG` or a copied `.env` file. They stay inside the image.

| Project | Last stage |
|---------|------------|
| React / Vite | A small web server image with the `dist` files. Unknown paths return `index.html`. |
| Node.js API | A slim Node image with production packages only |
| Spring Boot | A JRE image (not a JDK) with the jar |
| FastAPI | A slim Python image with the virtual environment |

Vite puts `VITE_` variables into the files during the **build**. Setting them when the container starts does nothing.

## 3. `.dockerignore`

At least: `node_modules`, `dist`, `target`, `.venv`, `.git`, `.env*`, logs and test results.

## 4. `compose.yaml` (if there is more than one service)

- The database has a named volume and a `healthcheck`. The API waits with `depends_on` and `condition: service_healthy`.
- Services use their service name as the host (`db:5432`), not `localhost`.
- Values come from `.env`, with a `.env.example` that has no real secrets.
- Do not open the database port unless the user needs it.

## 5. Verify

1. `docker build` finishes. Report the image size.
2. Start it, open the app or call an endpoint, and read the logs.
3. `docker run --rm <image> id` shows a user that is not root.
4. Restart the services: the database data is still there.
5. Stop only the containers you started. Do not delete volumes.

If Docker is not running, say that the files are **not tested**.
Finish with the commands to build, start, stop and read the logs.
