import { explorePostgresql } from "./explorePostgresql";
import type { SetupGuide } from "./types";

const URL = "postgresql://crud:YOUR_PASSWORD@localhost:5432/crud_db";

/** Same user, database and port as the pgAdmin way in src/content/crud/postgresInstall.ts. */
export const postgresqlPgadmin: SetupGuide = {
  id: "postgresql-pgadmin",
  name: "PostgreSQL pgAdmin",
  icon: "🐘",
  bestFor: "Windows · PostgreSQL installed on your computer, everything created with clicks",
  intro:
    "PostgreSQL is the database. pgAdmin is the app you use to see and manage it, and it comes with the installer. " +
    "At the end you'll have a user named crud, a database named crud_db and a connection URL for your backend.",
  note:
    "You'll use two passwords: one for postgres (the admin) and one for crud (your app's user). Write both down. " +
    "For crud, use only letters and numbers, because symbols like @, / or # break the connection URL.",
  steps: [
    {
      title: "Download PostgreSQL",
      text: "Already installed? Go to step 3. Otherwise open the download page, choose the EDB installer and download version 16 or newer for Windows x86-64.",
      link: { label: "Download PostgreSQL for Windows", url: "https://www.postgresql.org/download/windows/" },
    },
    {
      title: "Run the installer",
      text: "Open the downloaded file and go through the screens:",
      actions: [
        "Installation Directory: keep the default and click Next.",
        "Select Components: keep PostgreSQL Server, pgAdmin 4 and Command Line Tools. Stack Builder is not needed.",
        "Data Directory: keep the default.",
        "Password: choose a password for the postgres admin user and write it down.",
        "Port: keep 5432.",
        "Locale: keep the default, click Next until the installation starts, then Finish.",
      ],
    },
    {
      title: "Open pgAdmin and connect",
      text: "Search for pgAdmin 4 in the Start menu. The first start can take a minute.",
      actions: [
        "In the left panel, open Servers.",
        "Click PostgreSQL followed by your version, e.g. PostgreSQL 17.",
        "Enter the postgres admin password from step 2. You should now see Databases and Login/Group Roles.",
      ],
    },
    {
      title: "Create the user",
      text: "Your app should not log in as the admin, so give it its own user:",
      actions: [
        "Right-click Login/Group Roles > Create > Login/Group Role.",
        "General tab: type crud as the name.",
        "Definition tab: type a password for crud.",
        "Privileges tab: turn on \"Can login?\".",
        "Click Save. crud appears in the list.",
      ],
    },
    {
      title: "Create the database",
      text: "The owner matters: it lets your app create and change tables. The database starts empty, because each project creates its own tables.",
      actions: [
        "Right-click Databases > Create > Database.",
        "Database: type crud_db.",
        "Owner: choose crud.",
        "Click Save. crud_db appears under Databases.",
      ],
    },
    {
      title: "Test the new user",
      text:
        "Search for SQL Shell (psql) in the Start menu and open it. Press Enter to accept the default for Server and Port, " +
        "but type crud_db for Database and crud for Username. Then type crud's password: nothing shows while you type, that's normal. " +
        "The prompt changes to crud_db=>. Run this and you should see crud_db and crud:",
      command: "SELECT current_database(), current_user;",
      language: "sql",
    },
    {
      title: "Save the connection URL",
      text: "Put this line in your backend's .env file and replace YOUR_PASSWORD with crud's password. Never commit .env to Git.",
      command: `DATABASE_URL=${URL}`,
      language: "ini",
    },
    {
      title: "Next time",
      text: "PostgreSQL starts with Windows, so there is nothing to do. If it isn't running, open Services and start the one named postgresql-x64 followed by your version.",
    },
  ],
  explore: explorePostgresql({
    port: "5432",
    openPgadmin: { title: "Open pgAdmin", text: "Click Servers, then your PostgreSQL server, and enter the postgres admin password if it asks." },
    openPsql: {
      title: "Open the SQL Shell",
      text: "Search for SQL Shell (psql) in the Start menu. Press Enter for Server and Port, type crud_db for Database and crud for Username, then crud's password. The prompt changes to crud_db=>.",
    },
  }),
  connection: [
    ["Host", "localhost"],
    ["Port", "5432"],
    ["Database", "crud_db"],
    ["Username", "crud"],
    ["Password", "the one you chose in step 4"],
    ["URL", URL],
  ],
  troubleshooting: [
    { problem: "password authentication failed for user \"crud\"", fix: "In pgAdmin, right-click crud > Properties > Definition, type a new password and Save. Then use the same one in DATABASE_URL." },
    { problem: "role \"crud\" is not permitted to log in", fix: "Right-click crud > Properties > Privileges and turn on \"Can login?\"." },
    { problem: "database \"crud_db\" does not exist", fix: "Repeat step 5, and check that the name is spelled the same in DATABASE_URL." },
    { problem: "permission denied for schema public", fix: "crud doesn't own the database. Right-click crud_db > Properties and set the owner to crud." },
    { problem: "permission denied for table ...", fix: "You created the table in pgAdmin as the admin. In the Query Tool, run ALTER TABLE your_table OWNER TO crud; with your table's name." },
    { problem: "ECONNREFUSED (connection refused)", fix: "PostgreSQL isn't running, or uses another port. Start the postgresql service in Services, and check the port in pgAdmin: right-click the server > Properties > Connection." },
  ],
};
