import { knex } from "knex";
import dotenv from "dotenv";
import path from "node:path";

dotenv.config({
  path: path.resolve(process.cwd(), "../.env"),
});

export const db = knex({
  client: "pg",
  connection: {
    connectionString: process.env.DB_CONNECTION_URI,
    ssl: false,
  },
});