import { neon } from "@neondatabase/serverless"
import { drizzle } from "drizzle-orm/neon-http"
import * as schema from "@/server/schema"

const url = process.env.POSTGRES_URL
if (!url) {
  throw new Error("POSTGRES_URL is not set. Add it to .env.local (and to your hosting environment).")
}

const sql = neon(url)

// Query logging prints every query and its values, so keep it to local development.
export const db = drizzle(sql, {
  schema,
  logger: process.env.NODE_ENV === "development",
})