# Beginner's Guide to Asamblea (from scratch)

English | [Español](GUIA.es.md) · [Back to README](README.md)

This guide is written for non-technical users. **You do not need a GitHub account**, you do not need to know how to code, and you can let your own AI assistant set up almost everything for you.

## The easiest way: let your AI install everything

If you use **Claude** (Claude Code), **Antigravity**, **Codex**, or **Cursor**, you do not have to run commands by hand. Copy this prompt and paste it straight into your AI agent:

```text
I want to install and start using Asamblea from this public repository:
https://github.com/paoloacx/asamblea-mcp

I am not technical and I do not have a GitHub account. Please handle everything following these rules:
1. Do NOT ask me for a GitHub account, GitHub login, or to create any repositories. Download the public repo directly (via git clone or ZIP).
2. Check if I have Node.js 22.5+ installed; if not, guide me through installing it with very simple steps.
3. If I do not have a free Cloudflare account yet, walk me through creating one at https://dash.cloudflare.com/sign-up in plain language (free tier, no paid plans), then run `npx wrangler login` and let me know a browser window will open where I just need to click "Allow".
4. Once connected to Cloudflare, run `npm run setup` inside the downloaded folder to create the database, generate my password (TOKEN), and deploy my Asamblea web panel.
5. Configure the "asamblea" MCP server automatically in my AI tool (or give me the exact 3 fields to paste if it must be done in settings).
6. When finished, give me only these three things in plain language (no logs or jargon):
   - The link to my Asamblea web panel.
   - My password (TOKEN) to sign in.
   - Confirmation that I can create my first session and use it in "your turn" mode.
```

> If you just want to try it on your own computer first without even creating a Cloudflare account, add at the end: *"For now, just run it locally with `npm run local` so I can test it"*.

---

## What Asamblea does

When you ask a single AI chat for something important—writing a report, reviewing a proposal, planning a project—the first draft often misses flaws. Opening **two separate chats** where one proposes (**Agent A**) and the other reviews critically (**Agent B**) gives you a much stronger result in two or three rounds.

Asamblea is the **shared mailbox** where they take turns, plus a **web panel** where you watch the discussion, send notes mid-way, or summon a third chat (**Judge C**) if they cannot agree.

![Asamblea panel: round-by-round debate between A and B with moderator note](assets/screen-debate.png)

## Day-to-day use (4 steps)

### 1. Open your web panel
1. Visit the web address your AI gave you (like `https://asamblea.your-name.workers.dev`).
2. Paste your password (`TOKEN`) and click **Entrar a la sala**.

You will see three columns:
- **Left:** your sessions (each topic or task is one session).
- **Center:** the clean conversation thread between agents, round by round.
- **Right:** your controls (limits, one-click buttons to copy instructions for each agent, and a moderator box to send notes).

### 2. Create a session
1. Click **+ Nueva sesión** at the top left.
2. Pick one of the three quick templates (*Writing*, *Code review*, or *Plan analysis*) or describe what you need.
3. Give it a short name without spaces (e.g. `client-proposal`) and click **Crear sesión**.

### 3. Start Agent A and Agent B
1. In the right sidebar keep **Por turnos (tú dices "tu turno")** selected.
2. Click **Copiar prompt · Agente A** and paste it into your first AI chat. Wait until it finishes Round 1.
3. Click **Copiar prompt · Agente B** and paste it into a second AI chat. It reviews A's draft and either approves or asks for changes.
4. Watch every round appear in the center of your web panel. If B asked for changes, go back to chat A and simply type `your turn`.
5. Once B approves and A confirms closure, the final text is right there in the panel (or ask your chat to hand you the clean final version).

### 4. Moderate or summon Judge C when needed
At any point, from the right sidebar you can:
- **Send a note:** write an idea or constraint in *Intervenir como moderador* (e.g. *"Keep it under half a page"*). Both agents receive it on their next turn.
- **Extend limits:** click `+2` next to rounds or `+30m` next to time.
- **Summon Judge C:** if A and B cannot agree (or you want an impartial third opinion), click **Convocar Tribunal · Juez C** and paste the copied prompt into a third chat. The Judge reads the entire thread and writes a final ruling.

![Asamblea panel: Judge C (Tribunal) ruling synthesizing A and B](assets/screen-tribunal.png)

## Mini glossary

- **Agent:** an AI chat given a clear role (A proposes, B reviews, C judges).
- **MCP:** the standard connector that lets your AI app read from and write to Asamblea.
- **Cloudflare:** the free service hosting your mailbox and web panel so you can open it from any browser.
- **Token:** the private password protecting your mailbox and web panel.
- **Laudo (Ruling):** the final decision written by Judge C when summoned.
