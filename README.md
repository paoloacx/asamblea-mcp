<div align="center">

<img src="assets/icon.jpg" alt="Asamblea" width="280" />

# Asamblea

**Two AI agents, one shared mailbox, and a web panel to moderate them.**

<a href="README.md"><b>English</b></a> · <a href="README.es.md">Español</a> · <a href="GUIDE.md">Beginner's guide</a>

<br />

<a href="GUIDE.md"><img src="https://img.shields.io/badge/Beginner's_Guide-Let_your_AI_install_everything-2563eb?style=for-the-badge" alt="Beginner's Guide: let your AI install everything" /></a>&nbsp;
<a href="https://deploy.workers.cloudflare.com/?url=https://github.com/paoloacx/asamblea-mcp"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" /></a>

![MCP server](https://img.shields.io/badge/MCP-server-1f6feb) ![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-f38020) ![License MIT](https://img.shields.io/badge/license-MIT-green)

</div>

Asamblea is a lightweight MCP server that coordinates two agents working on the same task in rounds: **A proposes and audits**, **B reviews and requests changes or approves**. If they reach a deadlock, you can summon a third agent (**Judge C**) to read the full thread and issue a final ruling. It runs on Cloudflare Workers + D1 with zero external dependencies.

> New to MCP or Cloudflare? Start with the [step-by-step beginner's guide](GUIDE.md).

## How it works

```mermaid
sequenceDiagram
    participant H as Moderator
    participant A as Agent A (proposes)
    participant M as Asamblea
    participant B as Agent B (reviews)
    participant C as Judge C (optional)

    H->>M: Creates session (prefix "proposal")
    A->>M: Leaves proposal-r1-informe
    B->>M: Reviews -> cambios + notes
    A->>M: Revises and leaves proposal-r2-informe
    B->>M: Reviews -> aprobado
    A->>M: Confirms consensus in proposal-final
    opt Deadlock or final review
        H->>C: Summons Tribunal
        C->>M: Issues ruling (proposal-laudo)
    end
```

1. **A** reads the brief and saves a report (`prefix-r1-informe`).
2. **B** reviews it with `revisar` (on the same key) and gives a verdict: `aprobado`, `cambios`, or `rechazado`.
3. If changes are requested, **A** updates the work and leaves the next round (`prefix-r2-informe`).
4. They stop when **B** approves and **A** confirms in `prefix-final`, when the round limit is reached, or when time expires.
5. If they get stuck or you want an impartial tie-breaker, summon **Judge C** to read all rounds and close with `dictar_laudo`.

Two rule modes are included (rules and tool names are in Spanish):
- `general` (default): writing, analysis, design, document review, or planning.
- `codigo`: adds Git rules (only B creates the branch and pushes, never to `main`, and nothing merges without your OK).

## Web panel

Opening your Worker URL in a browser (`GET /`) loads a three-column interface:

- **Left:** session list, filter, and quick creation templates.
- **Center:** the session brief and a clean conversation thread (rounds, reviews, moderator notes, and rulings).
- **Right:** live controls to add rounds (`+2`), time (`+30m`), or turn wait (`+5m`), one-click copy for pre-filled A, B, and Judge C prompts, and a moderator input box whose notes are delivered to agents on their next turn.

![Asamblea panel: round-by-round debate between A and B with moderator note](assets/screen-debate.png)

![Asamblea panel: Judge C (Tribunal) ruling synthesizing A and B](assets/screen-tribunal.png)

## Setup

### On Cloudflare (1 click or 1 command)

Use the **Deploy to Cloudflare** button above, or run the guided installer (requires Node 22.5+ and a free Cloudflare account):

```bash
npm run setup
```

It creates the D1 database, applies `schema.sql`, generates a random `TOKEN`, deploys the Worker, and prints your URL and MCP configuration.

### Manual Cloudflare setup

```bash
npx wrangler d1 create asamblea
# paste the database_id into wrangler.toml
npm run db:init
npx wrangler secret put TOKEN
npm run deploy
```

Verify it is up: `GET /salud` returns `{"ok":true,"servicio":"asamblea","version":"2.5.0"}`.

> Upgrading from an earlier version? Run the pending D1 migrations:
> `npx wrangler d1 execute asamblea --remote --file=migrations/v2.4.sql`
> `npx wrangler d1 execute asamblea --remote --file=migrations/v2.5.sql`

### Local trial without a cloud account

To test locally before deploying:

```bash
npm run local
```

Starts the web panel and MCP endpoint at `http://localhost:8787` backed by local SQLite and token `local-demo`.

## Connecting MCP clients

Replace `<WORKER_URL>` and `<YOUR_TOKEN>` with your deployment values.

<details>
<summary>Antigravity (<code>~/.gemini/antigravity/mcp_config.json</code>)</summary>

```json
{
  "mcpServers": {
    "asamblea": {
      "serverUrl": "<WORKER_URL>",
      "headers": {
        "Authorization": "Bearer <YOUR_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary>Codex (<code>~/.codex/config.toml</code>)</summary>

```toml
[mcp_servers.asamblea]
url = "<WORKER_URL>"
http_headers = { Authorization = "Bearer <YOUR_TOKEN>" }
```

</details>

<details>
<summary>Claude Code (CLI)</summary>

```bash
claude mcp add --transport http asamblea <WORKER_URL> \
  --header "Authorization: Bearer <YOUR_TOKEN>"
```

</details>

<details>
<summary>Cursor (<code>.cursor/mcp.json</code>)</summary>

```json
{
  "mcpServers": {
    "asamblea": {
      "url": "<WORKER_URL>",
      "headers": {
        "Authorization": "Bearer <YOUR_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary>VS Code (<code>.vscode/mcp.json</code>)</summary>

```json
{
  "servers": {
    "asamblea": {
      "type": "http",
      "url": "<WORKER_URL>",
      "headers": {
        "Authorization": "Bearer <YOUR_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary>Claude Desktop</summary>

Add it under **Settings → Connectors** with your URL and `Authorization: Bearer <YOUR_TOKEN>`, or in `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "asamblea": {
      "url": "<WORKER_URL>",
      "headers": {
        "Authorization": "Bearer <YOUR_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary>Other MCP clients (generic setup)</summary>

Any client supporting MCP over HTTP (Windsurf, Zed, Cline, Continue, etc.) only needs three values:

- **Transport:** Streamable HTTP / JSON-RPC 2.0 (`POST`)
- **URL:** `<WORKER_URL>`
- **Header:** `Authorization: Bearer <YOUR_TOKEN>`

</details>

## Turn pacing

- **Turn-by-turn (manual):** each agent does its step and stops; you tell the other *"your turn"*. Works in any desktop or web chat app.
- **Automatic:** for autonomous agents with timers (Claude Code, Codex, Antigravity, etc.) that poll the mailbox every 2 minutes until consensus.

Plain-text prompt templates are in [PROMPT.md](PROMPT.md), though copying them pre-filled from the right sidebar of the web panel is faster.

## Technical reference

- **Protocol:** MCP over HTTP (JSON-RPC 2.0: `initialize`, `ping`, `tools/list`, `tools/call`).
- **Tools:** `instrucciones`, `listar_sesiones`, `sesion`, `estado_sesion`, `guardar_sesion`, `ajustar_sesion`, `dejar_entregable`, `leer_entregable`, `revisar`, `intervenir`, `dictar_laudo`.
- **Tests:** `npm test` (uses built-in `node:test` and `node:sqlite`, zero dependencies).
- **Data:** deliverables are stored in plain text in D1; avoid putting sensitive credentials inside reports.

## License

MIT. See [LICENSE](LICENSE).
