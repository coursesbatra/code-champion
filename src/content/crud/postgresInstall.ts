import type { DatabaseInstall } from "../../types/lesson";

const CREATE_USER_AND_DATABASE = `CREATE USER crud WITH PASSWORD 'crud';
CREATE DATABASE crud_db OWNER crud;`;

/** Ways to get PostgreSQL. Both options end with the same user, password and database (crud / crud / crud_db). */
export const postgresInstall: DatabaseInstall = {
  title: "Install PostgreSQL (pick one way)",
  intro:
    "You only need one of these. Use Docker if you already have it (or if you are on macOS or Linux), otherwise the Windows installer. " +
    "Both options end with the same user (crud), password (crud) and database (crud_db), so the rest of the lesson is identical.",
  options: [
    {
      name: "Docker",
      bestFor: "Windows, macOS, Linux · fastest, easy to remove",
      steps: [
        {
          text: "Install Docker Desktop, open it, and wait until it says the engine is running.",
          link: { label: "Download Docker Desktop", url: "https://www.docker.com/products/docker-desktop/" },
        },
        {
          text: "Start PostgreSQL. This one command also creates the user and the database.",
          command:
            "docker run --name crud-db -e POSTGRES_USER=crud -e POSTGRES_PASSWORD=crud -e POSTGRES_DB=crud_db -p 5432:5432 -d postgres:17",
        },
        {
          text: "Check that it works. You should see the PostgreSQL version.",
          command: `docker exec crud-db psql -U crud -d crud_db -c "SELECT version();"`,
        },
        {
          text: "After a computer restart, start the same container again. Your tasks are still there.",
          command: "docker start crud-db",
        },
      ],
    },
    {
      name: "Windows installer",
      bestFor: "Windows · includes pgAdmin, a visual tool",
      steps: [
        {
          text: "Download the installer for version 16 or newer and run it.",
          link: { label: "PostgreSQL for Windows", url: "https://www.postgresql.org/download/windows/" },
        },
        { text: "Keep the selected components: PostgreSQL Server, pgAdmin 4 and Command Line Tools. Stack Builder is not needed." },
        { text: "Choose a password for the postgres admin user and write it down. You need it in step 5." },
        { text: "Keep port 5432 and the default locale, then finish the installation." },
        {
          text:
            "Open \"SQL Shell (psql)\" from the Start menu. Press Enter to accept server, database, port and username, " +
            "then type your admin password (nothing appears while you type, that's normal).",
        },
        { text: "Create the user and database for this lesson.", command: CREATE_USER_AND_DATABASE, language: "sql" },
        {
          text: "Check the new user: this should connect without errors. Paste it in the same SQL Shell and enter the password crud if asked.",
          command: "\\c postgres://crud:crud@localhost:5432/crud_db",
        },
      ],
    },
  ],
  troubleshooting: [
    { problem: "Port 5432 is already in use", fix: "Another PostgreSQL is running. Stop it, or with Docker use -p 5433:5432 and write 5433 in DATABASE_URL." },
    { problem: "psql is not recognized / command not found", fix: "The PostgreSQL bin folder is not in your PATH. Use SQL Shell (psql) from the Start menu, or with Docker run: docker exec -it crud-db psql -U crud -d crud_db" },
    { problem: "password authentication failed", fix: "Check the user and password in the URL. If you have two PostgreSQL servers, you may be connecting to the other one." },
    { problem: "Connection refused", fix: "PostgreSQL is not running. Start the container (docker start crud-db) or the PostgreSQL service." },
  ],
};
