// Panel web minimalista servido por el propio Worker en GET /
// Cero dependencias externas: HTML + CSS moderno (light-dark) + JS vanilla llamando al endpoint JSON-RPC MCP.

import { ICON_DATA_URI } from "./icon-data.js";

export function renderDashboardHtml(version) {
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="color-scheme" content="light dark" />
  <link rel="icon" type="image/jpeg" href="${ICON_DATA_URI}" />
  <link rel="apple-touch-icon" href="${ICON_DATA_URI}" />
  <title>Asamblea · Panel de sesiones</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: light-dark(#f6f7f9, #0f1115);
      --surface: light-dark(#ffffff, #171a21);
      --surface-2: light-dark(#f0f2f6, #1f242e);
      --border: light-dark(#dfe3eb, #2c3342);
      --text: light-dark(#171b24, #eef1f7);
      --muted: light-dark(#5b6475, #98a2b3);
      --brand: light-dark(#2563eb, #60a5fa);
      --brand-text: light-dark(#ffffff, #0b1220);
      --ok-bg: light-dark(#dcfce7, #123322);
      --ok-fg: light-dark(#166534, #86efac);
      --warn-bg: light-dark(#fef3c7, #3a2a0b);
      --warn-fg: light-dark(#92400e, #fcd34d);
      --err-bg: light-dark(#fee2e2, #3b1414);
      --err-fg: light-dark(#991b1b, #fca5a5);
      --info-bg: light-dark(#dbeafe, #142847);
      --info-fg: light-dark(#1e40af, #93c5fd);
      --radius: 12px;
      accent-color: var(--brand);
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 20px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 1.05rem; }
    .brand-icon { width: 30px; height: 30px; border-radius: 7px; object-fit: cover; }
    .login-icon { width: 64px; height: 64px; border-radius: 14px; object-fit: cover; margin-bottom: 12px; }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
      background: var(--surface-2);
      color: var(--muted);
    }
    .pill.ok { background: var(--ok-bg); color: var(--ok-fg); }
    .pill.warn { background: var(--warn-bg); color: var(--warn-fg); }
    .pill.err { background: var(--err-bg); color: var(--err-fg); }
    .pill.info { background: var(--info-bg); color: var(--info-fg); }

    button, input, textarea, select {
      font: inherit;
      color: inherit;
    }

    button {
      cursor: pointer;
      border: 1px solid var(--border);
      background: var(--surface);
      padding: 8px 13px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.9rem;
    }
    button:hover { filter: brightness(0.97); }
    button.primary {
      background: var(--brand);
      color: var(--brand-text);
      border-color: transparent;
    }
    button.ghost { background: transparent; border-color: transparent; color: var(--muted); }
    button.sm { padding: 5px 10px; font-size: 0.82rem; }
    button:disabled { opacity: 0.55; cursor: not-allowed; }

    input, textarea, select {
      width: 100%;
      padding: 9px 12px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--surface);
    }
    textarea { min-height: 110px; resize: vertical; }
    label { display: block; font-size: 0.86rem; font-weight: 600; margin-bottom: 5px; }
    .field { margin-bottom: 14px; }
    .hint { font-size: 0.8rem; color: var(--muted); margin-top: 4px; }

    .login-wrap {
      max-width: 440px;
      margin: 64px auto;
      padding: 28px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
    }
    .login-wrap h1 { margin: 0 0 8px; font-size: 1.4rem; }
    .login-wrap p { margin: 0 0 20px; color: var(--muted); font-size: 0.94rem; }

    .layout {
      display: grid;
      grid-template-columns: 280px 1fr;
      min-height: calc(100vh - 57px);
    }
    @media (max-width: 820px) {
      .layout { grid-template-columns: 1fr; }
      aside { border-right: none; border-bottom: 1px solid var(--border); }
    }

    aside {
      background: var(--surface);
      border-right: 1px solid var(--border);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .session-list { display: flex; flex-direction: column; gap: 6px; }
    .session-item {
      text-align: left;
      width: 100%;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid transparent;
      background: transparent;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .session-item:hover { background: var(--surface-2); }
    .session-item.active { background: var(--surface-2); border-color: var(--brand); }
    .session-item-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
    .session-item-meta { font-size: 0.78rem; color: var(--muted); }

    main { padding: 22px; max-width: 960px; width: 100%; margin: 0 auto; }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 18px 20px;
      margin-bottom: 16px;
    }
    .card h2, .card h3 { margin: 0 0 10px; }

    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .between { justify-content: space-between; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    @media (max-width: 640px) { .grid-2 { grid-template-columns: 1fr; } }

    .templates { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
    .timeline { display: flex; flex-direction: column; gap: 12px; }
    .entry {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
      background: var(--surface);
    }
    .entry-body {
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 0.93rem;
      margin: 10px 0 0;
      padding: 12px;
      border-radius: 8px;
      background: var(--surface-2);
    }
    .review-box {
      margin-top: 10px;
      padding: 10px 12px;
      border-left: 3px solid var(--brand);
      background: var(--surface-2);
      border-radius: 0 8px 8px 0;
      font-size: 0.9rem;
      white-space: pre-wrap;
    }
    pre.code {
      white-space: pre-wrap;
      word-break: break-word;
      background: var(--surface-2);
      padding: 12px;
      border-radius: 8px;
      font-size: 0.82rem;
      margin: 8px 0 0;
      overflow-x: auto;
    }
    details { margin-top: 10px; }
    summary { cursor: pointer; font-size: 0.86rem; font-weight: 600; color: var(--muted); }
    .error-msg { color: var(--err-fg); background: var(--err-bg); padding: 10px 12px; border-radius: 8px; font-size: 0.88rem; margin-bottom: 12px; }
    .empty { color: var(--muted); font-size: 0.92rem; padding: 24px 0; text-align: center; }
    .hidden { display: none !important; }
    .check-inline { display: inline-flex; align-items: center; gap: 6px; font-size: 0.86rem; font-weight: 500; margin: 0; }
    .check-inline input { width: auto; }
  </style>
</head>
<body>
  <header>
    <div class="brand">
      <img src="${ICON_DATA_URI}" alt="Asamblea" class="brand-icon" />
      <span>Asamblea</span>
      <span class="pill">v${version}</span>
    </div>
    <div class="row">
      <span id="connStatus" class="pill hidden">Conectado</span>
      <button id="logoutBtn" class="sm ghost hidden" type="button">Cambiar token</button>
    </div>
  </header>

  <section id="loginView" class="login-wrap">
    <img src="${ICON_DATA_URI}" alt="Asamblea" class="login-icon" />
    <h1>Acceder a la Asamblea</h1>
    <p>Coordina dos agentes de IA en un buzón compartido: <strong>A</strong> propone y <strong>B</strong> revisa hasta llegar a consenso.</p>
    <div id="loginError" class="error-msg hidden" role="alert"></div>
    <form id="loginForm">
      <div class="field">
        <label for="tokenInput">Token de acceso</label>
        <input id="tokenInput" type="password" required placeholder="Pega tu TOKEN del Worker" autocomplete="current-password" />
        <div class="hint">Es el secreto <code>TOKEN</code> configurado en Cloudflare (o <code>local-demo</code> en modo local).</div>
      </div>
      <button class="primary" type="submit" style="width:100%">Entrar al panel</button>
    </form>
  </section>

  <div id="appView" class="layout hidden">
    <aside>
      <button id="newSessionBtn" class="primary" type="button">+ Nueva sesión</button>
      <div class="row between">
        <span style="font-size:0.82rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.04em">Sesiones</span>
        <button id="refreshListBtn" class="sm ghost" type="button">Actualizar</button>
      </div>
      <div id="sessionList" class="session-list"></div>
    </aside>

    <main>
      <div id="globalError" class="error-msg hidden" role="alert"></div>

      <section id="createView" class="card hidden">
        <h2>Crear nueva sesión</h2>
        <p class="hint" style="margin-bottom:14px">Elige una plantilla rápida o describe libremente qué quieres que hagan los dos agentes.</p>
        <div class="templates">
          <button type="button" class="sm" data-tpl="texto">Plantilla: Redactar / mejorar texto</button>
          <button type="button" class="sm" data-tpl="codigo">Plantilla: Revisar código con Git</button>
          <button type="button" class="sm" data-tpl="plan">Plantilla: Analizar idea o plan</button>
        </div>
        <form id="createForm">
          <div class="grid-2">
            <div class="field">
              <label for="prefijoInput">Prefijo (nombre corto)</label>
              <input id="prefijoInput" required placeholder="ej. propuesta-web" pattern="[a-zA-Z0-9_-]+" />
              <div class="hint">Solo letras, números, guiones o guion bajo.</div>
            </div>
            <div class="field">
              <label for="modoInput">Modo de reglas</label>
              <select id="modoInput">
                <option value="general">General (redacción, diseño, análisis, ideas)</option>
                <option value="codigo">Código con Git (ramas y push solo por B)</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label for="contenidoInput">Encargo y roles</label>
            <textarea id="contenidoInput" required placeholder="Describe el objetivo, criterios de calidad y qué hace el agente A y el agente B..."></textarea>
          </div>
          <div class="row">
            <button class="primary" type="submit">Guardar sesión y generar prompts</button>
            <button id="cancelCreateBtn" type="button" class="ghost">Cancelar</button>
          </div>
        </form>
      </section>

      <section id="detailView" class="hidden">
        <div class="card">
          <div class="row between" style="margin-bottom:10px">
            <div class="row">
              <h2 id="detailTitle" style="margin:0"></h2>
              <span id="detailModo" class="pill"></span>
              <span id="detailEstado" class="pill"></span>
            </div>
            <div class="row">
              <label class="check-inline">
                <input id="autoRefreshCheck" type="checkbox" />
                Auto (15s)
              </label>
              <button id="refreshDetailBtn" class="sm" type="button">Actualizar</button>
              <button id="toggleCloseBtn" class="sm" type="button">Cerrar sesión</button>
            </div>
          </div>

          <div class="row" style="margin-bottom:12px">
            <span id="detailTurno" class="pill info"></span>
            <span id="detailRonda" class="pill"></span>
            <span id="detailTiempo" class="pill"></span>
          </div>
          <p id="detailNextAction" style="margin:0 0 12px;font-size:0.92rem;font-weight:500"></p>
          <div id="detailEncargo" class="entry-body" style="margin-top:0"></div>
        </div>

        <div class="card">
          <div class="row between" style="margin-bottom:10px">
            <h3 style="margin:0">Prompts listos para copiar</h3>
            <div class="row">
              <label class="check-inline">
                <select id="ritmoSelect" style="width:auto;padding:4px 8px;font-size:0.84rem">
                  <option value="manual">Por turnos (tú dices "tu turno")</option>
                  <option value="auto">Automático (esperan cada 2 min)</option>
                </select>
              </label>
              <label id="pushPermWrap" class="check-inline hidden">
                <input id="pushPermCheck" type="checkbox" />
                B puede hacer push sin preguntar
              </label>
            </div>
          </div>
          <p class="hint" style="margin:0 0 12px">Pega el prompt de A en un chat/agente y el de B en otro. Ya llevan la URL, el token y el prefijo rellenados.</p>
          <div class="row">
            <button id="copyABtn" class="primary" type="button">Copiar prompt para Agente A</button>
            <button id="copyBBtn" class="primary" type="button">Copiar prompt para Agente B</button>
          </div>
          <details>
            <summary>Ver texto de los prompts y configuración MCP (JSON)</summary>
            <p class="hint" style="margin-top:10px"><strong>Agente A</strong></p>
            <pre id="previewA" class="code"></pre>
            <p class="hint" style="margin-top:10px"><strong>Agente B</strong></p>
            <pre id="previewB" class="code"></pre>
            <p class="hint" style="margin-top:10px"><strong>Configuración MCP (para Claude / Cursor / VS Code)</strong></p>
            <pre id="previewMcp" class="code"></pre>
          </details>
        </div>

        <div class="card">
          <h3>Historial de rondas</h3>
          <div id="timeline" class="timeline"></div>
        </div>
      </section>

      <div id="emptyState" class="card empty">
        Selecciona una sesión en la izquierda o pulsa <strong>+ Nueva sesión</strong> para empezar.
      </div>
    </main>
  </div>

  <script>
    const TOKEN_KEY = "asamblea_token";
    let token = localStorage.getItem(TOKEN_KEY) || "";
    let currentPrefijo = null;
    let currentDetail = null;
    let refreshTimer = null;

    const $ = (id) => document.getElementById(id);

    const TEMPLATES = {
      texto: {
        prefijo: "texto-demo",
        modo: "general",
        contenido: "Objetivo: redactar y pulir un documento claro y conciso sobre [TEMA].\\n\\nRol A: redacta el borrador inicial y aplica las mejoras en cada ronda.\\nRol B: actúa como editor exigente (claridad, estructura, tono y errores) y aprueba cuando esté listo para publicar."
      },
      codigo: {
        prefijo: "feature-demo",
        modo: "codigo",
        contenido: "Objetivo: auditar y mejorar [MÓDULO / REPO].\\n\\nRol A: audita el código, identifica problemas concretos y propone cambios exactos.\\nRol B: valida las propuestas, verifica que no rompan nada, implementa en una rama (nunca en main) y da el veredicto."
      },
      plan: {
        prefijo: "plan-demo",
        modo: "general",
        contenido: "Objetivo: evaluar la viabilidad y riesgos de [IDEA / PROYECTO].\\n\\nRol A: elabora la propuesta con pasos, costes y beneficios.\\nRol B: busca puntos débiles, supuestos falsos y riesgos, pidiendo ajustes hasta tener un plan sólido."
      }
    };

    async function rpcCall(method, params = {}) {
      const res = await fetch("/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + token
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params })
      });
      const data = await res.json();
      if (res.status === 401 || data?.error?.code === -32001) {
        throw new Error("Token inválido o no autorizado.");
      }
      if (data.error) throw new Error(data.error.message || "Error RPC");
      return data.result;
    }

    async function toolCall(name, args = {}) {
      const result = await rpcCall("tools/call", { name, arguments: args });
      const text = result?.content?.[0]?.text || "";
      if (result?.isError) throw new Error(text || "Error en herramienta " + name);
      return text;
    }

    function showError(el, msg) {
      if (!msg) { el.classList.add("hidden"); el.textContent = ""; return; }
      el.textContent = msg;
      el.classList.remove("hidden");
    }

    function statusClass(estado) {
      if (estado === "aprobado" || estado === "consenso") return "ok";
      if (estado === "cambios" || estado === "pendiente" || estado === "abierta") return "warn";
      if (estado === "rechazado" || estado === "cerrada") return "err";
      return "";
    }

    function buildPrompt(role) {
      if (!currentDetail) return "";
      const s = currentDetail.sesion;
      const url = window.location.origin;
      const ritmo = $("ritmoSelect").value;
      const lines = [
        \`Eres el agente \${role} de la Asamblea. Conecta el MCP "asamblea" (\${url}, cabecera Authorization: Bearer \${token}).\`,
        \`Llama primero a "instrucciones" (modo: '\${s.modo}') y luego a "estado_sesion" con el prefijo '\${s.prefijo}'.\`,
        "Sigue las reglas de turnos y consenso."
      ];
      if (ritmo === "manual") {
        lines.push("Modo por turnos manual: haz solo tu paso actual y detente; yo te avisaré cuando vuelva a ser tu turno.");
      } else {
        lines.push("Modo automático: espera los tiempos pactados (cada 2 min, máx. 10 min por turno) hasta llegar a consenso.");
      }
      if (s.modo === "codigo") {
        lines.push("Solo B crea la rama y hace push (nunca a main). A solo audita y propone.");
        if (role === "B" && $("pushPermCheck").checked) {
          lines.push("Puedes hacer push a la rama (nunca a main).");
        }
      } else if (role === "A") {
        lines.push("A solo audita y propone, dedicado a esta sesión.");
      }
      return lines.join("\\n");
    }

    function updatePromptPreviews() {
      if (!currentDetail) return;
      const isCode = currentDetail.sesion.modo === "codigo";
      $("pushPermWrap").classList.toggle("hidden", !isCode);
      $("previewA").textContent = buildPrompt("A");
      $("previewB").textContent = buildPrompt("B");
      $("previewMcp").textContent = JSON.stringify({
        mcpServers: {
          asamblea: {
            url: window.location.origin,
            headers: { Authorization: "Bearer " + token }
          }
        }
      }, null, 2);
    }

    async function copyText(text, btn) {
      await navigator.clipboard.writeText(text);
      const prev = btn.textContent;
      btn.textContent = "Copiado ✓";
      setTimeout(() => { btn.textContent = prev; }, 1600);
    }

    async function loadSessions() {
      showError($("globalError"), "");
      try {
        const raw = await toolCall("listar_sesiones", { limite: 50 });
        const list = $("sessionList");
        list.innerHTML = "";
        if (raw.startsWith("No hay sesiones")) {
          list.innerHTML = '<div class="hint" style="padding:8px">Todavía no hay sesiones.</div>';
          return;
        }
        const rows = JSON.parse(raw);
        for (const s of rows) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "session-item" + (s.prefijo === currentPrefijo ? " active" : "");
          btn.innerHTML = "";

          const top = document.createElement("div");
          top.className = "session-item-top";
          const name = document.createElement("strong");
          name.textContent = s.prefijo;
          const badge = document.createElement("span");
          badge.className = "pill " + statusClass(s.estado);
          badge.textContent = s.estado;
          top.append(name, badge);

          const meta = document.createElement("div");
          meta.className = "session-item-meta";
          meta.textContent = s.modo + " · " + s.updated_at;

          btn.append(top, meta);
          btn.addEventListener("click", () => selectSession(s.prefijo));
          list.append(btn);
        }
      } catch (e) {
        showError($("globalError"), e.message);
      }
    }

    async function selectSession(prefijo) {
      currentPrefijo = prefijo;
      $("createView").classList.add("hidden");
      $("emptyState").classList.add("hidden");
      $("detailView").classList.remove("hidden");
      showError($("globalError"), "");

      try {
        const raw = await toolCall("estado_sesion", { prefijo, incluir_contenido: true });
        currentDetail = JSON.parse(raw);
        renderDetail();
        loadSessions();
      } catch (e) {
        showError($("globalError"), e.message);
      }
    }

    function renderDetail() {
      const d = currentDetail;
      const s = d.sesion;
      $("detailTitle").textContent = s.prefijo;
      $("detailModo").textContent = "modo: " + s.modo;
      $("detailEstado").textContent = s.estado;
      $("detailEstado").className = "pill " + statusClass(s.estado);

      $("detailTurno").textContent = d.turno_de === "ninguno" ? "Sin turno activo" : "Turno de " + d.turno_de;
      $("detailRonda").textContent = d.ronda_actual ? "Ronda " + d.ronda_actual : "Finalizada";
      $("detailTiempo").textContent = (d.minutos_transcurridos ?? 0) + " min";
      $("detailNextAction").textContent = d.siguiente_accion || d.motivo || "";
      $("detailEncargo").textContent = s.contenido;
      $("toggleCloseBtn").textContent = s.estado === "cerrada" ? "Reabrir sesión" : "Cerrar sesión";

      updatePromptPreviews();

      const timeline = $("timeline");
      timeline.innerHTML = "";
      if (!d.entregables || !d.entregables.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = "Aún no hay entregables. Copia el prompt del Agente A para iniciar la ronda 1.";
        timeline.append(empty);
        return;
      }

      for (const item of d.entregables) {
        const card = document.createElement("article");
        card.className = "entry";

        const head = document.createElement("div");
        head.className = "row between";
        const left = document.createElement("div");
        left.className = "row";
        const title = document.createElement("strong");
        title.textContent = item.clave;
        const badge = document.createElement("span");
        badge.className = "pill " + statusClass(item.estado);
        badge.textContent = item.estado;
        left.append(title, badge);

        const meta = document.createElement("span");
        meta.className = "hint";
        meta.style.margin = "0";
        meta.textContent = (item.autor ? "Por " + item.autor + " · " : "") + item.updated_at;
        head.append(left, meta);
        card.append(head);

        const body = document.createElement("div");
        body.className = "entry-body";
        body.textContent = item.contenido || "";
        card.append(body);

        if (item.revision_notas || item.revisor) {
          const rev = document.createElement("div");
          rev.className = "review-box";
          const revHead = document.createElement("strong");
          revHead.textContent = "Revisión" + (item.revisor ? " (" + item.revisor + ")" : "") + ": ";
          rev.append(revHead, document.createTextNode(item.revision_notas || "Sin notas adicionales."));
          card.append(rev);
        }

        timeline.append(card);
      }
    }

    async function enterApp() {
      await rpcCall("ping");
      localStorage.setItem(TOKEN_KEY, token);
      $("loginView").classList.add("hidden");
      $("appView").classList.remove("hidden");
      $("connStatus").classList.remove("hidden");
      $("logoutBtn").classList.remove("hidden");
      await loadSessions();
    }

    $("loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      showError($("loginError"), "");
      token = $("tokenInput").value.trim();
      try {
        await enterApp();
      } catch (err) {
        token = "";
        showError($("loginError"), err.message);
      }
    });

    $("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem(TOKEN_KEY);
      token = "";
      currentPrefijo = null;
      currentDetail = null;
      if (refreshTimer) clearInterval(refreshTimer);
      $("appView").classList.add("hidden");
      $("connStatus").classList.add("hidden");
      $("logoutBtn").classList.add("hidden");
      $("loginView").classList.remove("hidden");
      $("tokenInput").value = "";
    });

    $("newSessionBtn").addEventListener("click", () => {
      currentPrefijo = null;
      $("detailView").classList.add("hidden");
      $("emptyState").classList.add("hidden");
      $("createView").classList.remove("hidden");
      $("prefijoInput").focus();
    });

    $("cancelCreateBtn").addEventListener("click", () => {
      $("createView").classList.add("hidden");
      $("emptyState").classList.remove("hidden");
    });

    document.querySelectorAll("[data-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = TEMPLATES[btn.dataset.tpl];
        if (!t) return;
        $("prefijoInput").value = t.prefijo;
        $("modoInput").value = t.modo;
        $("contenidoInput").value = t.contenido;
      });
    });

    $("createForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      showError($("globalError"), "");
      const prefijo = $("prefijoInput").value.trim();
      const modo = $("modoInput").value;
      const contenido = $("contenidoInput").value.trim();
      try {
        await toolCall("guardar_sesion", { prefijo, modo, contenido, estado: "abierta", autor: "panel-web" });
        $("createForm").reset();
        await selectSession(prefijo);
      } catch (err) {
        showError($("globalError"), err.message);
      }
    });

    $("refreshListBtn").addEventListener("click", loadSessions);
    $("refreshDetailBtn").addEventListener("click", () => currentPrefijo && selectSession(currentPrefijo));
    $("ritmoSelect").addEventListener("change", updatePromptPreviews);
    $("pushPermCheck").addEventListener("change", updatePromptPreviews);
    $("copyABtn").addEventListener("click", () => copyText(buildPrompt("A"), $("copyABtn")));
    $("copyBBtn").addEventListener("click", () => copyText(buildPrompt("B"), $("copyBBtn")));

    $("toggleCloseBtn").addEventListener("click", async () => {
      if (!currentDetail) return;
      const s = currentDetail.sesion;
      const nextEstado = s.estado === "cerrada" ? "abierta" : "cerrada";
      try {
        await toolCall("guardar_sesion", {
          prefijo: s.prefijo,
          contenido: s.contenido,
          modo: s.modo,
          estado: nextEstado,
          autor: "panel-web"
        });
        await selectSession(s.prefijo);
      } catch (err) {
        showError($("globalError"), err.message);
      }
    });

    $("autoRefreshCheck").addEventListener("change", (e) => {
      if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
      if (e.target.checked) {
        refreshTimer = setInterval(() => {
          if (currentPrefijo) selectSession(currentPrefijo);
        }, 15000);
      }
    });

    if (token) {
      enterApp().catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        token = "";
      });
    }
  </script>
</body>
</html>`;
}
