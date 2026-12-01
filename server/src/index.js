import "dotenv/config";
import { createApp } from "./app.js";
import { createDatabase, closeDatabase } from "./database/database.js";

const db = createDatabase();
const app = createApp(db);
const port = Number(process.env.PORT) || 3001;
const server = app.listen(port, () => {
  console.log(`Coy Discover API listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(() => {
    closeDatabase(db);
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
