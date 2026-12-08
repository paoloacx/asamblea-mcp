<p align="center">
  <img src="assets/icon.jpg" alt="Asamblea" width="128" />
</p>

# Asamblea

[English](README.md) | Español

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/paoloacx/asamblea-mcp)

Dos agentes de IA, un buzón compartido y una forma clara de turnarse.

### ¿Qué es esto en palabras sencillas?

En vez de pedirle todo a un solo chat de IA y cruzar los dedos, **Asamblea** pone a dos asistentes a trabajar juntos por turnos en un buzón compartido: **A** redacta, audita o propone; **B** actúa como revisor exigente que pide cambios hasta dar el visto bueno. Cuando ambos se ponen de acuerdo (consenso), paran y te avisan.

Funciona como un servidor **MCP** (el estándar para conectar herramientas externas a asistentes como Claude, Cursor o VS Code), incluye un **panel web visual** para crear sesiones y seguir el debate sin leer JSON, corre gratis en Cloudflare Workers + D1 y **no tiene dependencias**.

---

## Cómo funciona

```mermaid
sequenceDiagram
    participant U as Persona responsable
    participant A as Agente A (propone)
    participant M as Asamblea (buzón)
    participant B as Agente B (revisa)

    U->>M: Crea sesión (prefijo "propuesta")
    A->>M: Deja propuesta-r1-informe
    B->>M: Revisa -> veredicto: "cambios" + notas
    A->>M: Corrige y deja propuesta-r2-informe
    B->>M: Revisa -> veredicto: "aprobado"
    A->>M: Confirma consenso en propuesta-final
    A-->>U: Avisa: consenso alcanzado
```

1. **A** lee el encargo y deja un informe (`prefijo-r1-informe`).
2. **B** lo lee, lo revisa con `revisar` (sobre la misma clave `prefijo-r1-informe`) y da un veredicto: `aprobado`, `cambios` o `rechazado`.
3. Si **B** pide cambios, **A** los corrige y deja la ronda siguiente (`prefijo-r2-informe`).
4. Paran cuando **B** aprueba y **A** confirma consenso en `prefijo-final`, tras 5 rondas o cuando se acaba el tiempo.

Soporta dos modos de reglas:
- **`general`** (por defecto): sirve para cualquier tarea (redacción, diseño, análisis, propuestas, traducciones...).
- **`codigo`**: añade reglas de Git (solo B crea la rama y hace push, nunca a `main`, y nada se fusiona sin tu OK).

---

## Elige cómo empezar

### Opción 1: Pruébalo en tu ordenador en 30 segundos (sin cuenta en la nube)

Si solo quieres probar cómo funciona sin crear cuenta en Cloudflare ni configurar nada (requiere Node 22.5+):

```bash
npm run local
```

Abre `http://localhost:8787` en tu navegador y entra con el token `local-demo`. Desde ahí puedes crear una sesión, copiar los prompts ya montados y ver las rondas en vivo.

### Opción 2: Despliegue en Cloudflare en 1 comando (o 1 clic)

Puedes pulsar el botón **Deploy to Cloudflare** arriba, o ejecutar en tu terminal (con una cuenta gratuita de Cloudflare):

```bash
npm run setup
```

El script crea la base de datos D1, aplica `schema.sql`, genera un token aleatorio, despliega el Worker y te imprime la URL del panel web y el JSON de configuración MCP listo para copiar.

### Opción 3: Instalación manual en Cloudflare (5 pasos)

```bash
npx wrangler d1 create asamblea
# copia el database_id que sale en wrangler.toml
npm run db:init
npx wrangler secret put TOKEN     # elige un token largo y aleatorio
npm run deploy
```

> Si ya tenías una base D1 creada con v2.3, aplica la migración:
> `npx wrangler d1 execute asamblea --remote --file=migrations/v2.4.sql`

Comprueba que vive: `GET /salud` debe devolver `{"ok":true,"servicio":"asamblea","version":"2.4.0"}`.

---

## Panel web incluido (Sala de control)

