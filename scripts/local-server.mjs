import http from "node:http";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../worker.js";

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || "127.0.0.1";
const TOKEN = process.env.TOKEN || "local-demo";
const DB_PATH = process.env.DB_PATH || ".asamblea-local.db";

const schemaSql = readFileSync(new URL("../schema.sql", import.meta.url), "utf8");
const db = new DatabaseSync(DB_PATH);
db.exec(schemaSql);

const d1Adapter = {
  prepare(sql) {
    let params = [];
    return {
      bind(...args) {
        params = args;
        return this;
      },
      async first() {
        const row = db.prepare(sql).get(...params);
        return row ?? null;
      },
      async all() {
        const results = db.prepare(sql).all(...params);
        return { results };
      },
      async run() {
        const info = db.prepare(sql).run(...params);
        return { meta: { changes: info.changes } };
      },
    };
  },
};

const env = { TOKEN, DB: d1Adapter };

const server = http.createServer(async (req, res) => {
  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const url = `http://${req.headers.host || `${HOST}:${PORT}`}${req.url || "/"}`;
    const webReq = new Request(url, {
      method: req.method,
      headers: req.headers,
      body: req.method === "GET" || req.method === "HEAD" ? undefined : body,
    });
    const webRes = await worker.fetch(webReq, env);
    res.writeHead(webRes.status, Object.fromEntries(webRes.headers.entries()));
    const buf = Buffer.from(await webRes.arrayBuffer());
    res.end(buf);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
  }
});

server.listen(PORT, HOST, () => {
  const baseUrl = `http://localhost:${PORT}`;
  console.log("");
  console.log("  Asamblea corriendo en modo local (sin cuenta de Cloudflare)");
  console.log("  -----------------------------------------------------------");
  console.log(`  Panel web:    ${baseUrl}`);
  console.log(`  Endpoint MCP: ${baseUrl}`);
  console.log(`  Token:        ${TOKEN}`);
  console.log(`  Base SQLite:  ${DB_PATH}`);
  console.log("");
  console.log("  Abre el panel web en tu navegador para crear sesiones y copiar los prompts.");
  console.log("  Pulsa Ctrl+C para detener el servidor.");
  console.log("");
});
