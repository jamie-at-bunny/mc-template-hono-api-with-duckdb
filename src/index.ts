import { Hono } from "hono";
import duckdb from "duckdb";

const DB_PATH = process.env.DB_PATH || "/data/store.duckdb";

const db = new duckdb.Database(DB_PATH);
const conn = db.connect();

conn.run(
  "CREATE TABLE IF NOT EXISTS kv (key VARCHAR PRIMARY KEY, value VARCHAR)",
);

function query<T>(sql: string, ...params: any[]): Promise<T[]> {
  return new Promise((resolve, reject) => {
    conn.all(sql, ...params, (err: Error | null, rows: T[]) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

function run(sql: string, ...params: any[]): Promise<void> {
  return new Promise((resolve, reject) => {
    conn.run(sql, ...params, (err: Error | null) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

const app = new Hono();

app.get("/", (c) => {
  return c.json({
    endpoints: [
      { method: "GET", path: "/kv/{key}", description: "Get a value by key" },
      { method: "PUT", path: "/kv/{key}", description: "Set a value by key" },
      {
        method: "DELETE",
        path: "/kv/{key}",
        description: "Delete a value by key",
      },
    ],
  });
});

app.get("/kv/:key", async (c) => {
  const key = c.req.param("key");
  const rows = await query<{ key: string; value: string }>(
    "SELECT * FROM kv WHERE key = ?",
    key,
  );

  if (rows.length === 0) {
    return c.json({ error: "Key not found" }, 404);
  }

  return c.json(rows[0]);
});

app.put("/kv/:key", async (c) => {
  const key = c.req.param("key");
  const body = await c.req.json();
  const value =
    typeof body.value === "string" ? body.value : JSON.stringify(body.value);

  await run("INSERT OR REPLACE INTO kv (key, value) VALUES (?, ?)", key, value);

  return c.json({ key, value }, 201);
});

app.delete("/kv/:key", async (c) => {
  const key = c.req.param("key");
  await run("DELETE FROM kv WHERE key = ?", key);
  return c.json({ deleted: key });
});

export default {
  port: 3000,
  fetch: app.fetch,
};
