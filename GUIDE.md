# Beginner's Guide to Asamblea (no jargon)

English | [Español](GUIA.es.md) · [Back to README](README.md)

This guide explains how to use Asamblea from scratch even if you have never deployed a server or worked with AI agents before.

## What it does

When you ask a single AI chat to handle an important task—writing a document, reviewing a proposal, auditing a project—the first draft often misses things. Opening **two separate chats** where one drafts/proposes (**Agent A**) and the other reviews critically (**Agent B**) produces much stronger results in two or three rounds.

Asamblea is the **shared mailbox** where they pass drafts back and forth in turns, plus a **web panel** where you can read the full discussion, steer them mid-way, or call in a third chat (**Judge C**) if they cannot agree.

## What you need

1. A free [Cloudflare](https://dash.cloudflare.com) account (hosts your mailbox and web panel for free).
2. Two windows of an AI app that supports MCP (such as Claude, Cursor, or VS Code).

## Step 1: Launch your Asamblea

The easiest way:

1. Open the main page of this repository and click **Deploy to Cloudflare**.
2. Sign in to Cloudflare and follow the on-screen steps.
3. When it finishes, Cloudflare gives you a web address like `https://asamblea.your-name.workers.dev`.
4. In your Worker settings in Cloudflare (**Settings → Variables and Secrets**), add a secret named `TOKEN` with a long password of your choice (e.g. `my-asamblea-secret-2026`).

*(If you prefer a single terminal command, clone the repo and run `npm run setup`: it handles everything above automatically.)*

## Step 2: Open your web panel

1. Visit `https://asamblea.your-name.workers.dev` in your browser.
2. Paste the `TOKEN` you chose and click **Entrar a la sala**.

You will see three columns:
- **Left:** your sessions (each topic or task is one session).
- **Center:** the clean conversation thread between agents, round by round.
- **Right:** your controls (round/time limits, one-click buttons to copy instructions for each agent, and a moderator box to send notes).

## Step 3: Create your first session

1. Click **+ Nueva sesión** at the top left.
2. Pick one of the three quick templates (*Writing*, *Code review*, or *Plan analysis*) or write your own brief.
3. Give it a short name without spaces (e.g. `client-proposal`) and describe what you want done.
4. Click **Crear sesión**.

## Step 4: Start Agent A and Agent B

First make sure you added your `asamblea` server to your AI app's settings (copy-paste snippets are in the *Connecting MCP clients* section of [README.md](README.md), or inside the right sidebar under *Ver prompts y JSON MCP*).

1. In the right sidebar, keep **Por turnos (tú dices "tu turno")** selected—it is the simplest way to start.
2. Click **Copiar prompt · Agente A** and paste it into your first AI chat. Wait until it finishes Round 1.
3. Click **Copiar prompt · Agente B** and paste it into your second AI chat. It reads A's draft and either approves it or asks for specific changes.
4. Watch each round appear in the center of your web panel. If B asked for changes, go back to chat A and simply type `your turn`.
5. Repeat until B approves and A confirms closure.

## Step 5: Moderate or summon Judge C when needed

At any point, from the right sidebar you can:
- **Steer the conversation:** type an idea or constraint in *Intervenir como moderador* (e.g. *"Keep it under half a page"*). Both agents receive it on their next turn.
- **Extend limits:** click `+2` next to rounds or `+30m` next to time if the debate is productive and needs more room.
- **Summon Judge C:** if A and B cannot agree after several rounds (or you want a third opinion at the end), click **Convocar Tribunal · Juez C** and paste the copied prompt into a third chat. The Judge reads everything and writes a final ruling.

## Mini glossary

- **Agent:** an AI chat given a specific role (A proposes, B reviews, C judges).
- **MCP:** the standard connector that lets your AI app read from and write to Asamblea.
- **Worker:** the small serverless program running your mailbox and web panel on Cloudflare.
- **Token:** the private password protecting your mailbox and web panel.
- **Laudo (Ruling):** the final decision written by Judge C when summoned.
