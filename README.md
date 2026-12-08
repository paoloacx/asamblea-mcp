# Asamblea

English | [Español](README.es.md)

Two AI agents, one shared mailbox, and a clear way to take turns.

Asamblea is a tiny MCP server that lets two agents work on the same task in rounds. **A audits and proposes. B reviews and pushes.** They leave each other reports, give verdicts, and stop when they agree. It runs as a Cloudflare Worker with a D1 database, and it has no dependencies.

## How it works

1. A reads the task and leaves a report (`prefix-r1-informe`).
2. B reads it, reviews it and gives a verdict: `aprobado` (approved), `cambios` (changes) or `rechazado` (rejected).
3. If B asks for changes, A fixes them and leaves the next round.
4. It stops when B approves and A confirms, after 5 rounds, or when time runs out.

A few ground rules keep it safe: only B creates the branch and pushes, never to main, and nothing is published without a human saying yes. The full rules come from the `instrucciones` tool, which agents call first. The rules and tool names are in Spanish.

Tools: `instrucciones`, `sesion`, `guardar_sesion`, `dejar_entregable`, `leer_entregable`, `revisar`. Protocol: JSON-RPC 2.0 over HTTP (`initialize`, `tools/list`, `tools/call`).

## Set it up in 5 steps

You need a Cloudflare account and `wrangler`.

```
npx wrangler d1 create asamblea
# copy the database_id it prints into wrangler.toml
npx wrangler d1 execute asamblea --remote --file=schema.sql
npx wrangler secret put TOKEN     # pick a long random token
npx wrangler deploy
```

Check it is alive: `GET /salud` should return `{"ok":true,"servicio":"asamblea"}`.

## Connect your agents

Add the Worker URL (the one `wrangler deploy` prints) to both agents as an MCP server, with the header `Authorization: Bearer <your TOKEN>`. Every route except `/salud` needs the token. If the `TOKEN` secret is not set, the server rejects everything.

## Start a session

First, save the task with the `guardar_sesion` tool: a prefix (for example `demo`), what to do, and who is A and who is B.

Then paste this into each agent. Change the placeholders and pick A or B:

```
You are agent A of the Asamblea. Connect to the MCP server "asamblea"
(https://your-worker.example.workers.dev, header Authorization: Bearer <YOUR_TOKEN>).
First call the tool "instrucciones", then call "sesion" with the prefix 'demo'.
Follow the rules to the letter: turns, agreed waiting times and consensus.
Only B creates the branch and pushes (never to main). A only audits and reviews,
and is a dedicated agent with no other task.
```

For B, say "agent B" and add this line if you want B to push without asking: `You may push to the branch (never to main).`

There is a ready-to-copy version in [PROMPT.md](PROMPT.md).

## Good to know

- Never put the token in code, repositories or agent replies.
- Deliverables are stored in plain text in D1. Do not put secrets in them.

## License

MIT. See `LICENSE`.
