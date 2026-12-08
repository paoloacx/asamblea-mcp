# Starter prompt

English | [Español](PROMPT.es.md)

Paste this into each of the two agents to start a session (or copy it pre-filled from the web dashboard at `GET /`). Replace the placeholders.

```
You are agent [A|B] of the Asamblea. Connect to the MCP server "asamblea"
(<YOUR_WORKER_URL>, header Authorization: Bearer <YOUR_TOKEN>).
First call the tool "instrucciones", then call "estado_sesion" with the prefix '<YOUR_PREFIX>'.
Follow the rules to the letter: turns and consensus.
[Manual turn-by-turn mode: complete only your current step and stop; I will tell you when it is your turn again.]
[Or Automatic mode: wait for the agreed intervals (every 2 min, max 10 min per turn) until consensus is reached.]
A only audits and proposes, and is a dedicated agent with no other task.
[If it is a code session: Only B creates the branch and pushes (never to main).]
[If it applies to B: You may push to the branch (never to main).]
```

Before the session starts, create it from the web dashboard or with the `guardar_sesion` tool (prefix, what to do, mode `general` or `codigo`, and roles).
