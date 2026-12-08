// Panel web de Asamblea v2.5 servido por el propio Worker en GET /
// Layout clasico de 3 columnas: Sesiones (izq) | Hilo de conversacion limpio (centro) | Herramientas y moderacion (der)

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
  <title>Asamblea · Sala de control</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: light-dark(#f4f5f7, #0d1017);
      --surface: light-dark(#ffffff, #151923);
      --surface-2: light-dark(#f7f8fa, #1c2230);
      --surface-3: light-dark(#eef0f5, #242b3c);
      --border: light-dark(#e2e6ef, #2a3245);
      --text: light-dark(#141925, #eff2f8);
      --muted: light-dark(#5c6578, #94a0b8);
      --brand: light-dark(#2563eb, #60a5fa);
      --brand-hover: light-dark(#1d4ed8, #93c5fd);
      --brand-text: light-dark(#ffffff, #0b1120);
      --gold: light-dark(#9a6b16, #e8bc5c);
      --gold-bg: light-dark(#fef8e7, #2b2310);
      --gold-border: light-dark(#ebd08c, #5c481c);
      --mod: light-dark(#6d28d9, #c4b5fd);
      --mod-bg: light-dark(#f5f0ff, #221836);
      --mod-border: light-dark(#d8c4fc, #4c3575);
      --ok-bg: light-dark(#dcfce7, #113221);
      --ok-fg: light-dark(#166534, #86efac);
      --warn-bg: light-dark(#fef3c7, #382809);
      --warn-fg: light-dark(#92400e, #fcd34d);
      --err-bg: light-dark(#fee2e2, #3a1416);
      --err-fg: light-dark(#991b1b, #fca5a5);
      --info-bg: light-dark(#dbeafe, #142747);
      --info-fg: light-dark(#1e40af, #93c5fd);
      --shadow: light-dark(0 1px 3px rgba(15,23,42,.06), 0 1px 4px rgba(0,0,0,.35));
      --shadow-lg: light-dark(0 12px 32px rgba(15,23,42,.1), 0 12px 32px rgba(0,0,0,.5));
      --radius: 12px;
      --radius-sm: 8px;
      accent-color: var(--brand);
    }

    * { box-sizing: border-box; }
    html, body { height: 100%; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
      display: flex;
      flex-direction: column;
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 18px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      flex-shrink: 0;
    }

    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 1.02rem; letter-spacing: -.01em; }
    .brand-icon { width: 30px; height: 30px; border-radius: 7px; object-fit: cover; box-shadow: var(--shadow); }
    .login-icon { width: 72px; height: 72px; border-radius: 16px; object-fit: cover; margin: 0 auto 14px; display: block; box-shadow: var(--shadow-lg); }

    .pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 0.74rem;
      font-weight: 600;
      background: var(--surface-3);
      color: var(--muted);
      white-space: nowrap;
    }
    .pill.ok { background: var(--ok-bg); color: var(--ok-fg); }
    .pill.warn { background: var(--warn-bg); color: var(--warn-fg); }
    .pill.err { background: var(--err-bg); color: var(--err-fg); }
    .pill.info { background: var(--info-bg); color: var(--info-fg); }
    .pill.gold { background: var(--gold-bg); color: var(--gold); border: 1px solid var(--gold-border); }
    .pill.mod { background: var(--mod-bg); color: var(--mod); border: 1px solid var(--mod-border); }

    button, input, textarea, select { font: inherit; color: inherit; }

    button {
      cursor: pointer;
      border: 1px solid var(--border);
      background: var(--surface);
      padding: 7px 12px;
      border-radius: var(--radius-sm);
      font-weight: 600;
      font-size: 0.85rem;
      transition: background .15s, border-color .15s, transform .08s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    button:hover { background: var(--surface-2); }
    button:active { transform: translateY(1px); }
    button.primary { background: var(--brand); color: var(--brand-text); border-color: transparent; }
    button.primary:hover { background: var(--brand-hover); }
    button.gold-btn { background: var(--gold-bg); color: var(--gold); border-color: var(--gold-border); }
    button.mod-btn { background: var(--mod-bg); color: var(--mod); border-color: var(--mod-border); }
    button.ghost { background: transparent; border-color: transparent; color: var(--muted); }
    button.ghost:hover { background: var(--surface-3); color: var(--text); }
    button.sm { padding: 5px 10px; font-size: 0.8rem; border-radius: 7px; }
    button.xs { padding: 3px 8px; font-size: 0.74rem; border-radius: 6px; }
    button.full { width: 100%; }

    input, textarea, select {
      width: 100%;
      padding: 8px 11px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 0.88rem;
    }
    input:focus, textarea:focus, select:focus { outline: 2px solid var(--brand); outline-offset: -1px; }
    textarea { min-height: 88px; resize: vertical; }
    label { display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 4px; }
    .field { margin-bottom: 12px; }
    .hint { font-size: 0.78rem; color: var(--muted); margin-top: 4px; }

    /* Login */
    .login-wrap {
      max-width: 460px;
      margin: 56px auto;
      padding: 30px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      box-shadow: var(--shadow-lg);
    }
    .login-wrap h1 { margin: 0 0 6px; font-size: 1.4rem; text-align: center; }
    .login-sub { margin: 0 0 20px; color: var(--muted); font-size: 0.9rem; text-align: center; }
    .steps-mini { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 20px; }
    .step-chip {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 9px 7px;
      text-align: center;
      font-size: 0.75rem;
      color: var(--muted);
    }
    .step-chip strong { display: block; color: var(--text); font-size: 0.8rem; margin-bottom: 2px; }

    /* 3-Column App Shell */
    .app-shell {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: 248px minmax(0, 1fr) 330px;
    }
    @media (max-width: 1120px) {
      .app-shell { grid-template-columns: 220px minmax(0, 1fr) 300px; }
    }
    @media (max-width: 900px) {
      html, body { height: auto; }
      .app-shell { grid-template-columns: 1fr; }
      .sidebar-left, .sidebar-right { border: none; border-bottom: 1px solid var(--border); overflow: visible; }
      .center-pane { overflow: visible; }
    }

    .sidebar-left {
      background: var(--surface);
      border-right: 1px solid var(--border);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      overflow-y: auto;
    }

    .center-pane {
      background: var(--bg);
      overflow-y: auto;
      display: flex;
      flex-direction: column;
    }

    .center-topbar {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 12px 22px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .center-body {
      padding: 20px 24px 36px;
      max-width: 860px;
      width: 100%;
      margin: 0 auto;
    }

    .sidebar-right {
      background: var(--surface);
      border-left: 1px solid var(--border);
      padding: 16px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .tool-section {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .tool-section.gold { background: var(--gold-bg); border-color: var(--gold-border); }
    .tool-section.mod { background: var(--mod-bg); border-color: var(--mod-border); }
    .tool-title {
      font-size: 0.74rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .05em;
      color: var(--muted);
      margin: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .tool-section.gold .tool-title { color: var(--gold); }
    .tool-section.mod .tool-title { color: var(--mod); }

    .stat-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 0;
      border-bottom: 1px solid var(--border);
      font-size: 0.85rem;
    }
    .stat-row:last-of-type { border-bottom: none; padding-bottom: 0; }
    .stat-label { color: var(--muted); font-size: 0.82rem; }
    .stat-val { font-weight: 700; font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; gap: 6px; }

    .session-list { display: flex; flex-direction: column; gap: 4px; }
    .session-item {
      text-align: left;
      width: 100%;
      padding: 9px 11px;
      border-radius: 9px;
      border: 1px solid transparent;
      background: transparent;
      display: flex;
      flex-direction: column;
      gap: 3px;
      align-items: stretch;
    }
    .session-item:hover { background: var(--surface-2); }
    .session-item.active { background: var(--brand); color: var(--brand-text); }
    .session-item.active .session-item-meta { color: var(--brand-text); opacity: 0.85; }
    .session-item.active .pill { background: rgba(255,255,255,.22); color: var(--brand-text); border-color: transparent; }
    .session-item-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; width: 100%; }
    .session-item-meta { font-size: 0.74rem; color: var(--muted); }

    /* Conversation thread cards */
    .encargo-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 14px 16px;
      margin-bottom: 16px;
      box-shadow: var(--shadow);
    }
    .encargo-text {
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 0.9rem;
      margin-top: 8px;
      color: var(--text);
    }

    .next-callout {
      padding: 9px 13px;
      border-radius: 9px;
      background: var(--info-bg);
      color: var(--info-fg);
      font-size: 0.84rem;
      font-weight: 600;
      margin-bottom: 14px;
    }

    .timeline { display: flex; flex-direction: column; gap: 14px; }
    .entry {
      border: 1px solid var(--border);
      border-left: 4px solid var(--brand);
      border-radius: var(--radius);
      padding: 16px 18px;
      background: var(--surface);
      box-shadow: var(--shadow);
    }
    .entry.entry-mod { border-left-color: var(--mod); background: var(--mod-bg); border-color: var(--mod-border); }
    .entry.entry-judge { border-left-color: var(--gold); background: var(--gold-bg); border-color: var(--gold-border); }
    .entry.entry-final { border-left-color: var(--ok-fg); }

    .entry-body {
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 0.92rem;
      margin: 10px 0 0;
      line-height: 1.58;
    }

    .review-box {
      margin-top: 12px;
      padding: 11px 14px;
      border-left: 3px solid var(--brand);
      background: var(--surface-2);
      border-radius: 0 9px 9px 0;
      font-size: 0.89rem;
      white-space: pre-wrap;
    }

    /* Create form */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px 22px;
      box-shadow: var(--shadow);
    }
    .card h2 { margin: 0 0 8px; font-size: 1.2rem; }
    .tpl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 14px; }
    @media (max-width: 680px) { .tpl-grid { grid-template-columns: 1fr; } }
    .tpl-btn { flex-direction: column; align-items: flex-start; text-align: left; padding: 10px 12px; background: var(--surface-2); gap: 2px; }
    .tpl-btn span { font-size: 0.76rem; color: var(--muted); font-weight: 400; }

    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .between { justify-content: space-between; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }

    pre.code {
      white-space: pre-wrap;
      word-break: break-word;
      background: var(--surface);
      border: 1px solid var(--border);
      padding: 10px;
      border-radius: 8px;
      font-size: 0.76rem;
      margin: 6px 0 0;
      max-height: 180px;
      overflow: auto;
    }

    details summary { cursor: pointer; font-size: 0.82rem; font-weight: 600; color: var(--muted); }
    .error-msg { color: var(--err-fg); background: var(--err-bg); padding: 10px 12px; border-radius: 8px; font-size: 0.85rem; margin-bottom: 12px; }
    .empty { color: var(--muted); font-size: 0.92rem; padding: 48px 16px; text-align: center; }
    .hidden { display: none !important; }
    .check-inline { display: inline-flex; align-items: center; gap: 6px; font-size: 0.82rem; font-weight: 500; margin: 0; }
    .check-inline input { width: auto; }

    /* Bottom status bar */
    footer.statusbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 6px 16px;
      background: var(--surface);
      border-top: 1px solid var(--border);
      font-size: 0.76rem;
      color: var(--muted);
      flex-shrink: 0;
    }

    .toast {
      position: fixed;
      right: 20px;
      bottom: 36px;
      background: var(--text);
      color: var(--bg);
      padding: 10px 16px;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 600;
      box-shadow: var(--shadow-lg);
      opacity: 0;
      transform: translateY(8px);
      pointer-events: none;
      transition: opacity .2s, transform .2s;
      z-index: 50;
    }
    .toast.show { opacity: 1; transform: translateY(0); }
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
      <span id="connStatus" class="pill ok hidden">Conectado</span>
      <button id="logoutBtn" class="sm ghost hidden" type="button">Cambiar token</button>
    </div>
  </header>

  <section id="loginView" class="login-wrap">
    <img src="${ICON_DATA_URI}" alt="Asamblea" class="login-icon" />
    <h1>Sala de control de Asamblea</h1>
    <p class="login-sub">Dos agentes debaten en el centro; tú controlas tiempos, prompts, moderación y Tribunal desde la barra derecha.</p>
    <div class="steps-mini">
      <div class="step-chip"><strong>1. Encargo</strong>Crea la sesión</div>
      <div class="step-chip"><strong>2. A y B</strong>Copia los prompts</div>
      <div class="step-chip"><strong>3. Control</strong>Modera o llama al Juez</div>
    </div>
    <div id="loginError" class="error-msg hidden" role="alert"></div>
    <form id="loginForm">
      <div class="field">
        <label for="tokenInput">Token de acceso</label>
        <input id="tokenInput" type="password" required placeholder="Pega tu TOKEN del Worker" autocomplete="current-password" />
      </div>
      <button class="primary full" type="submit">Entrar a la sala</button>
    </form>
  </section>

  <div id="appView" class="app-shell hidden">
    <!-- Columna izquierda: sesiones -->
    <aside class="sidebar-left">
      <button id="newSessionBtn" class="primary full" type="button">+ Nueva sesión</button>
      <input id="searchInput" type="search" placeholder="Filtrar sesiones..." aria-label="Filtrar sesiones" />
      <div class="row between">
        <span style="font-size:0.74rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.05em">Sesiones</span>
        <button id="refreshListBtn" class="xs ghost" type="button">Actualizar</button>
      </div>
      <div id="sessionList" class="session-list"></div>
    </aside>

    <!-- Columna central: hilo puro de la conversación -->
    <main class="center-pane">
      <div id="centerTopbar" class="center-topbar hidden">
        <div class="row">
          <h2 id="detailTitle" style="margin:0;font-size:1.1rem"></h2>
          <span id="detailModo" class="pill"></span>
          <span id="detailEstado" class="pill"></span>
        </div>
        <span id="entryCount" class="pill">0 entradas</span>
      </div>

      <div class="center-body">
        <div id="globalError" class="error-msg hidden" role="alert"></div>

        <section id="createView" class="card hidden">
          <h2>Crear nueva sesión</h2>
          <p class="hint" style="margin:0 0 12px">Elige una plantilla rápida o describe libremente el encargo.</p>
          <div class="tpl-grid">
            <button type="button" class="tpl-btn" data-tpl="texto">
              <strong>Redactar / mejorar texto</strong>
              <span>A redacta, B edita con exigencia.</span>
            </button>
            <button type="button" class="tpl-btn" data-tpl="codigo">
              <strong>Revisar código con Git</strong>
              <span>A audita, B revisa e implementa.</span>
            </button>
            <button type="button" class="tpl-btn" data-tpl="plan">
              <strong>Analizar idea o plan</strong>
              <span>A propone, B busca riesgos.</span>
            </button>
          </div>
          <form id="createForm">
            <div class="grid-2">
              <div class="field">
                <label for="prefijoInput">Prefijo (nombre corto)</label>
                <input id="prefijoInput" required placeholder="ej. propuesta-web" pattern="[a-zA-Z0-9_-]+" />
              </div>
              <div class="field">
                <label for="modoInput">Modo de reglas</label>
                <select id="modoInput">
                  <option value="general">General (redacción, diseño, análisis)</option>
                  <option value="codigo">Código con Git (ramas/push solo B)</option>
                </select>
              </div>
            </div>
            <div class="field">
              <label for="contenidoInput">Qué tienen que hacer A y B</label>
              <textarea id="contenidoInput" required placeholder="Describe el objetivo, criterios de calidad y el rol de cada agente..."></textarea>
            </div>
            <details style="margin-bottom:14px">
              <summary>Límites iniciales (5 rondas · 60 min · 10 min/turno)</summary>
              <div class="grid-3" style="margin-top:8px">
                <div class="field" style="margin:0">
                  <label for="maxRondasInput">Máx. rondas</label>
                  <input id="maxRondasInput" type="number" min="1" max="50" value="5" />
                </div>
                <div class="field" style="margin:0">
                  <label for="maxMinInput">Tiempo (min)</label>
                  <input id="maxMinInput" type="number" min="5" max="1440" value="60" />
                </div>
                <div class="field" style="margin:0">
                  <label for="esperaInput">Espera (min)</label>
                  <input id="esperaInput" type="number" min="1" max="120" value="10" />
                </div>
              </div>
            </details>
            <div class="row">
              <button class="primary" type="submit">Crear sesión</button>
              <button id="cancelCreateBtn" type="button" class="ghost">Cancelar</button>
            </div>
          </form>
        </section>

        <section id="threadView" class="hidden">
          <div id="detailNextAction" class="next-callout"></div>
          <div class="encargo-card">
            <details open>
              <summary>Encargo de la sesión</summary>
              <div id="detailEncargo" class="encargo-text"></div>
            </details>
          </div>
          <div id="timeline" class="timeline"></div>
        </section>

        <div id="emptyState" class="empty">
          Selecciona una sesión a la izquierda o pulsa <strong>+ Nueva sesión</strong> para empezar.
        </div>
      </div>
    </main>

    <!-- Columna derecha: herramientas, límites, prompts y moderación -->
    <aside class="sidebar-right">
      <div id="toolsPlaceholder" class="empty" style="padding:36px 12px">
        Selecciona una sesión para ver sus controles, prompts y herramientas de moderación.
      </div>

      <div id="toolsPanel" class="hidden" style="display:flex;flex-direction:column;gap:14px">
        <!-- Estado y límites -->
        <section class="tool-section">
          <h3 class="tool-title">
            <span>Control de sesión</span>
            <button id="refreshDetailBtn" class="xs ghost" type="button">Actualizar</button>
          </h3>
          <div>
            <div class="stat-row">
              <span class="stat-label">Turno actual</span>
              <span id="detailTurno" class="stat-val">—</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Rondas</span>
              <span class="stat-val">
                <span id="detailRonda">—</span>
                <button id="addRoundsBtn" class="xs" type="button" title="Añadir 2 rondas">+2</button>
              </span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Tiempo total</span>
              <span class="stat-val">
                <span id="detailTiempo">—</span>
                <button id="addTimeBtn" class="xs" type="button" title="Ampliar 30 min">+30m</button>
              </span>
            </div>
            <div class="stat-row">
              <span class="stat-label">Espera turno</span>
              <span class="stat-val">
                <span id="detailEspera">—</span>
                <button id="addWaitBtn" class="xs" type="button" title="Ampliar 5 min">+5m</button>
              </span>
            </div>
          </div>
          <div class="row between" style="margin-top:4px">
            <label class="check-inline">
              <input id="autoRefreshCheck" type="checkbox" />
              Auto (15s)
            </label>
            <button id="toggleCloseBtn" class="sm" type="button">Cerrar sesión</button>
          </div>
        </section>

        <!-- Prompts de Agentes y Tribunal -->
        <section id="agentsSection" class="tool-section">
          <h3 class="tool-title"><span>Agentes y Tribunal</span></h3>
          <select id="ritmoSelect" aria-label="Ritmo de turnos" style="font-size:0.82rem;padding:6px 9px">
            <option value="manual">Por turnos (tú dices "tu turno")</option>
            <option value="auto">Automático (esperan solos)</option>
          </select>
          <label id="pushPermWrap" class="check-inline hidden">
            <input id="pushPermCheck" type="checkbox" />
            B puede hacer push sin preguntar
          </label>
          <button id="copyABtn" class="primary full sm" type="button">Copiar prompt · Agente A</button>
          <button id="copyBBtn" class="primary full sm" type="button">Copiar prompt · Agente B</button>
          <button id="copyCBtn" class="gold-btn full sm" type="button">Convocar Tribunal · Juez C</button>
          <p id="judgeHint" class="hint hidden" style="margin:0;color:var(--gold);font-weight:600">
            Límite alcanzado o Tribunal activo: convoca al Juez C para dictar un laudo.
          </p>
          <details>
            <summary>Ver prompts y JSON MCP</summary>
            <p class="hint"><strong>Agente A</strong></p>
            <pre id="previewA" class="code"></pre>
            <p class="hint"><strong>Agente B</strong></p>
            <pre id="previewB" class="code"></pre>
            <p class="hint"><strong>Juez C (Tribunal)</strong></p>
            <pre id="previewC" class="code"></pre>
            <p class="hint"><strong>Configuración MCP</strong></p>
            <pre id="previewMcp" class="code"></pre>
          </details>
        </section>

        <!-- Intervención del moderador -->
        <section class="tool-section mod">
          <h3 class="tool-title"><span>Intervenir como moderador</span></h3>
          <form id="interveneForm">
            <div class="field" style="margin-bottom:8px">
              <textarea id="interveneInput" style="min-height:76px;font-size:0.85rem" required placeholder="Envía una idea, aclaración o cambio de rumbo a los agentes..."></textarea>
            </div>
            <button class="mod-btn full sm" type="submit">Enviar indicación</button>
          </form>
        </section>
      </div>
    </aside>
  </div>

  <footer id="statusBar" class="statusbar hidden">
    <span id="statusSummary">0 sesiones</span>
    <span>Asamblea v${version}</span>
  </footer>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script>
    const TOKEN_KEY = "asamblea_token";
    let token = localStorage.getItem(TOKEN_KEY) || "";
    let allSessions = [];
    let currentPrefijo = null;
    let currentDetail = null;
    let refreshTimer = null;
    let toastTimer = null;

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

    const DECISION_LABELS = {
      adoptar_A: "Adoptar propuesta de A",
      adoptar_B: "Adoptar criterio de B",
      sintesis: "Síntesis combinada",
      nueva_ronda: "Abrir nuevas rondas"
    };

    function showToast(msg) {
      const el = $("toast");
      el.textContent = msg;
      el.classList.add("show");
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
    }

    async function rpcCall(method, params = {}) {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
        body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method, params })
      });
      const data = await res.json();
      if (res.status === 401 || data?.error?.code === -32001) throw new Error("Token inválido o no autorizado.");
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
      if (estado === "tribunal" || estado === "laudo" || DECISION_LABELS[estado]) return "gold";
      if (estado === "indicacion") return "mod";
      if (estado === "cambios" || estado === "pendiente" || estado === "abierta") return "warn";
      if (estado === "rechazado" || estado === "cerrada") return "err";
      return "";
    }

    function buildPrompt(role) {
      if (!currentDetail) return "";
      const s = currentDetail.sesion;
      const url = window.location.origin;

      if (role === "C") {
        return [
          \`Eres el Juez (Agente C / Tribunal) de la Asamblea. Conecta el MCP "asamblea" (\${url}, cabecera Authorization: Bearer \${token}).\`,
          \`Llama primero a "instrucciones" (modo: 'juez') y luego a "estado_sesion" con el prefijo '\${s.prefijo}' e incluir_contenido: true.\`,
          "Lee el encargo, todas las rondas de A y B, sus revisiones y cualquier indicación del moderador.",
          "Emite una resolución clara, fundamentada e imparcial usando la herramienta 'dictar_laudo' (decision: 'adoptar_A', 'adoptar_B', 'sintesis' o 'nueva_ronda')."
        ].join("\\n");
      }

      const ritmo = $("ritmoSelect").value;
      const lines = [
        \`Eres el agente \${role} de la Asamblea. Conecta el MCP "asamblea" (\${url}, cabecera Authorization: Bearer \${token}).\`,
        \`Llama primero a "instrucciones" (modo: '\${s.modo}') y luego a "estado_sesion" con el prefijo '\${s.prefijo}'.\`,
        "Sigue las reglas de turnos, límites vigentes, indicaciones del moderador y consenso."
      ];
      if (ritmo === "manual") {
        lines.push("Modo por turnos manual: haz solo tu paso actual y detente; yo te avisaré cuando vuelva a ser tu turno.");
      } else {
        lines.push("Modo automático: espera los tiempos pactados en estado_sesion hasta llegar a consenso.");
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
      $("previewC").textContent = buildPrompt("C");
      $("previewMcp").textContent = JSON.stringify({
        mcpServers: {
          asamblea: {
            url: window.location.origin,
            headers: { Authorization: "Bearer " + token }
          }
        }
      }, null, 2);
    }

    function renderSessionList() {
      const q = ($("searchInput").value || "").trim().toLowerCase();
      const list = $("sessionList");
      list.innerHTML = "";
      const filtered = allSessions.filter((s) => !q || s.prefijo.toLowerCase().includes(q) || s.estado.toLowerCase().includes(q));
      const openCount = allSessions.filter((s) => s.estado === "abierta" || s.estado === "tribunal").length;
      $("statusSummary").textContent = allSessions.length + " sesiones · " + openCount + " activas";

      if (!filtered.length) {
        list.innerHTML = '<div class="hint" style="padding:8px">Sin sesiones que coincidan.</div>';
        return;
      }
      for (const s of filtered) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "session-item" + (s.prefijo === currentPrefijo ? " active" : "");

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
        meta.textContent = s.modo + " · " + (s.max_rondas || 5) + " rondas";

        btn.append(top, meta);
        btn.addEventListener("click", () => selectSession(s.prefijo));
        list.append(btn);
      }
    }

    async function loadSessions() {
      showError($("globalError"), "");
      try {
        const raw = await toolCall("listar_sesiones", { limite: 50 });
        allSessions = raw.startsWith("No hay sesiones") ? [] : JSON.parse(raw);
        renderSessionList();
      } catch (e) {
        showError($("globalError"), e.message);
      }
    }

    async function selectSession(prefijo) {
      currentPrefijo = prefijo;
      $("createView").classList.add("hidden");
      $("emptyState").classList.add("hidden");
      $("centerTopbar").classList.remove("hidden");
      $("threadView").classList.remove("hidden");
      $("toolsPlaceholder").classList.add("hidden");
      $("toolsPanel").classList.remove("hidden");
      showError($("globalError"), "");

      try {
        const raw = await toolCall("estado_sesion", { prefijo, incluir_contenido: true });
        currentDetail = JSON.parse(raw);
        renderDetail();
        renderSessionList();
      } catch (e) {
        showError($("globalError"), e.message);
      }
    }

    function renderDetail() {
      const d = currentDetail;
      const s = d.sesion;
      const lim = d.limites || { max_rondas: 5, max_minutos: 60, espera_turno_min: 10 };

      $("detailTitle").textContent = s.prefijo;
      $("detailModo").textContent = s.modo === "codigo" ? "Código Git" : "General";
      $("detailEstado").textContent = s.estado;
      $("detailEstado").className = "pill " + statusClass(s.estado);

      const turnoLabel = d.turno_de === "ninguno" ? "Finalizada" : (d.turno_de === "C" ? "Juez C" : "Agente " + d.turno_de);
      $("detailTurno").textContent = turnoLabel;
      $("detailRonda").textContent = (d.ronda_actual || 0) + " / " + lim.max_rondas;
      $("detailTiempo").textContent = (d.minutos_transcurridos ?? 0) + " / " + lim.max_minutos + " min";
      $("detailEspera").textContent = lim.espera_turno_min + " min";

      $("detailNextAction").textContent = d.siguiente_accion || "";
      $("detailEncargo").textContent = s.contenido;
      $("toggleCloseBtn").textContent = s.estado === "cerrada" ? "Reabrir" : "Cerrar";

      $("agentsSection").classList.toggle("gold", Boolean(d.sugerir_juez));
      $("judgeHint").classList.toggle("hidden", !d.sugerir_juez);

      updatePromptPreviews();

      const timeline = $("timeline");
      timeline.innerHTML = "";
      const items = d.entregables || [];
      $("entryCount").textContent = items.length + (items.length === 1 ? " entrada" : " entradas");

      if (!items.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = "Aún no hay rondas en esta conversación. Copia el prompt del Agente A en la barra derecha para empezar.";
        timeline.append(empty);
        return;
      }

      for (const item of items) {
        const card = document.createElement("article");
        const isMod = item.estado === "indicacion";
        const isJudge = item.clave.endsWith("-laudo") || Boolean(DECISION_LABELS[item.estado]);
        const isFinal = item.clave.endsWith("-final");
        card.className = "entry" + (isMod ? " entry-mod" : isJudge ? " entry-judge" : isFinal ? " entry-final" : "");

        const head = document.createElement("div");
        head.className = "row between";
        const left = document.createElement("div");
        left.className = "row";
        const title = document.createElement("strong");
        title.textContent = isMod ? "Indicación del moderador" : isJudge ? "Laudo del Tribunal (Juez C)" : item.clave;
        const badge = document.createElement("span");
        badge.className = "pill " + statusClass(item.estado);
        badge.textContent = isMod ? "Moderador" : (DECISION_LABELS[item.estado] || item.estado);
        left.append(title, badge);

        const meta = document.createElement("span");
        meta.className = "hint";
        meta.style.margin = "0";
        meta.textContent = (item.autor ? item.autor + " · " : "") + item.updated_at;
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

    async function adjustLimits(patch, toastMsg) {
      if (!currentDetail) return;
      showError($("globalError"), "");
      try {
        await toolCall("ajustar_sesion", { prefijo: currentDetail.sesion.prefijo, ...patch });
        await selectSession(currentDetail.sesion.prefijo);
        await loadSessions();
        showToast(toastMsg);
      } catch (err) {
        showError($("globalError"), err.message);
      }
    }

    async function summonJudgeAndCopy() {
      if (!currentDetail) return;
      try {
        if (currentDetail.sesion.estado !== "tribunal") {
          await toolCall("ajustar_sesion", { prefijo: currentDetail.sesion.prefijo, estado: "tribunal" });
          await selectSession(currentDetail.sesion.prefijo);
          await loadSessions();
        }
        await navigator.clipboard.writeText(buildPrompt("C"));
        showToast("Tribunal convocado · Prompt del Juez C copiado");
      } catch (err) {
        showError($("globalError"), err.message);
      }
    }

    async function enterApp() {
      await rpcCall("ping");
      localStorage.setItem(TOKEN_KEY, token);
      $("loginView").classList.add("hidden");
      $("appView").classList.remove("hidden");
      $("statusBar").classList.remove("hidden");
      $("connStatus").classList.remove("hidden");
      $("logoutBtn").classList.remove("hidden");
      await loadSessions();
      if (allSessions.length && !currentPrefijo) {
        await selectSession(allSessions[0].prefijo);
      }
    }

    $("loginForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      showError($("loginError"), "");
      token = $("tokenInput").value.trim();
      try { await enterApp(); } catch (err) { token = ""; showError($("loginError"), err.message); }
    });

    $("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem(TOKEN_KEY);
      token = "";
      currentPrefijo = null;
      currentDetail = null;
      if (refreshTimer) clearInterval(refreshTimer);
      $("appView").classList.add("hidden");
      $("statusBar").classList.add("hidden");
      $("connStatus").classList.add("hidden");
      $("logoutBtn").classList.add("hidden");
      $("loginView").classList.remove("hidden");
      $("tokenInput").value = "";
    });

    $("searchInput").addEventListener("input", renderSessionList);
    $("refreshListBtn").addEventListener("click", loadSessions);
    $("refreshDetailBtn").addEventListener("click", () => currentPrefijo && selectSession(currentPrefijo));
    $("ritmoSelect").addEventListener("change", updatePromptPreviews);
    $("pushPermCheck").addEventListener("change", updatePromptPreviews);

    $("newSessionBtn").addEventListener("click", () => {
      currentPrefijo = null;
      $("centerTopbar").classList.add("hidden");
      $("threadView").classList.add("hidden");
      $("emptyState").classList.add("hidden");
      $("toolsPanel").classList.add("hidden");
      $("toolsPlaceholder").classList.remove("hidden");
      $("createView").classList.remove("hidden");
      renderSessionList();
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
      const max_rondas = Number($("maxRondasInput").value) || 5;
      const max_minutos = Number($("maxMinInput").value) || 60;
      const espera_turno_min = Number($("esperaInput").value) || 10;
      try {
        await toolCall("guardar_sesion", { prefijo, modo, contenido, max_rondas, max_minutos, espera_turno_min, estado: "abierta", autor: "panel-web" });
        $("createForm").reset();
        await loadSessions();
        await selectSession(prefijo);
        showToast("Sesión '" + prefijo + "' creada");
      } catch (err) {
        showError($("globalError"), err.message);
      }
    });

    $("copyABtn").addEventListener("click", async () => {
      await navigator.clipboard.writeText(buildPrompt("A"));
      showToast("Prompt del Agente A copiado");
    });
    $("copyBBtn").addEventListener("click", async () => {
      await navigator.clipboard.writeText(buildPrompt("B"));
      showToast("Prompt del Agente B copiado");
    });
    $("copyCBtn").addEventListener("click", summonJudgeAndCopy);

    $("addRoundsBtn").addEventListener("click", () => {
      const next = Math.min((currentDetail?.limites?.max_rondas || 5) + 2, 50);
      adjustLimits({ max_rondas: next }, "+2 rondas añadidas (máx. " + next + ")");
    });
    $("addTimeBtn").addEventListener("click", () => {
      const next = Math.min((currentDetail?.limites?.max_minutos || 60) + 30, 1440);
      adjustLimits({ max_minutos: next }, "+30 min añadidos (máx. " + next + " min)");
    });
    $("addWaitBtn").addEventListener("click", () => {
      const next = Math.min((currentDetail?.limites?.espera_turno_min || 10) + 5, 120);
      adjustLimits({ espera_turno_min: next }, "+5 min de espera (" + next + " min)");
    });

    $("toggleCloseBtn").addEventListener("click", () => {
      if (!currentDetail) return;
      const nextEstado = currentDetail.sesion.estado === "cerrada" ? "abierta" : "cerrada";
      adjustLimits({ estado: nextEstado }, nextEstado === "cerrada" ? "Sesión cerrada" : "Sesión reabierta");
    });

    $("interveneForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!currentDetail) return;
      const mensaje = $("interveneInput").value.trim();
      if (!mensaje) return;
      showError($("globalError"), "");
      try {
        await toolCall("intervenir", { prefijo: currentDetail.sesion.prefijo, mensaje, autor: "moderador" });
        $("interveneInput").value = "";
        await selectSession(currentDetail.sesion.prefijo);
        showToast("Indicación enviada a los agentes");
      } catch (err) {
        showError($("globalError"), err.message);
      }
    });

    $("autoRefreshCheck").addEventListener("change", (e) => {
      if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = null; }
      if (e.target.checked) {
        refreshTimer = setInterval(() => { if (currentPrefijo) selectSession(currentPrefijo); }, 15000);
      }
    });

    if (token) {
      enterApp().catch(() => { localStorage.removeItem(TOKEN_KEY); token = ""; });
    }
  </script>
</body>
</html>`;
}
