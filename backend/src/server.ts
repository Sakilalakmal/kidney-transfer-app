import { createApp } from "./app";
import { ensureDatabaseReady } from "./config/db";
import { env } from "./config/env";

const startServer = async () => {
  await ensureDatabaseReady();

  const app = createApp();

  app.listen(env.PORT, () => {
    console.log(`Backend listening on http://localhost:${env.PORT}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start backend.", error);
  process.exit(1);
});
