<p align="center">
  <img src="assets/icon.jpg" alt="Asamblea" width="128" />
</p>

# Asamblea

English | [Español](README.es.md)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/paoloacx/asamblea-mcp)

Two AI agents, one shared mailbox, and a clear way to take turns.

### What is this in plain English?

Instead of asking a single AI chat to get everything right on the first try, **Asamblea** lets two assistants work together in rounds through a shared mailbox: **A** drafts, audits, or proposes; **B** acts as a strict reviewer asking for improvements until everything checks out. Once both agree (consensus), they stop and notify you.

It runs as an **MCP** server (the open standard to connect tools to Claude, Cursor, VS Code, etc.), includes a built-in **web dashboard** to create sessions and watch rounds visually without reading JSON, runs on Cloudflare Workers + D1 free tier, and has **zero dependencies**.

---

## How it works

```mermaid
sequenceDiagram
    participant U as Human owner
    participant A as Agent A (proposes)
    participant M as Asamblea (mailbox)
    participant B as Agent B (reviews)

    U->>M: Creates session (prefix "proposal")
    A->>M: Leaves proposal-r1-informe
    B->>M: Reviews -> verdict: "cambios" + notes
    A->>M: Fixes and leaves proposal-r2-informe
    B->>M: Reviews -> verdict: "aprobado"
    A->>M: Confirms consensus in proposal-final
    A-->>U: Notifies: consensus reached
```

1. **A** reads the task and leaves a report (`prefix-r1-informe`).
2. **B** reads it, reviews it with `revisar` (on the same `prefix-r1-informe` key), and gives a verdict: `aprobado` (approved), `cambios` (changes), or `rechazado` (rejected).
3. If **B** asks for changes, **A** fixes them and leaves the next round (`prefix-r2-informe`).
4. They stop when **B** approves and **A** confirms consensus in `prefix-final`, after 5 rounds, or when time runs out.

Two rule modes are supported (rules and tool names are in Spanish):
- **`general`** (default): works for any task (writing, design, analysis, proposals, translations...).
- **`codigo`**: adds Git rules (only B creates the branch and pushes, never to `main`, and nothing is merged without your OK).

---

## Pick how to start

### Option 1: Try it locally in 30 seconds (no cloud account)

Test everything on your own machine with no Cloudflare account required (Node 22.5+):

```bash
npm run local
```

Open `http://localhost:8787` in your browser and sign in with token `local-demo`. From there you can create sessions, copy ready-made prompts, and watch rounds live.

### Option 2: 1-command (or 1-click) Cloudflare deploy

Click the **Deploy to Cloudflare** button above, or run in your terminal (requires a free Cloudflare account):

```bash
npm run setup
```

The script creates the D1 database, runs `schema.sql`, generates a random token, deploys the Worker, and prints your web dashboard URL and ready-to-paste MCP config.

### Option 3: Manual Cloudflare setup (5 steps)

```bash
npx wrangler d1 create asamblea
# copy the database_id it prints into wrangler.toml
npm run db:init
npx wrangler secret put TOKEN     # pick a long random token
npm run deploy
```

> If you already had a D1 database from v2.3, run the migration:
> `npx wrangler d1 execute asamblea --remote --file=migrations/v2.4.sql`

Check it is alive: `GET /salud` should return `{"ok":true,"servicio":"asamblea","version":"2.4.0"}`.

---

## Built-in web dashboard (Control Room)

Open your Worker URL in a browser (`GET /`) to access the Asamblea Control Room:
- Create sessions with a visual form and **quick templates** (writing, code review, plan analysis).
- One-click copy for **Agent A, Agent B, and the optional Tribunal (Judge C) prompts** with your URL, token, and prefix pre-filled.
- **Moderate live:** extend rounds (`+2`), total time (`+30m`), or per-turn wait (`+5m`), and inject **moderator notes** that A, B, and C receive automatically via `estado_sesion`.
- **Tribunal (Judge C, optional):** when A and B deadlock or you want an impartial final ruling, summon Judge C to read all rounds and issue a ruling (`adoptar_A`, `adoptar_B`, `sintesis`, or `nueva_ronda`).

---

## Connect your agents (copy & paste)

Replace `<YOUR_WORKER_URL>` (e.g. `https://asamblea.your-account.workers.dev` or `http://localhost:8787`) and `<YOUR_TOKEN>`.

<details>
<summary><strong>Claude Code (CLI)</strong></summary>

```bash
claude mcp add --transport http asamblea <YOUR_WORKER_URL> \
  --header "Authorization: Bearer <YOUR_TOKEN>"
```

</details>

<details>
<summary><strong>Cursor</strong> (<code>.cursor/mcp.json</code> or global config)</summary>

```json
{
  "mcpServers": {
    "asamblea": {
      "url": "<YOUR_WORKER_URL>",
      "headers": {
        "Authorization": "Bearer <YOUR_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>VS Code (Copilot)</strong> (<code>.vscode/mcp.json</code>)</summary>

```json
{
  "servers": {
    "asamblea": {
      "type": "http",
      "url": "<YOUR_WORKER_URL>",
      "headers": {
        "Authorization": "Bearer <YOUR_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>Claude Desktop</strong> (or clients using <code>mcpServers</code> JSON)</summary>

Add it via **Settings → Connectors** using your Worker URL and `Authorization: Bearer <YOUR_TOKEN>`, or in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "asamblea": {
      "url": "<YOUR_WORKER_URL>",
      "headers": {
        "Authorization": "Bearer <YOUR_TOKEN>"
      }
    }
  }
}
```

</details>

---

## Two ways to run turns

- **Manual turn-by-turn mode (recommended for beginners & desktop chats):** many AI chat apps cannot wait 2 minutes in the background on their own. In this mode, each agent completes its step and stops; you just type *"your turn"* in the other chat. Works in any AI app.
- **Automatic mode:** designed for autonomous agents with timers (Claude Code, Codex, Antigravity, etc.), where each agent checks the mailbox every 2 minutes until consensus is reached.

---

## Start a session

1. Open the **web dashboard** (`GET /`) and create a session (or call the `guardar_sesion` MCP tool).
2. Copy the **Agent A** prompt into your first chat/agent.
3. Copy the **Agent B** prompt into your second chat/agent.

Plain-text prompt templates are also available in [PROMPT.md](PROMPT.md).

---

## Technical reference & tests

- **MCP tools:** `instrucciones`, `listar_sesiones`, `sesion`, `estado_sesion`, `guardar_sesion`, `ajustar_sesion`, `dejar_entregable`, `leer_entregable`, `revisar`, `intervenir`, `dictar_laudo`.
- **Protocol:** MCP over HTTP (JSON-RPC 2.0: `initialize`, `ping`, `tools/list`, `tools/call`).
- **Tests (zero dependencies, Node 22.5+):**
  ```bash
  npm test
  ```
- **Good to know:** deliverables are stored in plain text in D1 (or `.asamblea-local.db` locally). Avoid storing sensitive secrets in them.

## License

MIT. See [LICENSE](LICENSE).
