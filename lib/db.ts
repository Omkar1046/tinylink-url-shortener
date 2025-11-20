
// // lib/db.ts
// import { Pool } from 'pg';

// if (!process.env.DATABASE_URL) {
//   throw new Error("DATABASE_URL is missing — configure it in Vercel and .env");
// }

// const connectionString = process.env.DATABASE_URL;


// // const connectionString = process.env.DATABASE_URL || 'postgresql://apple@127.0.0.1:5432/tinylink';

// export const pool = new Pool({
//   connectionString,
//   connectionTimeoutMillis: 5000,
// });

// pool.on('error', (err) => {
//   // catches unexpected idle client errors
//   console.error('Unexpected Postgres client error', err);
// });

// /**
//  * Startup connectivity check — non-fatal.
//  * Logs a clear message so you know whether the DB is reachable.
//  */
// (async function startupCheck() {
//   try {
//     const client = await pool.connect();
//     await client.query('SELECT 1');
//     client.release();
//     console.log('Postgres connection OK');
//   } catch (err: any) {
//     console.error('Postgres startup check failed:', err.message || err);
//     // Do NOT throw — let app start, but DB routes will return 500 with clear logs.
//   }
// })();

// export async function query<T extends import('pg').QueryResultRow = any>(text: string, params?: any[]) {
// const result = await pool.query(text, params);
// return result as import('pg').QueryResult<T>;
// }


// lib/db.ts
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is missing. Set it in .env locally and in Vercel Environment Variables."
  );
}

const connectionString = process.env.DATABASE_URL;

export const pool = new Pool({
  connectionString,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (err) => {
  console.error("Unexpected Postgres client error", err);
});

(async function startupCheck() {
  try {
    const client = await pool.connect();
    await client.query("SELECT 1");
    client.release();
    console.log("Postgres connection OK");
  } catch (err: any) {
    console.error("Postgres startup check failed:", err.message || err);
  }
})();
