---
name: docker-snapshots
description: Creates a dated snapshot of a Docker project (container images, database dumps, volumes and compose file) with a restore guide, so the user can go back to this exact state later. Use when the user wants to snapshot, back up, save or restore Docker containers, images or volumes.
---

# Generate Docker Snapshots

Save the state of a Docker project before a risky change, and make it easy to go back.

**Important:** `docker commit` saves a container's files but **not its volumes**. Database data is almost always in a
volume, so a snapshot without volumes or a database dump loses the data.

## 1. Look (changes nothing)

```
docker compose ps
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
docker inspect --format "{{json .Mounts}}" <container>
docker system df
```

Show the user a table: container, image, volumes, and what you plan to save. Ask:

1. Which containers? (default: all containers of this project)
2. May the containers stop for a moment? Copying the volume of a running database can give a broken copy.
3. Where to save it? (default: `docker-snapshots/<date-time>/`)

Check that there is enough free disk space.

## 2. Save

Create the folder, for example `docker-snapshots/2026-01-31_1430/`, and add `docker-snapshots/` to `.gitignore` and
`.dockerignore`.

**Images**

```
docker commit <container> snapshot/<name>:<date-time>
docker save -o <folder>/<name>.tar snapshot/<name>:<date-time>
```

An image that was not changed inside the container does not need `commit`: write down its name and digest instead.

**Databases** (best choice: works while the database is running)

Write the dump inside the container and copy it out. This also avoids PowerShell damaging binary output with `>`.

```
docker exec <container> pg_dump -U <user> -d <database> -Fc -f /tmp/db.dump
docker cp <container>:/tmp/db.dump <folder>/db.dump
docker exec <container> rm /tmp/db.dump
```

For MongoDB use `mongodump --archive=/tmp/db.archive` in the same way.

**Other volumes** (stop the containers that use them first, and start them again afterwards)

```
docker run --rm -v <volume>:/data:ro -v "<full path of folder>:/backup" alpine tar czf /backup/<volume>.tar.gz -C /data .
```

**Settings:** copy `compose.yaml` and the `Dockerfile`s. Write the **names** of the environment variables in the guide,
not their values.

## 3. Write `RESTORE.md` in the snapshot folder

Include the date, the list of files with sizes, the image names, and the exact restore commands for this project:

- images: `docker load -i <name>.tar`
- PostgreSQL: `docker cp` the dump into the container, then `pg_restore -U <user> -d <database> --clean --if-exists`
- volumes: extract the archive into a **new** volume, then use that volume in the compose file

## 4. Verify

- Every file exists and is not empty. `tar tzf` can list each `.tar.gz`, and `pg_restore --list` can read the dump.
- Restore into a **new** volume or a test database and check that the data is there. Remove only what you made for the test.
- Every container you stopped is running again.

## Safety rules

- Never run `docker system prune`, `docker volume rm` or `docker compose down -v`.
- A restore replaces data. Before restoring, show what will be replaced and ask for a clear yes.
- Snapshots can contain passwords and personal data. Never push these images to a registry or commit them to git.
- Old snapshots: list them with their sizes and ask before deleting any.