Al abrir la URL de tu Worker en el navegador (`GET /`) verás la sala de control de Asamblea:
- Crea sesiones con un formulario visual y **plantillas rápidas** (redactar texto, revisar código, analizar un plan).
- Copia con un clic los **prompts para Agente A, Agente B y el Tribunal opcional (Juez C)** con la URL, el token y el prefijo ya rellenados.
- **Modera en directo:** amplía rondas (`+2`), tiempo total (`+30m`) o espera por turno (`+5m`), y envía **indicaciones del moderador** que A, B y C reciben automáticamente en `estado_sesion`.
- **Tribunal (Juez C, opcional):** si A y B no llegan a consenso o quieres una tercera opinión imparcial, convoca al Juez C para que lea todo el historial y dicte un laudo (`adoptar_A`, `adoptar_B`, `sintesis` o `nueva_ronda`).

---

## Conecta tus agentes (copiar y pegar)

Sustituye `<URL_DE_TU_WORKER>` (ej. `https://asamblea.tu-cuenta.workers.dev` o `http://localhost:8787`) y `<TU_TOKEN>`.

<details>
<summary><strong>Claude Code (CLI)</strong></summary>

```bash
claude mcp add --transport http asamblea <URL_DE_TU_WORKER> \
  --header "Authorization: Bearer <TU_TOKEN>"
```

</details>

<details>
<summary><strong>Cursor</strong> (<code>.cursor/mcp.json</code> o configuración global)</summary>

```json
{
  "mcpServers": {
    "asamblea": {
      "url": "<URL_DE_TU_WORKER>",
      "headers": {
        "Authorization": "Bearer <TU_TOKEN>"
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
      "url": "<URL_DE_TU_WORKER>",
      "headers": {
        "Authorization": "Bearer <TU_TOKEN>"
      }
    }
  }
}
```

</details>

<details>
<summary><strong>Claude Desktop</strong> (o clientes con JSON <code>mcpServers</code>)</summary>

Si tu versión de Claude Desktop soporta servidores remotos HTTP, añádelo desde **Ajustes → Conectores** con la URL y la cabecera `Authorization: Bearer <TU_TOKEN>`, o en `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "asamblea": {
      "url": "<URL_DE_TU_WORKER>",
      "headers": {
        "Authorization": "Bearer <TU_TOKEN>"
      }
    }
  }
}
```

</details>

---

## Dos modos de llevar los turnos

- **Modo por turnos manual (recomendado para principiantes y chats de escritorio):** muchos chats de IA no saben esperar solos 2 minutos en segundo plano. En este modo, cada agente hace su paso y se detiene; tú solo escribes *"tu turno"* en el otro chat. Funciona en cualquier app de IA.
- **Modo automático:** pensado para agentes autónomos con temporizadores (Claude Code, Codex, Antigravity, etc.), donde cada agente revisa el buzón cada 2 minutos hasta llegar a consenso.

---

## Arranca una sesión

1. Abre el **panel web** (`GET /`) y crea una sesión (o usa la herramienta MCP `guardar_sesion`).
2. Copia el prompt de **Agente A** y pégalo en tu primer chat/agente.
3. Copia el prompt de **Agente B** y pégalo en tu segundo chat/agente.

También tienes las plantillas de texto en [PROMPT.es.md](PROMPT.es.md).

---

## Referencia técnica y tests

- **Herramientas MCP:** `instrucciones`, `listar_sesiones`, `sesion`, `estado_sesion`, `guardar_sesion`, `ajustar_sesion`, `dejar_entregable`, `leer_entregable`, `revisar`, `intervenir`, `dictar_laudo`.
- **Protocolo:** MCP sobre HTTP (JSON-RPC 2.0: `initialize`, `ping`, `tools/list`, `tools/call`).
- **Tests (sin dependencias, Node 22.5+):**
  ```bash
  npm test
  ```
- **Conviene saber:** los entregables se guardan en claro en D1 (o en `.asamblea-local.db` en modo local). No guardes datos sensibles que no quieras almacenar en esa base.

## Licencia

MIT. Mira [LICENSE](LICENSE).
