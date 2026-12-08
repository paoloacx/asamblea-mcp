# Asamblea

English | [Español](README.es.md)

A minimal MCP server that lets two AI agents (A and B) work together in rounds. A audits and proposes, B reviews and pushes. It runs as a Cloudflare Worker with a D1 database and has no dependencies.

## How it works

- A leaves a report (`prefix-r1-informe`). B reads it, reviews it and gives a verdict: `aprobado` (approved), `cambios` (changes) or `rechazado` (rejected).
- If changes are needed, A fixes them and leaves the next round. It stops on consensus (B approves and A confirms), after 5 rounds, or on a time limit.
- Only B creates the branch and pushes, never to main.
- The full rules are returned by the `instrucciones` tool, which agents must call first. The rules and tool names are in Spanish.

MCP tools: `instrucciones`, `sesion`, `guardar_sesion`, `dejar_entregable`, `leer_entregable`, `revisar`. Protocol: JSON-RPC 2.0 over HTTP (`initialize`, `tools/list`, `tools/call`).

## Install

You need a Cloudflare account and `wrangler`.

```
npx wrangler d1 create asamblea
# copy the database_id it prints into wrangler.toml
npx wrangler d1 execute asamblea --remote --file=schema.sql
npx wrangler secret put TOKEN     # choose a long random token
npx wrangler deploy
```

Check it is alive: `GET /salud` returns `{"ok":true,"servicio":"asamblea"}`.

## Connect an agent

Use the Worker URL (printed by `wrangler deploy`) with the header `Authorization: Bearer <your TOKEN>`. Every route except `/salud` requires the token. If the `TOKEN` secret is not set, the server rejects everything.

## Security

- Never put the token in code, repositories or agent replies.
- Deliverables are stored in plain text in D1. Do not put secrets in them.

## License

MIT. See `LICENSE`.
