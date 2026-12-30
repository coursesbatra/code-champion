import { exploreMongodb } from "./exploreMongodb";
import type { SetupGuide } from "./types";

const URL = "mongodb://127.0.0.1:27017/crud_db";

/** Same container name and port as the set-up of src/content/crud-mongodb/nodejs.tsx. */
export const mongodbDocker: SetupGuide = {
  id: "mongodb-docker",
  name: "MongoDB Docker",
  icon: "🐳",
  bestFor: "Windows, macOS, Linux · fastest, easy to remove",
  intro:
    "Docker runs MongoDB in a container, a small isolated box, so nothing else is installed on your computer. " +
    "One command starts it, and one connection URL connects your backend.",
  note:
    "crud-mongo is the name of the container. The database inside it is crud_db. This set-up has no username or password, " +
    "so the command only lets your own computer connect. Always turn on a login for a real, online database.",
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
      text: "The first time, Docker also downloads MongoDB. When it's done, it prints a long id. What each part means:",
      actions: [
        "-d runs it in the background, and --name gives the container a name.",
        "-p 127.0.0.1:27017:27017 opens MongoDB's port, but only for your own computer.",
        "-v keeps your data in a volume, even if the container is removed.",
        "mongo:8 is the MongoDB version.",
      ],
      command: "docker run -d --name crud-mongo -p 127.0.0.1:27017:27017 -v crud-mongo-data:/data/db mongo:8",
    },
    {
      title: "Check that MongoDB is ready",
      text: "You should see { ok: 1 }. If not, wait a few seconds and try again.",
      command: 'docker exec crud-mongo mongosh --quiet --eval "db.runCommand({ ping: 1 })"',
    },
    {
      title: "Open a MongoDB prompt",
      text: "The prompt changes to crud_db>. You don't need to create the database: MongoDB does it when you save the first document.",
      command: "docker exec -it crud-mongo mongosh crud_db",
    },
    {
      title: "Test it, then leave the prompt",
      text: "Run these one by one. They save a document in a test collection, show it, delete the test collection, and close the prompt.",
      command: 'db.setup_test.insertOne({ title: "Hello MongoDB" })\ndb.setup_test.find()\ndb.setup_test.drop()\nexit',
      language: "js",
    },
    {
      title: "Save the connection URL",
      text: "Put this line in your backend's .env file. The last part, crud_db, is the database name: change it for each project. Never commit .env to Git.",
      command: `MONGODB_URI=${URL}`,
      language: "ini",
    },
    {
      title: "Start and stop it",
      text: "After a computer restart, open Docker Desktop and start the same container again. Your data is still there.",
      command: "docker start crud-mongo\ndocker stop crud-mongo",
    },
    {
      title: "Optional: remove everything",
      text: "Only if you want to start again from zero. This permanently deletes the container and all its data.",
      command: "docker rm -f crud-mongo\ndocker volume rm crud-mongo-data",
    },
  ],
  explore: exploreMongodb({
    title: "Open mongosh in the container",
    text: "mongosh is already inside the container, so there is nothing to install.",
    command: "docker exec -it crud-mongo mongosh crud_db",
  }),
  connection: [
    ["Host", "127.0.0.1"],
    ["Port", "27017"],
    ["Database", "crud_db"],
    ["Username and password", "none"],
    ["URL", URL],
  ],
  troubleshooting: [
    { problem: "Cannot connect to the Docker daemon", fix: "Docker Desktop isn't running. Open it and wait until the engine is running." },
    { problem: "container name \"/crud-mongo\" is already in use", fix: "You already created it, maybe in a lesson. Run docker start crud-mongo." },
    { problem: "port is already allocated, or ports are not available", fix: "Something else uses port 27017, usually a MongoDB installed on your computer. Run docker rm crud-mongo, then repeat step 3 with -p 127.0.0.1:27018:27017 and write 27018 in MONGODB_URI." },
    { problem: "connect ECONNREFUSED 127.0.0.1:27017", fix: "The container isn't running. Run docker start crud-mongo." },
    { problem: "Your data is in a database named test", fix: "The database name is missing at the end of MONGODB_URI. Add /crud_db." },
  ],
};
