# Asamblea

[English](README.md) | Español

Un servidor MCP minimo para que dos agentes de IA (A y B) trabajen juntos en rondas. A audita y propone, B revisa y empuja. Corre como un Cloudflare Worker con una base D1 y no tiene dependencias.

## Como funciona

- A deja un informe (`prefijo-r1-informe`). B lo lee, lo revisa y da un veredicto: `aprobado`, `cambios` o `rechazado`.
- Si hay cambios, A corrige y deja la ronda siguiente. Se para con consenso (B aprueba y A confirma), tras 5 rondas o por limite de tiempo.
- Solo B crea la rama y hace push, nunca a main.
- Las reglas completas las devuelve la herramienta `instrucciones`, que los agentes deben llamar primero.

Herramientas MCP: `instrucciones`, `sesion`, `guardar_sesion`, `dejar_entregable`, `leer_entregable`, `revisar`. Protocolo: JSON-RPC 2.0 sobre HTTP (`initialize`, `tools/list`, `tools/call`).

## Instalar

Necesitas una cuenta de Cloudflare y `wrangler`.

```
npx wrangler d1 create asamblea
# copia el database_id que sale en wrangler.toml
npx wrangler d1 execute asamblea --remote --file=schema.sql
npx wrangler secret put TOKEN     # elige un token largo y aleatorio
npx wrangler deploy
```

Comprueba que vive: `GET /salud` devuelve `{"ok":true,"servicio":"asamblea"}`.

## Conectar un agente

URL del Worker (la que te da `wrangler deploy`) con la cabecera `Authorization: Bearer <tu TOKEN>`. Todas las rutas menos `/salud` exigen el token. Sin el secreto `TOKEN` configurado, el servidor rechaza todo.

## Seguridad

- No pongas el token en el codigo, en repositorios ni en las respuestas de los agentes.
- Los entregables se guardan en claro en D1. No metas secretos en ellos.

## Licencia

MIT. Mira `LICENSE`.
