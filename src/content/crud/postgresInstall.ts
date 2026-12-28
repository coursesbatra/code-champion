import schemaSrc from "../../demos/crud/nodejs/backend/src/db/schema.sql?raw";
import type { DatabaseInstall } from "../../types/lesson";

/** The same SQL that npm run db:init runs in the Walkthrough. */
const CREATE_TABLE = schemaSrc.trim();

/** backend/.env line for each way. Docker uses 5433 so it never clashes with a PostgreSQL installed on 5432. */
export const DOCKER_DATABASE_URL = "postgresql://crud:YOUR_PASSWORD@localhost:5433/crud_db";
export const PGADMIN_DATABASE_URL = "postgresql://crud:YOUR_PASSWORD@localhost:5432/crud_db";

/** Ways to get PostgreSQL. Both use the user crud and the database crud_db; only the port differs. */
export const postgresInstall: DatabaseInstall = {
  title: "Get PostgreSQL ready (pick one way)",
  intro:
    "You only need one of these: Docker, or PostgreSQL installed on Windows with pgAdmin. Each one goes from zero to a ready tasks table. " +
    "Both use the user crud and the database crud_db. Only the port is different: 5433 for Docker, 5432 for pgAdmin. " +
    "Replace YOUR_PASSWORD with your own password everywhere. Use only letters and numbers, because symbols like @, / or # break the connection URL.",
  options: [
    {
      name: "Docker",
      bestFor: "Windows, macOS, Linux · fastest, easy to remove",
      steps: [
        {
          title: "Open Docker Desktop",
          text: "Install it if you don't have it, open it, and wait until it says the engine is running.",
          link: { label: "Download Docker Desktop", url: "https://www.docker.com/products/docker-desktop/" },
        },
        {
          title: "Clear the old set-up (skip this the first time)",
          text:
            "Only if you want to start again from zero. This permanently deletes the container and all its tasks. " +
            "\"No such container\" or \"no such volume\" just means there is nothing to clear.",
          command: "docker rm -f taskmanager-postgres\ndocker volume rm taskmanager-postgres-data",
        },
        {
          title: "Create the database",
          text: "Pick A or B.",
          choices: [
            {
              label: "A. I don't have a username and password yet",
              text:
                "This one command starts PostgreSQL and creates the user, the password and the database. " +
                "5433:5432 means port 5433 on your computer leads to port 5432 inside the container. " +
                "The taskmanager-postgres-data volume keeps your tasks even if the container is removed.",
              command:
                "docker run -d --name taskmanager-postgres -e POSTGRES_USER=crud -e POSTGRES_PASSWORD=YOUR_PASSWORD -e POSTGRES_DB=crud_db -p 5433:5432 -v taskmanager-postgres-data:/var/lib/postgresql/data postgres:17",
            },
            {
              label: "B. I already have PostgreSQL in Docker, with a username and password",
              text:
                "Skip step 2 and only create the database. Replace my-postgres with your container name (docker ps shows it) and my_user with your username. " +
                "In all the next steps, use your own container name, username, password and port.",
              command: "docker exec my-postgres createdb -U my_user crud_db",
            },
          ],
        },
        {
          title: "Check that PostgreSQL is ready",
          text: "You should see \"accepting connections\". If not, wait a few seconds and try again.",
          command: "docker exec taskmanager-postgres pg_isready -U crud -d crud_db",
        },
        {
          title: "Open a SQL prompt in the container",
          text: "The prompt changes to crud_db=#. Now you can type SQL.",
          command: "docker exec -it taskmanager-postgres psql -U crud -d crud_db",
        },
        {
          title: "Create the tasks table",
          text: "Paste this and press Enter. You should see CREATE TABLE.",
          command: CREATE_TABLE,
          language: "sql",
        },
        {
          title: "Check the table, then leave the prompt",
          text: "\\dt lists the tables: you should see tasks. \\q closes the prompt.",
          command: "\\dt\n\\q",
          language: "sql",
        },
        {
          title: "Save the connection URL",
          text: "Keep this line. You'll put it in backend/.env in the Walkthrough.",
          command: `DATABASE_URL=${DOCKER_DATABASE_URL}`,
          language: "ini",
        },
        {
          title: "Next time",
          text: "After a computer restart, start the same container again. Your tasks are still there.",
          command: "docker start taskmanager-postgres",
        },
        {
          title: "Optional: see your data in pgAdmin",
          text:
            "Right-click Servers > Register > Server and name it Docker taskmanager-postgres. In the Connection tab, enter " +
            "host localhost, port 5433, maintenance database crud_db, username crud and your password.",
        },
      ],
    },
    {
      name: "Windows PostgreSQL (pgAdmin)",
      bestFor: "PostgreSQL installed on your computer · create everything with clicks",
      steps: [
        {
          title: "Install PostgreSQL",
          text:
            "Already installed? Go to the next step. Otherwise, run the installer for version 16 or newer. Keep PostgreSQL Server, pgAdmin 4 and Command Line Tools selected, " +
            "choose a password for the postgres admin user (write it down) and keep port 5432. Stack Builder is not needed.",
          link: { label: "Download PostgreSQL for Windows", url: "https://www.postgresql.org/download/windows/" },
        },
        { title: "Open pgAdmin", text: "Click Servers > PostgreSQL and enter your postgres admin password." },
        {
          title: "Clear the old set-up (skip this the first time)",
          text:
            "Only if you want to start again from zero. This permanently deletes the database and all its tasks. Stop your backend first. " +
            "Open Databases, right-click crud_db and delete it. Then open Login/Group Roles, right-click crud and delete it. " +
            "Using your own username? Delete only the database, never your user.",
        },
        {
          title: "Create the user",
          text:
            "Already have a username and password? Skip this step and use yours. Right-click Login/Group Roles > Create > Login/Group Role. " +
            "General tab: name crud. Definition tab: your password. Privileges tab: turn on \"Can login?\". Then Save.",
        },
        {
          title: "Create the database",
          text:
            "Right-click Databases > Create > Database. Name: crud_db. Owner: crud (or your own username). Then Save. " +
            "The owner matters: it lets your app create and change tables.",
        },
        {
          title: "Create the tasks table",
          text:
            "Click crud_db, then open Tools > Query Tool. Paste this and press F5. You're logged in as the admin, so the last line gives the table to your app's user. " +
            "Using your own username? Write it instead of crud.",
          command: `${CREATE_TABLE}\n\nALTER TABLE tasks OWNER TO crud;`,
          language: "sql",
        },
        {
          title: "Check the table",
          text: "Right-click crud_db > Refresh, then open Schemas > public > Tables. You should see tasks.",
        },
        {
          title: "Save the connection URL",
          text: "Keep this line. You'll put it in backend/.env in the Walkthrough. If you use your own username, replace crud before the colon.",
          command: `DATABASE_URL=${PGADMIN_DATABASE_URL}`,
          language: "ini",
        },
        {
          title: "Next time",
          text: "PostgreSQL starts with Windows, so there is nothing to do. If it isn't running, open Services and start the one named postgresql-x64 followed by your version.",
        },
      ],
    },
  ],
  troubleshooting: [
    { problem: "relation \"tasks\" does not exist", fix: "The table isn't in this database yet. Repeat the step \"Create the tasks table\", or run npm run db:init in the backend folder." },
    { problem: "permission denied for table tasks", fix: "The table belongs to the admin user. In the pgAdmin Query Tool on crud_db, run: ALTER TABLE tasks OWNER TO crud;" },
    { problem: "permission denied for schema public", fix: "With Docker: you're probably connected to the PostgreSQL installed on your computer, so check that DATABASE_URL uses port 5433. With pgAdmin: right-click crud_db > Properties and set the owner to your user." },
    { problem: "password authentication failed", fix: "Check the username, password and port in DATABASE_URL. With Docker, POSTGRES_PASSWORD only applies when the volume is first created, so changing it later has no effect. If your password has symbols, encode them (@ becomes %40, # becomes %23)." },
    { problem: "ECONNREFUSED (connection refused)", fix: "PostgreSQL isn't running. Run docker start taskmanager-postgres, or start the postgresql service on your computer." },
    { problem: "port is already allocated", fix: "Something else uses port 5433. Run docker rm taskmanager-postgres, then repeat the docker run command with -p 5434:5432 and write 5434 in DATABASE_URL." },
    { problem: "container name \"/taskmanager-postgres\" is already in use", fix: "You already created it. Run docker start taskmanager-postgres." },
  ],
};
