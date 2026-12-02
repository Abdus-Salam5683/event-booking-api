import app from "./app";
import config from "./config";
import { pool } from "./config/db";

// On Vercel the platform calls the exported app directly, so we only listen locally
if (!process.env.VERCEL) {
  const server = app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });

  const shutdown = () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

export default app;


// src/utils/server.ts