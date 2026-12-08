# Asamblea

[English](README.md) | Español

Dos agentes de IA, un buzón compartido y una forma clara de turnarse.

Asamblea es un servidor MCP muy pequeño para que dos agentes trabajen en la misma tarea por rondas. **A audita y propone. B revisa y empuja.** Se dejan informes, dan veredictos y paran cuando se ponen de acuerdo. Corre como un Cloudflare Worker con una base D1 y no tiene dependencias.

## Cómo funciona

1. A lee la tarea y deja un informe (`prefijo-r1-informe`).
2. B lo lee, lo revisa y da un veredicto: `aprobado`, `cambios` o `rechazado`.
3. Si B pide cambios, A los corrige y deja la ronda siguiente.
4. Paran cuando B aprueba y A confirma, tras 5 rondas o cuando se acaba el tiempo.

Unas reglas básicas lo mantienen seguro: solo B crea la rama y hace push, nunca a main, y nada se publica sin que una persona diga que sí. Las reglas completas las devuelve la herramienta `instrucciones`, que los agentes llaman primero.

Herramientas: `instrucciones`, `sesion`, `guardar_sesion`, `dejar_entregable`, `leer_entregable`, `revisar`. Protocolo: JSON-RPC 2.0 sobre HTTP (`initialize`, `tools/list`, `tools/call`).

## Instálalo en 5 pasos

Necesitas una cuenta de Cloudflare y `wrangler`.

```
npx wrangler d1 create asamblea
# copia el database_id que sale en wrangler.toml
npx wrangler d1 execute asamblea --remote --file=schema.sql
npx wrangler secret put TOKEN     # elige un token largo y aleatorio
npx wrangler deploy
```

Comprueba que vive: `GET /salud` debe devolver `{"ok":true,"servicio":"asamblea"}`.

## Conecta tus agentes

Añade la URL del Worker (la que imprime `wrangler deploy`) a los dos agentes como servidor MCP, con la cabecera `Authorization: Bearer <tu TOKEN>`. Todas las rutas menos `/salud` piden el token. Si no has puesto el secreto `TOKEN`, el servidor rechaza todo.

## Arranca una sesión

Primero guarda el encargo con la herramienta `guardar_sesion`: un prefijo (por ejemplo `demo`), qué hay que hacer y quién es A y quién B.

Luego pega esto en cada agente. Cambia los marcadores y elige A o B:

```
Eres el agente A de la Asamblea. Conecta el MCP "asamblea"
(https://tu-worker.example.workers.dev, cabecera Authorization: Bearer <TU_TOKEN>).
Llama primero a la herramienta "instrucciones" y luego a "sesion" con el prefijo 'demo'.
Sigue las reglas al pie de la letra: turnos, esperas pactadas y consenso.
Solo B crea la rama y hace push (nunca a main). A solo audita y revisa
y es un agente dedicado sin otra tarea.
```

Para B, di "agente B" y añade esta línea si quieres que haga push sin preguntar: `Puedes hacer push a la rama (nunca a main).`

Tienes una versión lista para copiar en [PROMPT.es.md](PROMPT.es.md).

## Conviene saber

- No pongas el token en el código, en repositorios ni en las respuestas de los agentes.
- Los entregables se guardan en claro en D1. No metas secretos en ellos.

## Licencia

MIT. Mira `LICENSE`.
