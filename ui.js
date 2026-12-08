// Panel web de Asamblea v2.5 servido por el propio Worker en GET /
// Cero dependencias externas: HTML semantico + CSS moderno (light-dark) + JS vanilla contra el endpoint MCP.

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
      --brand: light-dark(#1d4ed8, #60a5fa);
      --brand-hover: light-dark(#1e40af, #93c5fd);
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
      --radius: 14px;
      --radius-sm: 9px;
      accent-color: var(--brand);
    }

    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 22px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 20;
    }

    .brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 1.05rem; letter-spacing: -.01em; }
    .brand-icon { width: 32px; height: 32px; border-radius: 8px; object-fit: cover; box-shadow: var(--shadow); }
    .login-icon { width: 76px; height: 76px; border-radius: 18px; object-fit: cover; margin: 0 auto 14px; display: block; box-shadow: var(--shadow-lg); }

    .pill {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.76rem;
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
      padding: 8px 14px;
      border-radius: var(--radius-sm);
      font-weight: 600;
      font-size: 0.88rem;
      transition: background .15s, border-color .15s, transform .08s;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
    button:hover { background: var(--surface-2); }
    button:active { transform: translateY(1px); }
    button.primary {
      background: var(--brand);
      color: var(--brand-text);
      border-color: transparent;
    }
    button.primary:hover { background: var(--brand-hover); }
    button.gold-btn {
      background: var(--gold-bg);
      color: var(--gold);
      border-color: var(--gold-border);
    }
    button.gold-btn:hover { filter: brightness(0.97); }
    button.mod-btn {
      background: var(--mod-bg);
      color: var(--mod);
      border-color: var(--mod-border);
    }
    button.ghost { background: transparent; border-color: transparent; color: var(--muted); }
    button.ghost:hover { background: var(--surface-3); color: var(--text); }
    button.sm { padding: 5px 10px; font-size: 0.8rem; border-radius: 7px; }
    button.xs { padding: 3px 8px; font-size: 0.75rem; border-radius: 6px; }
    button:disabled { opacity: 0.5; cursor: not-allowed; }

    input, textarea, select {
      width: 100%;
      padding: 9px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--surface);
      font-size: 0.92rem;
    }
    input:focus, textarea:focus, select:focus {
      outline: 2px solid var(--brand);
      outline-offset: -1px;
    }
    textarea { min-height: 104px; resize: vertical; }
    label { display: block; font-size: 0.84rem; font-weight: 600; margin-bottom: 5px; }
    .field { margin-bottom: 14px; }
    .hint { font-size: 0.8rem; color: var(--muted); margin-top: 4px; }

    /* Login */
    .login-wrap {
      max-width: 480px;
      margin: 56px auto;
      padding: 32px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      box-shadow: var(--shadow-lg);
    }
    .login-wrap h1 { margin: 0 0 6px; font-size: 1.45rem; text-align: center; }
    .login-sub { margin: 0 0 22px; color: var(--muted); font-size: 0.93rem; text-align: center; }
    .steps-mini {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      margin-bottom: 22px;
    }
    .step-chip {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 8px;
      text-align: center;
      font-size: 0.76rem;
      color: var(--muted);
    }
    .step-chip strong { display: block; color: var(--text); font-size: 0.82rem; margin-bottom: 2px; }

    /* App shell */
    .layout {
      display: grid;
      grid-template-columns: 290px 1fr;
      min-height: calc(100vh - 57px);
    }
    @media (max-width: 860px) {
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
      padding: 11px 12px;
      border-radius: 10px;
      border: 1px solid transparent;
      background: transparent;
      display: flex;
      flex-direction: column;
      gap: 4px;
      align-items: stretch;
    }
    .session-item:hover { background: var(--surface-2); }
    .session-item.active { background: var(--surface-2); border-color: var(--brand); }
    .session-item-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; width: 100%; }
    .session-item-meta { font-size: 0.76rem; color: var(--muted); }

    main { padding: 24px; max-width: 1020px; width: 100%; margin: 0 auto; }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px 22px;
      margin-bottom: 16px;
      box-shadow: var(--shadow);
    }
    .card h2, .card h3 { margin: 0 0 10px; letter-spacing: -.01em; }
    .card-gold {
      background: var(--gold-bg);
      border-color: var(--gold-border);
    }
    .card-mod {
      background: var(--mod-bg);
      border-color: var(--mod-border);
    }

    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .between { justify-content: space-between; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin: 14px 0; }
    @media (max-width: 720px) {
      .kpi-grid, .grid-3, .grid-2 { grid-template-columns: 1fr; }
    }

    .kpi {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 11px;
      padding: 12px 14px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .kpi-label { font-size: 0.74rem; text-transform: uppercase; letter-spacing: .04em; color: var(--muted); font-weight: 700; }
    .kpi-value { font-size: 1.05rem; font-weight: 700; font-variant-numeric: tabular-nums; display: flex; align-items: center; justify-content: space-between; gap: 6px; }

    .agent-card {
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 10px;
    }
    .agent-card.judge { background: var(--gold-bg); border-color: var(--gold-border); }
    .agent-card h4 { margin: 0 0 3px; font-size: 0.94rem; }
    .agent-card p { margin: 0; font-size: 0.8rem; color: var(--muted); }

    .tpl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 16px; }
    @media (max-width: 680px) { .tpl-grid { grid-template-columns: 1fr; } }
    .tpl-btn {
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
      padding: 12px 14px;
      background: var(--surface-2);
      gap: 3px;
    }
    .tpl-btn span { font-size: 0.78rem; color: var(--muted); font-weight: 400; }

    .next-callout {
      padding: 11px 14px;
      border-radius: 10px;
      background: var(--info-bg);
      color: var(--info-fg);
      font-size: 0.88rem;
      font-weight: 600;
      margin-bottom: 12px;
    }

    .timeline { display: flex; flex-direction: column; gap: 12px; }
    .entry {
      border: 1px solid var(--border);
      border-left: 4px solid var(--brand);
      border-radius: 11px;
      padding: 15px 17px;
      background: var(--surface);
    }
    .entry.entry-mod { border-left-color: var(--mod); background: var(--mod-bg); border-color: var(--mod-border); }
    .entry.entry-judge { border-left-color: var(--gold); background: var(--gold-bg); border-color: var(--gold-border); }
    .entry.entry-final { border-left-color: var(--ok-fg); }

    .entry-body {
      white-space: pre-wrap;
      word-break: break-word;
      font-size: 0.92rem;
      margin: 10px 0 0;
      padding: 12px 14px;
      border-radius: 9px;
      background: var(--surface-2);
      border: 1px solid var(--border);
    }
    .entry-mod .entry-body, .entry-judge .entry-body { background: var(--surface); }

    .review-box {
      margin-top: 10px;
      padding: 11px 14px;
      border-left: 3px solid var(--brand);
      background: var(--surface-2);
      border-radius: 0 9px 9px 0;
      font-size: 0.89rem;
      white-space: pre-wrap;
    }

    pre.code {
      white-space: pre-wrap;
      word-break: break-word;
      background: var(--surface-2);
      border: 1px solid var(--border);
      padding: 12px;
      border-radius: 9px;
      font-size: 0.81rem;
      margin: 6px 0 0;
      overflow-x: auto;
    }

    details { margin-top: 10px; }
    summary { cursor: pointer; font-size: 0.85rem; font-weight: 600; color: var(--muted); }
    .error-msg { color: var(--err-fg); background: var(--err-bg); padding: 10px 14px; border-radius: 9px; font-size: 0.88rem; margin-bottom: 12px; }
    .empty { color: var(--muted); font-size: 0.93rem; padding: 32px 16px; text-align: center; }
    .hidden { display: none !important; }
    .check-inline { display: inline-flex; align-items: center; gap: 6px; font-size: 0.84rem; font-weight: 500; margin: 0; }
    .check-inline input { width: auto; }

    .toast {
      position: fixed;
      right: 20px;
      bottom: 20px;
      background: var(--text);
      color: var(--bg);
      padding: 10px 16px;
      border-radius: 10px;
      font-size: 0.86rem;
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
    <p class="login-sub">Pon a dos agentes a debatir y mejorar una propuesta por turnos, modera en directo y convoca al Juez si hace falta.</p>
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
      <button class="primary" type="submit" style="width:100%">Entrar a la sala</button>
    </form>
  </section>

  <div id="appView" class="layout hidden">
    <aside>
      <button id="newSessionBtn" class="primary" type="button">+ Nueva sesión</button>
      <input id="searchInput" type="search" placeholder="Filtrar sesiones..." aria-label="Filtrar sesiones" />
      <div class="row between">
        <span style="font-size:0.76rem;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.05em">Sesiones</span>
        <button id="refreshListBtn" class="xs ghost" type="button">Actualizar</button>
      </div>
      <div id="sessionList" class="session-list"></div>
    </aside>

    <main>
      <div id="globalError" class="error-msg hidden" role="alert"></div>

      <section id="createView" class="card hidden">
        <h2>Crear nueva sesión</h2>
        <p class="hint" style="margin:0 0 14px">Elige una plantilla rápida o describe libremente el objetivo.</p>
        <div class="tpl-grid">
          <button type="button" class="tpl-btn" data-tpl="texto">
            <strong>Redactar / mejorar texto</strong>
            <span>A redacta el borrador, B actúa como editor exigente.</span>
          </button>
          <button type="button" class="tpl-btn" data-tpl="codigo">
            <strong>Revisar código con Git</strong>
            <span>A audita y propone, B revisa e implementa en rama.</span>
          </button>
          <button type="button" class="tpl-btn" data-tpl="plan">
            <strong>Analizar idea o plan</strong>
            <span>A diseña el plan, B busca riesgos y puntos débiles.</span>
          </button>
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
            <label for="contenidoInput">Qué tienen que hacer A y B</label>
            <textarea id="contenidoInput" required placeholder="Describe el objetivo, criterios de calidad y el rol de cada agente..."></textarea>
          </div>
          <details style="margin-bottom:16px">
            <summary>Ajustar límites iniciales (por defecto: 5 rondas · 60 min · 10 min/turno)</summary>
            <div class="grid-3" style="margin-top:10px">
              <div class="field" style="margin:0">
                <label for="maxRondasInput">Máx. rondas</label>
                <input id="maxRondasInput" type="number" min="1" max="50" value="5" />
              </div>
              <div class="field" style="margin:0">
                <label for="maxMinInput">Tiempo máx. (min)</label>
                <input id="maxMinInput" type="number" min="5" max="1440" value="60" />
              </div>
              <div class="field" style="margin:0">
                <label for="esperaInput">Espera turno (min)</label>
                <input id="esperaInput" type="number" min="1" max="120" value="10" />
              </div>
            </div>
          </details>
          <div class="row">
            <button class="primary" type="submit">Crear sesión y generar prompts</button>
            <button id="cancelCreateBtn" type="button" class="ghost">Cancelar</button>
          </div>
        </form>
      </section>

      <section id="detailView" class="hidden">
        <div class="card">
          <div class="row between">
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

          <div class="kpi-grid">
            <div class="kpi">
              <span class="kpi-label">Turno actual</span>
              <div class="kpi-value"><span id="detailTurno">—</span></div>
            </div>
            <div class="kpi">
              <span class="kpi-label">Rondas</span>
              <div class="kpi-value">
                <span id="detailRonda">—</span>
                <button id="addRoundsBtn" class="xs" type="button" title="Añadir 2 rondas más">+2</button>
              </div>
            </div>
            <div class="kpi">
              <span class="kpi-label">Tiempo total</span>
              <div class="kpi-value">
                <span id="detailTiempo">—</span>
                <button id="addTimeBtn" class="xs" type="button" title="Ampliar 30 minutos">+30m</button>
              </div>
            </div>
            <div class="kpi">
              <span class="kpi-label">Espera por turno</span>
              <div class="kpi-value">
                <span id="detailEspera">—</span>
                <button id="addWaitBtn" class="xs" type="button" title="Ampliar 5 minutos de espera">+5m</button>
              </div>
            </div>
          </div>

          <div id="detailNextAction" class="next-callout"></div>

          <details open>
            <summary>Encargo de la sesión</summary>
            <div id="detailEncargo" class="entry-body"></div>
          </details>
        </div>

        <div id="judgeBanner" class="card card-gold hidden">
          <div class="row between">
            <div>
              <h3 style="margin:0 0 4px;color:var(--gold)">Tribunal disponible (Juez C)</h3>
              <p style="margin:0;font-size:0.88rem">A y B han llegado al límite o se ha convocado el Tribunal. Puedes ampliar rondas arriba o pasar el caso al <strong>Juez C</strong> para que lea todo y dicte un laudo.</p>
            </div>
            <button id="bannerJudgeBtn" class="gold-btn" type="button">Convocar y copiar prompt Juez C</button>
          </div>
        </div>

        <div class="card">
          <div class="row between" style="margin-bottom:12px">
            <div>
              <h3 style="margin:0">Conectar y arrancar agentes</h3>
              <p class="hint" style="margin:2px 0 0">Cada botón copia el prompt listo para pegar (ya lleva URL, token y prefijo).</p>
            </div>
            <div class="row">
              <select id="ritmoSelect" style="width:auto;padding:5px 10px;font-size:0.82rem" aria-label="Ritmo de turnos">
                <option value="manual">Por turnos (tú dices "tu turno")</option>
                <option value="auto">Automático (esperan solos)</option>
              </select>
              <label id="pushPermWrap" class="check-inline hidden">
                <input id="pushPermCheck" type="checkbox" />
                B hace push sin preguntar
              </label>
            </div>
          </div>

          <div class="grid-3">
            <div class="agent-card">
              <div>
                <h4>Agente A · Propone</h4>
                <p>Audita, redacta el borrador inicial y aplica mejoras en cada ronda.</p>
              </div>
              <button id="copyABtn" class="primary sm" type="button">Copiar prompt A</button>
            </div>
            <div class="agent-card">
              <div>
                <h4>Agente B · Revisa</h4>
                <p>Revisa cada informe, pide cambios o aprueba (e implementa en modo código).</p>
              </div>
              <button id="copyBBtn" class="primary sm" type="button">Copiar prompt B</button>
            </div>
            <div class="agent-card judge">
              <div>
                <h4>Juez C · Tribunal (opcional)</h4>
                <p>Entra solo si no hay consenso o quieres una sentencia final imparcial.</p>
              </div>
              <button id="copyCBtn" class="gold-btn sm" type="button">Convocar y copiar Juez C</button>
            </div>
          </div>

          <details>
            <summary>Ver texto de los prompts y configuración MCP (JSON)</summary>
            <p class="hint" style="margin-top:10px"><strong>Agente A</strong></p>
            <pre id="previewA" class="code"></pre>
            <p class="hint" style="margin-top:10px"><strong>Agente B</strong></p>
            <pre id="previewB" class="code"></pre>
            <p class="hint" style="margin-top:10px"><strong>Juez C (Tribunal)</strong></p>
            <pre id="previewC" class="code"></pre>
            <p class="hint" style="margin-top:10px"><strong>Configuración MCP (Claude / Cursor / VS Code)</strong></p>
            <pre id="previewMcp" class="code"></pre>
          </details>
        </div>

        <div class="card card-mod">
          <h3 style="margin:0 0 6px;color:var(--mod)">Intervenir como moderador</h3>
          <p class="hint" style="margin:0 0 10px">Envía una idea, aclaración o cambio de dirección. Los agentes la recibirán en <code>estado_sesion</code> en su próximo turno.</p>
          <form id="interveneForm">
            <div class="field" style="margin-bottom:10px">
              <textarea id="interveneInput" style="min-height:72px" required placeholder="Ej. Priorizad simplicidad frente a rendimiento; descartad la segunda alternativa..."></textarea>
            </div>
            <button class="mod-btn sm" type="submit">Enviar indicación a los agentes</button>
          </form>
        </div>

        <div class="card">
          <div class="row between" style="margin-bottom:12px">
            <h3 style="margin:0">Historial de la Asamblea</h3>
            <span id="entryCount" class="pill">0 entradas</span>
          </div>
          <div id="timeline" class="timeline"></div>
        </div>
      </section>

      <div id="emptyState" class="card empty">
        Selecciona una sesión en la izquierda o pulsa <strong>+ Nueva sesión</strong> para empezar.
      </div>
    </main>
  </div>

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
        meta.textContent = s.modo + " · " + (s.max_rondas || 5) + " rondas · " + s.updated_at;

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
      $("detailView").classList.remove("hidden");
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
      $("toggleCloseBtn").textContent = s.estado === "cerrada" ? "Reabrir sesión" : "Cerrar sesión";
      $("judgeBanner").classList.toggle("hidden", !d.sugerir_juez);

      updatePromptPreviews();

      const timeline = $("timeline");
      timeline.innerHTML = "";
      const items = d.entregables || [];
      $("entryCount").textContent = items.length + (items.length === 1 ? " entrada" : " entradas");

      if (!items.length) {
        const empty = document.createElement("div");
        empty.className = "empty";
        empty.textContent = "Aún no hay rondas. Copia el prompt del Agente A para iniciar el debate.";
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
      $("detailView").classList.add("hidden");
      $("emptyState").classList.add("hidden");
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
    $("bannerJudgeBtn").addEventListener("click", summonJudgeAndCopy);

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
      adjustLimits({ espera_turno_min: next }, "+5 min de espera por turno (" + next + " min)");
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
