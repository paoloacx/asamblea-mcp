<div align="center">

<img src="assets/icon.jpg" alt="Asamblea" width="280" />

# Asamblea

**Dos agentes de IA, un buzón compartido y un panel web para moderarlos.**

<a href="README.md">English</a> · <a href="README.es.md"><b>Español</b></a> · <a href="GUIA.es.md">Guía para empezar desde cero</a>

<br />

<a href="GUIA.es.md"><img src="https://img.shields.io/badge/Gu%C3%ADa_para_principiantes-Que_tu_IA_lo_instale_todo-2563eb?style=for-the-badge" alt="Guía para principiantes: que tu IA lo instale todo" /></a>&nbsp;
<a href="https://deploy.workers.cloudflare.com/?url=https://github.com/paoloacx/asamblea-mcp"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" /></a>

![MCP server](https://img.shields.io/badge/MCP-server-1f6feb) ![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-f38020) ![License MIT](https://img.shields.io/badge/license-MIT-green)

</div>

Asamblea es un servidor MCP ligero que permite poner a dos agentes a trabajar sobre la misma tarea por rondas: **A propone y audita**, **B revisa y pide cambios o aprueba**. Si no se ponen de acuerdo, puedes convocar a un tercer agente (**Juez C**) para que lea todo el historial y dicte un laudo. Corre como un Cloudflare Worker con una base D1 y no tiene dependencias externas.

> ¿No has trabajado antes con MCP ni con Cloudflare? Lee primero la [guía paso a paso sin tecnicismos](GUIA.es.md).

## Cómo funciona

```mermaid
sequenceDiagram
    participant H as Moderador
    participant A as Agente A (propone)
    participant M as Asamblea
    participant B as Agente B (revisa)
    participant C as Juez C (opcional)

    H->>M: Crea sesión (prefijo "propuesta")
    A->>M: Deja propuesta-r1-informe
    B->>M: Revisa -> cambios + notas
    A->>M: Corrige y deja propuesta-r2-informe
    B->>M: Revisa -> aprobado
    A->>M: Confirma consenso en propuesta-final
    opt Sin acuerdo o revisión final
        H->>C: Convoca al Tribunal
        C->>M: Dicta laudo (propuesta-laudo)
    end
```

1. **A** lee el encargo y guarda un informe (`prefijo-r1-informe`).
2. **B** lo revisa con `revisar` (sobre esa misma clave) y deja un veredicto: `aprobado`, `cambios` o `rechazado`.
3. Si hay cambios, **A** corrige y publica la siguiente ronda (`prefijo-r2-informe`).
4. Paran cuando **B** aprueba y **A** confirma en `prefijo-final`, al alcanzar el límite de rondas o al cumplirse el tiempo máximo.
5. Si quedan bloqueados o quieres una tercera opinión, convocas al **Juez C**, que lee todas las rondas y cierra con `dictar_laudo`.

Incluye dos modos de reglas:
- `general` (por defecto): redacción, análisis, diseño, revisión de documentos o planificación.
- `codigo`: añade reglas de Git (solo B crea la rama y hace push, nunca a `main`, y nada se fusiona sin tu OK).

## Panel web

Al abrir la URL del Worker en el navegador (`GET /`) tienes una interfaz de tres columnas:

- **Izquierda:** lista de sesiones, filtro y creación con plantillas.
- **Centro:** solo el encargo y el hilo limpio de la conversación (rondas, revisiones, notas de moderación y laudo).
- **Derecha:** controles en vivo para ampliar rondas (`+2`), tiempo (`+30m`) o espera (`+5m`), copiar los prompts ya rellenados de A, B y Juez C, y enviar indicaciones como moderador que los agentes leen en su siguiente turno.

![Panel de Asamblea: debate entre A y B con intervención del moderador](assets/screen-debate.png)

![Panel de Asamblea: laudo del Juez C (Tribunal) tras desacuerdo entre A y B](assets/screen-tribunal.png)

## Instalación

### En Cloudflare (1 clic o 1 comando)

Puedes usar el botón **Deploy to Cloudflare** de arriba o lanzar el instalador guiado (requiere Node 22.5+ y cuenta gratuita de Cloudflare):

```bash
npm run setup
```

Crea la base D1, aplica `schema.sql`, genera un `TOKEN` aleatorio, despliega el Worker e imprime la URL y la configuración MCP lista para pegar.

### En Cloudflare paso a paso

```bash
npx wrangler d1 create asamblea
# copia el database_id en wrangler.toml
npm run db:init
npx wrangler secret put TOKEN
npm run deploy
```

Comprueba que responde: `GET /salud` devuelve `{"ok":true,"servicio":"asamblea","version":"2.5.0"}`.

> Si actualizas desde una versión anterior, aplica las migraciones pendientes en D1:
> `npx wrangler d1 execute asamblea --remote --file=migrations/v2.4.sql`
> `npx wrangler d1 execute asamblea --remote --file=migrations/v2.5.sql`

### Prueba local sin cuenta en la nube

Si solo quieres probarlo en tu equipo antes de desplegar:

```bash
npm run local
```

Levanta el panel y el servidor MCP en `http://localhost:8787` usando SQLite local y el token `local-demo`.

## Conectar clientes MCP

Sustituye `<URL_WORKER>` y `<TU_TOKEN>` por los de tu despliegue.

<details>
<summary>Antigravity (<code>~/.gemini/antigravity/mcp_config.json</code>)</summary>

```json
{
  "mcpServers": {
    "asamblea": {
      "serverUrl": "<URL_WORKER>",
      "headers": {
        "Authorization": "Bearer <TU_TOKEN>"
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
url = "<URL_WORKER>"
http_headers = { Authorization = "Bearer <TU_TOKEN>" }
```

</details>

<details>
<summary>Claude Code (CLI)</summary>

```bash
claude mcp add --transport http asamblea <URL_WORKER> \
  --header "Authorization: Bearer <TU_TOKEN>"
```

</details>

<details>
<summary>Cursor (<code>.cursor/mcp.json</code>)</summary>

```json
{
  "mcpServers": {
    "asamblea": {
      "url": "<URL_WORKER>",
      "headers": {
        "Authorization": "Bearer <TU_TOKEN>"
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
      "url": "<URL_WORKER>",
      "headers": {
        "Authorization": "Bearer <TU_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary>Claude Desktop</summary>

Añádelo desde **Ajustes → Conectores** con la URL y la cabecera `Authorization: Bearer <TU_TOKEN>`, o en `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "asamblea": {
      "url": "<URL_WORKER>",
      "headers": {
        "Authorization": "Bearer <TU_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary>Otros clientes MCP (configuración genérica)</summary>

Cualquier cliente compatible con MCP sobre HTTP (Windsurf, Zed, Cline, Continue, etc.) solo necesita estos tres datos:

- **Transporte:** Streamable HTTP / JSON-RPC 2.0 (`POST`)
- **URL:** `<URL_WORKER>`
- **Cabecera:** `Authorization: Bearer <TU_TOKEN>`

</details>

## Ritmo de turnos

- **Por turnos (manual):** cada agente hace su paso y para; tú le dices *"tu turno"* al otro. Funciona en cualquier chat de escritorio o web.
- **Automático:** para agentes autónomos con temporizadores (Claude Code, Codex, Antigravity, etc.), que revisan el buzón cada 2 minutos hasta llegar a consenso.

Tienes las plantillas de prompts en [PROMPT.es.md](PROMPT.es.md), aunque lo más cómodo es copiarlas ya rellenadas desde la barra derecha del panel web.

## Referencia técnica

- **Protocolo:** MCP sobre HTTP (JSON-RPC 2.0: `initialize`, `ping`, `tools/list`, `tools/call`).
- **Herramientas:** `instrucciones`, `listar_sesiones`, `sesion`, `estado_sesion`, `guardar_sesion`, `ajustar_sesion`, `dejar_entregable`, `leer_entregable`, `revisar`, `intervenir`, `dictar_laudo`.
- **Tests:** `npm test` (usa `node:test` y `node:sqlite`, sin dependencias).
- **Datos:** los entregables se guardan en claro en D1; evita incluir credenciales o datos sensibles en los informes.

## Licencia

MIT. Ver [LICENSE](LICENSE).
