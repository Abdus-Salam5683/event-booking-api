// Creates the tables from schema.sql. Usage: npm run db:setup
import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Add it to your .env file first.");
  process.exit(1);
}

const sql = fs.readFileSync(path.join(process.cwd(), "schema.sql"), "utf-8");
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

try {
  await pool.query(sql);
  console.log("Database schema is ready.");
} catch (error) {
  console.error("Failed to apply schema:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
