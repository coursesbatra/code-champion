import { explorePostgresql } from "./explorePostgresql";
import type { SetupGuide } from "./types";

const URL = "postgresql://crud:YOUR_PASSWORD@localhost:5433/crud_db";

/** Same container, user, database and port as the Docker way in src/content/crud/postgresInstall.ts. */
export const postgresqlDocker: SetupGuide = {
  id: "postgresql-docker",
  name: "PostgreSQL Docker",
  icon: "🐳",
  bestFor: "Windows, macOS, Linux · fastest, easy to remove",
  intro:
    "Docker runs PostgreSQL in a container, a small isolated box, so nothing else is installed on your computer. " +
    "One command creates the user crud, its password and the database crud_db.",
  note:
    "taskmanager-postgres is the name of the container. The database inside it is crud_db. " +
    "Replace YOUR_PASSWORD with your own password everywhere, using only letters and numbers.",
  steps: [
    {
      title: "Install Docker Desktop",
      text: "Download it, run the installer with the default options, and restart your computer if it asks. On Windows, keep the WSL 2 option selected.",
      link: { label: "Download Docker Desktop", url: "https://www.docker.com/products/docker-desktop/" },
    },
    {
      title: "Check that Docker is running",
      text: "Open Docker Desktop and wait until it says the engine is running. Then open a terminal and run this. You should see a Client and a Server section.",
      command: "docker version",
    },
    {
      title: "Create the container",
      text: "The first time, Docker also downloads PostgreSQL. When it's done, it prints a long id. What each part means:",
      actions: [
        "-d runs it in the background, and --name gives the container a name.",
        "POSTGRES_USER, POSTGRES_PASSWORD and POSTGRES_DB create your user, password and database.",
        "-p 5433:5432 connects port 5433 on your computer to port 5432 in the container, so it doesn't clash with an installed PostgreSQL.",
        "-v keeps your data in a volume, even if the container is removed.",
      ],
      command:
        "docker run -d --name taskmanager-postgres -e POSTGRES_USER=crud -e POSTGRES_PASSWORD=YOUR_PASSWORD -e POSTGRES_DB=crud_db -p 5433:5432 -v taskmanager-postgres-data:/var/lib/postgresql/data postgres:17",
    },
    {
      title: "Check that PostgreSQL is ready",
      text: "You should see \"accepting connections\". If not, wait a few seconds and try again.",
      command: "docker exec taskmanager-postgres pg_isready -U crud -d crud_db",
    },
    {
      title: "Open a SQL prompt",
      text: "The prompt changes to crud_db=#. Now you can type SQL.",
      command: "docker exec -it taskmanager-postgres psql -U crud -d crud_db",
    },
    {
      title: "Test it, then leave the prompt",
      text: "The first line shows crud_db and crud. \\dt lists the tables: there are none yet, because each project creates its own. \\q closes the prompt.",
      command: "SELECT current_database(), current_user;\n\\dt\n\\q",
      language: "sql",
    },
    {
      title: "Save the connection URL",
      text: "Put this line in your backend's .env file with your own password. The port is 5433. Never commit .env to Git.",
      command: `DATABASE_URL=${URL}`,
      language: "ini",
    },
    {
      title: "Start and stop it",
      text: "After a computer restart, open Docker Desktop and start the same container again. Your data is still there.",
      command: "docker start taskmanager-postgres\ndocker stop taskmanager-postgres",
    },
    {
      title: "Optional: remove everything",
      text: "Only if you want to start again from zero. This permanently deletes the container and all its data.",
      command: "docker rm -f taskmanager-postgres\ndocker volume rm taskmanager-postgres-data",
    },
  ],
  explore: explorePostgresql({
    port: "5433",
    openPgadmin: {
      title: "Connect pgAdmin to the container",
      text: "You need pgAdmin installed on your computer. You only do this once:",
      link: { label: "Download pgAdmin", url: "https://www.pgadmin.org/download/" },
      actions: [
        "Right-click Servers > Register > Server.",
        "General tab: name it Docker taskmanager-postgres.",
        "Connection tab: host localhost, port 5433, maintenance database crud_db, username crud and your password.",
        "Click Save. The new server appears in the left panel.",
      ],
    },
    openPsql: {
      title: "Open psql in the container",
      text: "psql is already inside the container, so there is nothing to install. The prompt changes to crud_db=#.",
      command: "docker exec -it taskmanager-postgres psql -U crud -d crud_db",
    },
  }),
  connection: [
    ["Host", "localhost"],
    ["Port", "5433"],
    ["Database", "crud_db"],
    ["Username", "crud"],
    ["Password", "the one you chose in step 3"],
    ["URL", URL],
  ],
  troubleshooting: [
    { problem: "Cannot connect to the Docker daemon", fix: "Docker Desktop isn't running. Open it and wait until the engine is running." },
    { problem: "container name \"/taskmanager-postgres\" is already in use", fix: "You already created it. Run docker start taskmanager-postgres." },
    { problem: "port is already allocated", fix: "Something else uses port 5433. Run docker rm taskmanager-postgres, then repeat step 3 with -p 5434:5432 and write 5434 in DATABASE_URL." },
    { problem: "password authentication failed", fix: "Check that DATABASE_URL uses port 5433. The password is only set when the volume is first created, so changing POSTGRES_PASSWORD later has no effect: use the first one." },
    { problem: "ECONNREFUSED (connection refused)", fix: "The container isn't running. Run docker start taskmanager-postgres." },
  ],
};
