// Asamblea v2.5 - Worker + D1. Buzon compartido de entregables entre agentes (A, B y Tribunal opcional C).
// Herramientas: instrucciones, listar_sesiones, sesion, estado_sesion, guardar_sesion, ajustar_sesion, dejar_entregable, leer_entregable, revisar, intervenir, dictar_laudo.
// Protocolo: MCP sobre HTTP (JSON-RPC 2.0): initialize, ping, tools/list, tools/call.
// Auth: cabecera "Authorization: Bearer <TOKEN>" (secreto TOKEN del Worker).

import { renderDashboardHtml } from "./ui.js";

const VERSION = "2.5.0";
const SUPPORTED_PROTOCOLS = ["2025-03-26", "2024-11-05"];
const MAX_BODY_BYTES = 512 * 1024; // 512 KB
const VALID_MODOS = ["general", "codigo"];
const VALID_ESTADOS = ["abierta", "consenso", "tribunal", "laudo", "cerrada"];
const VALID_DECISIONES = ["adoptar_A", "adoptar_B", "sintesis", "nueva_ronda"];

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, Mcp-Session-Id",
};

const REGLAS_BASE = [
  "REGLAS DE ITERACION DE LA ASAMBLEA (valen para cualquier sesion)",
  "",
  "1. La sesion (herramientas 'sesion' y 'estado_sesion') te da un prefijo, el modo ('general' o 'codigo'), los limites configurados y tu rol: A (audita y propone), B (revisa y valida/implementa) o C (Juez / Tribunal opcional).",
  "2. Rondas numeradas. Claves de entregables: prefijo-rN-informe (N = 1, 2, 3...) y prefijo-final al cerrar. Las revisiones NO crean una clave nueva: se guardan sobre prefijo-rN-informe con la herramienta 'revisar'.",
  "3. A deja prefijo-rN-informe con dejar_entregable. B lo lee con leer_entregable, lo revisa con revisar (veredicto: aprobado, cambios o rechazado) y deja sus notas.",
  "4. Si hay cambios, A lee la revision en prefijo-rN-informe, corrige y deja prefijo-r(N+1)-informe. Y asi sucesivamente.",
  "5. TURNOS: empieza A (deja r1-informe); B espera a ese informe; despues alternais, uno por turno. Antes de actuar, llama a estado_sesion para comprobar de quien es el turno y los limites vigentes. En modo automatico, si aun no te toca, espera y vuelve a mirar cada 2 minutos. En modo por turnos manual, haz solo tu paso actual y detente hasta que la persona responsable te de paso.",
  "5b. TIEMPOS Y RONDAS: respeta los limites de la sesion devueltos por estado_sesion (por defecto: 5 rondas, 60 minutos totales y 10 minutos de espera por turno; la persona moderadora puede ampliarlos en directo). Al alcanzarse un limite, para, deja prefijo-final explicando donde quedo y avisa a la persona responsable.",
  "6. PARAR cuando B da veredicto 'aprobado', o al alcanzar max_rondas, o si dos rondas seguidas no cambian nada, o por los limites de tiempo de 5b. Al parar, A deja prefijo-final con el resultado (o con el motivo de parar). No sigas iterando despues de parar.",
  "6b. APROBADO = CONSENSO: B da 'aprobado' solo si el ultimo informe cumple lo pedido y no tiene nada que cambiar; A lo confirma dejando prefijo-final con 'conforme' (o con sus objeciones, y entonces sigue otra ronda). Sin esa confirmacion de A no hay cierre por consenso.",
  "7. Quien pare avisa a la persona responsable en una linea. Nada se publica ni se da por definitivo sin su OK.",
  "8. DEDICACION: A es un agente dedicado a la Asamblea, sin ninguna otra tarea mientras dure la sesion.",
  "9. ESPERA: ambos esperan los tiempos pactados (5b) hasta llegar a consenso (6b); no cierran antes por impaciencia.",
  "10. INDICACIONES DEL MODERADOR: si estado_sesion incluye 'indicaciones_humano', leelas siempre antes de actuar e incorpora esas directrices en tu siguiente informe o revision.",
].join("\n");

const REGLAS_CODIGO = [
  "",
  "REGLAS ADICIONALES PARA SESIONES DE CODIGO CON GIT (modo = 'codigo')",
  "G1. RAMA Y PUSH: solo B crea la rama de trabajo y solo B hace push (nunca a main). A solo audita y revisa: deja informes con propuestas y no crea ramas ni hace push.",
  "G2. PERMISO DE PUSH: si el encargo dice 'puedes hacer push a la rama (nunca a main)', B hace push sin pedir permiso. Si no lo dice, B pide permiso a la persona responsable antes del push.",
  "G3. Nada se fusiona en main ni se publica sin el OK de la persona responsable.",
].join("\n");

const REGLAS_JUEZ = [
  "",
  "REGLAS DEL JUEZ / TRIBUNAL (Agente C - opcional)",
  "J1. El Juez C solo interviene cuando A y B han terminado, no llegan a consenso, o la persona moderadora lo convoca expresamente.",
  "J2. Llama a estado_sesion con incluir_contenido: true para leer el encargo, todas las rondas, revisiones e indicaciones del moderador.",
  "J3. Evalua los argumentos de A y B con imparcialidad y emite tu resolucion con la herramienta 'dictar_laudo' (decision: 'adoptar_A', 'adoptar_B', 'sintesis' o 'nueva_ronda').",
  "J4. El Juez no crea ramas ni hace push; su laudo sirve de guia definitiva para la persona responsable o para una nueva ronda si asi lo decide.",
].join("\n");

const TOOLS = [
  {
    name: "instrucciones",
    description:
      "Devuelve las reglas de iteracion de la Asamblea (rondas, claves, roles A/B/C, moderacion, cuando parar). Llamala SIEMPRE primero.",
    inputSchema: {
      type: "object",
      properties: {
        modo: {
          type: "string",
          enum: ["general", "codigo", "juez"],
          description: "Opcional. 'general', 'codigo' (incluye Git) o 'juez' (reglas del Tribunal C). Si se omite, devuelve todas.",
        },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "listar_sesiones",
    description: "Lista las sesiones guardadas mas recientes con su prefijo, modo, estado y limites.",
    inputSchema: {
      type: "object",
      properties: {
        limite: {
          type: "integer",
          description: "Numero maximo de sesiones a devolver (por defecto 20, maximo 50).",
        },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "sesion",
    description: "Lee la sesion guardada con un prefijo: que hay que hacer, modo, limites y estado.",
    inputSchema: {
      type: "object",
      properties: {
        prefijo: { type: "string", description: "Prefijo de la sesion (p.ej. demo)." },
      },
      required: ["prefijo"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "estado_sesion",
    description:
      "Devuelve un resumen completo de la sesion: encargo, limites vigentes, indicaciones del moderador, entregables, laudo del Juez C, ronda actual, turno y tiempo transcurrido.",
    inputSchema: {
      type: "object",
      properties: {
        prefijo: { type: "string", description: "Prefijo de la sesion (p.ej. demo)." },
        incluir_contenido: {
          type: "boolean",
          description: "Opcional. Si es true, incluye el texto completo y las notas de revision de cada entregable.",
        },
      },
      required: ["prefijo"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "guardar_sesion",
    description: "Guarda o actualiza la sesion de un prefijo. Solo la usa la persona responsable o su agente principal.",
    inputSchema: {
      type: "object",
      properties: {
        prefijo: { type: "string", description: "Identificador corto de la sesion (p.ej. demo)." },
        contenido: { type: "string", description: "Que hay que hacer y roles." },
        modo: {
          type: "string",
          enum: VALID_MODOS,
          description: "Tipo de sesion: 'general' (por defecto) o 'codigo' (incluye reglas de Git).",
        },
        estado: {
          type: "string",
          enum: VALID_ESTADOS,
          description: "Estado de la sesion (por defecto 'abierta').",
        },
        max_rondas: { type: "integer", description: "Maximo de rondas (por defecto 5, rango 1-50)." },
        max_minutos: { type: "integer", description: "Duracion maxima en minutos (por defecto 60, rango 5-1440)." },
        espera_turno_min: { type: "integer", description: "Espera maxima por turno en minutos (por defecto 10, rango 1-120)." },
        autor: { type: "string", description: "Quien crea o actualiza la sesion." },
      },
      required: ["prefijo", "contenido"],
    },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "ajustar_sesion",
    description:
      "Ajusta limites (max_rondas, max_minutos, espera_turno_min) o el estado ('abierta', 'tribunal', 'cerrada', etc.) de una sesion existente sin reescribir el encargo.",
    inputSchema: {
      type: "object",
      properties: {
        prefijo: { type: "string", description: "Prefijo de la sesion." },
        max_rondas: { type: "integer", description: "Nuevo maximo de rondas (1-50)." },
        max_minutos: { type: "integer", description: "Nueva duracion maxima en minutos (5-1440)." },
        espera_turno_min: { type: "integer", description: "Nueva espera maxima por turno en minutos (1-120)." },
        estado: { type: "string", enum: VALID_ESTADOS, description: "Nuevo estado de la sesion." },
      },
      required: ["prefijo"],
    },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "dejar_entregable",
    description: "Deja un entregable en el buzon para que el otro agente lo recoja. Antes de usarla, llama a instrucciones.",
    inputSchema: {
      type: "object",
      properties: {
        clave: { type: "string", description: "Nombre del entregable (p.ej. demo-r1-informe o demo-final)." },
        contenido: { type: "string", description: "Texto del entregable." },
        prefijo: { type: "string", description: "Opcional. Prefijo de la sesion; si se omite se deduce de la clave." },
        autor: { type: "string", description: "Quien lo deja (p.ej. A o B)." },
      },
      required: ["clave", "contenido"],
    },
    annotations: { readOnlyHint: false, idempotentHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "leer_entregable",
    description: "Lee el ultimo entregable guardado con una clave, con su estado y revision. Antes de usarla, llama a instrucciones.",
    inputSchema: {
      type: "object",
      properties: {
        clave: { type: "string", description: "Clave del entregable (p.ej. demo-r1-informe)." },
      },
      required: ["clave"],
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "revisar",
    description:
      "Marca un entregable (p.ej. prefijo-r1-informe) como aprobado, con cambios o rechazado, guardando las notas de la revision.",
    inputSchema: {
      type: "object",
      properties: {
        clave: { type: "string", description: "Clave del entregable a revisar (p.ej. demo-r1-informe)." },
        veredicto: {
          type: "string",
          enum: ["aprobado", "cambios", "rechazado"],
          description: "Resultado de la revision.",
        },
        notas: { type: "string", description: "Notas de la revision." },
        revisor: { type: "string", description: "Quien revisa (p.ej. B)." },
      },
      required: ["clave", "veredicto"],
    },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "intervenir",
    description:
      "Permite a la persona moderadora inyectar una idea, aclaracion o directriz en medio de una sesion para que A, B y C la tengan en cuenta.",
    inputSchema: {
      type: "object",
      properties: {
        prefijo: { type: "string", description: "Prefijo de la sesion." },
        mensaje: { type: "string", description: "Indicacion o idea del moderador." },
        autor: { type: "string", description: "Opcional. Nombre del moderador (por defecto 'moderador')." },
      },
      required: ["prefijo", "mensaje"],
    },
    annotations: { readOnlyHint: false, idempotentHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: "dictar_laudo",
    description:
      "Herramienta del Juez / Tribunal (Agente C). Emite la resolucion final tras leer todas las rondas de una sesion.",
    inputSchema: {
      type: "object",
      properties: {
        prefijo: { type: "string", description: "Prefijo de la sesion." },
        decision: {
          type: "string",
          enum: VALID_DECISIONES,
          description: "'adoptar_A', 'adoptar_B', 'sintesis' o 'nueva_ronda' (reabre la sesion con +2 rondas).",
        },
        resolucion: { type: "string", description: "Explicacion clara y fundamentada del laudo." },
        juez: { type: "string", description: "Opcional. Identificador del juez (por defecto 'Juez C')." },
      },
      required: ["prefijo", "decision", "resolucion"],
    },
    annotations: { readOnlyHint: false, idempotentHint: true, destructiveHint: false, openWorldHint: false },
  },
];

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return Response.json(body, { status, headers: { ...CORS_HEADERS, ...extraHeaders } });
}

function rpcResult(id, result) {
  return jsonResponse({ jsonrpc: "2.0", id: id ?? null, result }, 200);
}

function rpcError(id, code, message, status = 200, extraHeaders = {}) {
  return jsonResponse({ jsonrpc: "2.0", id: id ?? null, error: { code, message } }, status, extraHeaders);
}

function textResult(id, text, isError = false) {
  const result = { content: [{ type: "text", text }] };
  if (isError) result.isError = true;
  return rpcResult(id, result);
}

function clampInt(val, fallback, min, max) {
  if (val === undefined || val === null) return fallback;
  const n = Number(val);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

async function verifyToken(provided, expected) {
  const encoder = new TextEncoder();
  const [a, b] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expected)),
  ]);
  if (typeof crypto.subtle.timingSafeEqual === "function") {
    return crypto.subtle.timingSafeEqual(a, b);
  }
  const va = new Uint8Array(a);
  const vb = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

function inferPrefijo(clave) {
  const match = clave.match(/^(.+?)(?:-r\d+-informe|-final|-laudo|-intervencion-\d+)$/i);
  if (match) return match[1];
  const idx = clave.indexOf("-");
  return idx > 0 ? clave.slice(0, idx) : clave;
}

function parseUtcDate(sqliteDatetime) {
  if (!sqliteDatetime) return null;
  const iso = sqliteDatetime.includes("T") ? sqliteDatetime : sqliteDatetime.replace(" ", "T") + "Z";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function calcularEstadoTurno(sesion, entregables) {
  const maxRondas = Number(sesion.max_rondas) || 5;
  const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const informeRe = new RegExp("^" + escapeRegex(sesion.prefijo) + "-r(\\d+)-informe$");
  const finalKey = sesion.prefijo + "-final";
  const laudoKey = sesion.prefijo + "-laudo";

  let ultimoInforme = null;
  let maxRonda = 0;
  let finalRow = null;
  let laudoRow = null;

  for (const row of entregables) {
    if (row.clave === finalKey) finalRow = row;
    if (row.clave === laudoKey) laudoRow = row;
    const m = row.clave.match(informeRe);
    if (m) {
      const n = Number(m[1]);
      if (n >= maxRonda) {
        maxRonda = n;
        ultimoInforme = row;
      }
    }
  }

  if (sesion.estado === "tribunal") {
    return {
      ronda_actual: maxRonda,
      turno_de: "C",
      siguiente_accion: "Tribunal convocado: el Juez C debe revisar las rondas y emitir su resolucion con 'dictar_laudo'.",
      sugerir_juez: true,
      laudo: laudoRow,
    };
  }

  if (sesion.estado === "cerrada" || sesion.estado === "consenso" || sesion.estado === "laudo") {
    return {
      ronda_actual: maxRonda,
      turno_de: "ninguno",
      siguiente_accion: "Sesion finalizada en estado '" + sesion.estado + "'.",
      sugerir_juez: false,
      laudo: laudoRow,
    };
  }

  if (!ultimoInforme) {
    return {
      ronda_actual: 1,
      turno_de: "A",
      siguiente_accion: "A debe dejar '" + sesion.prefijo + "-r1-informe'.",
      sugerir_juez: false,
      laudo: laudoRow,
    };
  }

  if (ultimoInforme.estado === "pendiente") {
    return {
      ronda_actual: maxRonda,
      turno_de: "B",
      siguiente_accion: "B debe revisar '" + ultimoInforme.clave + "'.",
      sugerir_juez: false,
      laudo: laudoRow,
    };
  }

  if (ultimoInforme.estado === "aprobado") {
    if (finalRow && finalRow.id > ultimoInforme.id) {
      return {
        ronda_actual: maxRonda,
        turno_de: "ninguno",
        siguiente_accion: "Consenso cerrado con '" + finalKey + "'.",
        sugerir_juez: false,
        laudo: laudoRow,
      };
    }
    return {
      ronda_actual: maxRonda,
      turno_de: "A",
      siguiente_accion: "B aprobo '" + ultimoInforme.clave + "'. A debe confirmar consenso dejando '" + finalKey + "'.",
      sugerir_juez: false,
      laudo: laudoRow,
    };
  }

  if (maxRonda >= maxRondas) {
    return {
      ronda_actual: maxRonda,
      turno_de: "A",
      siguiente_accion:
        "Se alcanzo el limite de " +
        maxRondas +
        " rondas sin consenso. A debe dejar '" +
        finalKey +
        "' o el moderador puede ampliar rondas / convocar al Juez C.",
      sugerir_juez: true,
      laudo: laudoRow,
    };
  }

  return {
    ronda_actual: maxRonda + 1,
    turno_de: "A",
    siguiente_accion:
      "B marco '" +
      ultimoInforme.clave +
      "' como '" +
      ultimoInforme.estado +
      "'. A debe dejar '" +
      sesion.prefijo +
      "-r" +
      (maxRonda + 1) +
      "-informe'.",
    sugerir_juez: false,
    laudo: laudoRow,
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (url.pathname === "/salud") {
      return jsonResponse({ ok: true, servicio: "asamblea", version: VERSION });
    }

    const accept = request.headers.get("Accept") || "";
    if (
      request.method === "GET" &&
      (url.pathname === "/" || url.pathname === "/panel") &&
      (accept.includes("text/html") || !request.headers.get("Authorization"))
    ) {
      return new Response(renderDashboardHtml(VERSION), {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        },
      });
    }

    const auth = request.headers.get("Authorization") || "";
    const authorized = Boolean(env.TOKEN) && (await verifyToken(auth, "Bearer " + env.TOKEN));
    if (!authorized) {
      return rpcError(null, -32001, "No autorizado", 401);
    }

    if (request.method !== "POST") {
      return rpcError(null, -32600, "Usa POST con JSON-RPC 2.0", 405, { Allow: "POST, OPTIONS" });
    }

    const contentLength = Number(request.headers.get("Content-Length") || 0);
    if (contentLength > MAX_BODY_BYTES) {
      return rpcError(null, -32600, "Peticion demasiado grande", 413);
    }

    let msg;
    try {
      const raw = await request.text();
      if (raw.length > MAX_BODY_BYTES) {
        return rpcError(null, -32600, "Peticion demasiado grande", 413);
      }
      msg = JSON.parse(raw);
    } catch {
      return rpcError(null, -32700, "JSON invalido", 400);
    }

    if (!msg || typeof msg !== "object" || Array.isArray(msg)) {
      return rpcError(null, -32600, "Peticion JSON-RPC invalida", 400);
    }

    const { id, method, params } = msg;
    const isNotification = id === undefined || (typeof method === "string" && method.startsWith("notifications/"));

    if (method === "notifications/initialized" || (isNotification && typeof method === "string" && method.startsWith("notifications/"))) {
      return new Response(null, { status: 202, headers: CORS_HEADERS });
    }

    if (method === "initialize") {
      const requestedVersion = params?.protocolVersion;
      const protocolVersion = SUPPORTED_PROTOCOLS.includes(requestedVersion) ? requestedVersion : SUPPORTED_PROTOCOLS[0];
      return rpcResult(id, {
        protocolVersion,
        capabilities: { tools: {} },
        serverInfo: { name: "asamblea", version: VERSION },
      });
    }

    if (method === "ping") {
      return rpcResult(id, {});
    }

    if (method === "tools/list") {
      return rpcResult(id, { tools: TOOLS });
    }

    if (method === "tools/call") {
      const name = params?.name;
      const args = params?.arguments && typeof params.arguments === "object" ? params.arguments : {};

      try {
        if (name === "instrucciones") {
          const modo = args.modo;
          if (modo === "general") return textResult(id, REGLAS_BASE);
          if (modo === "codigo") return textResult(id, REGLAS_BASE + "\n" + REGLAS_CODIGO);
          if (modo === "juez") return textResult(id, REGLAS_BASE + "\n" + REGLAS_JUEZ);
          return textResult(id, REGLAS_BASE + "\n" + REGLAS_CODIGO + "\n" + REGLAS_JUEZ);
        }

        if (name === "listar_sesiones") {
          const rawLimit = Number(args.limite);
          const limite = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 20;
          const res = await env.DB.prepare(
            "SELECT prefijo, modo, estado, max_rondas, max_minutos, espera_turno_min, autor, created_at, updated_at FROM sesiones ORDER BY updated_at DESC LIMIT ?"
          )
            .bind(limite)
            .all();
          const rows = res?.results || [];
          if (!rows.length) return textResult(id, "No hay sesiones guardadas.");
          return textResult(id, JSON.stringify(rows, null, 2));
        }

        if (name === "sesion") {
          const { prefijo } = args;
          if (typeof prefijo !== "string" || !prefijo.trim()) {
            return textResult(id, "Falta el parametro 'prefijo'.", true);
          }
          const row = await env.DB.prepare(
            "SELECT prefijo, contenido, modo, estado, max_rondas, max_minutos, espera_turno_min, autor, created_at, updated_at FROM sesiones WHERE prefijo = ?"
          )
            .bind(prefijo.trim())
            .first();
          if (!row) return textResult(id, "No hay ninguna sesion guardada con prefijo '" + prefijo.trim() + "'.", true);
          return textResult(id, JSON.stringify(row, null, 2));
        }

        if (name === "estado_sesion") {
          const { prefijo } = args;
          if (typeof prefijo !== "string" || !prefijo.trim()) {
            return textResult(id, "Falta el parametro 'prefijo'.", true);
          }
          const cleanPrefijo = prefijo.trim();
          const sesion = await env.DB.prepare(
            "SELECT prefijo, contenido, modo, estado, max_rondas, max_minutos, espera_turno_min, autor, created_at, updated_at FROM sesiones WHERE prefijo = ?"
          )
            .bind(cleanPrefijo)
            .first();
          if (!sesion) return textResult(id, "No hay ninguna sesion guardada con prefijo '" + cleanPrefijo + "'.", true);

          const cols = args.incluir_contenido
            ? "id, clave, contenido, autor, estado, revision_notas, revisor, created_at, updated_at"
            : "id, clave, contenido, autor, estado, revisor, created_at, updated_at";
          const entRes = await env.DB.prepare(
            "SELECT " +
              cols +
              " FROM entregables WHERE id IN (SELECT MAX(id) FROM entregables WHERE prefijo = ? GROUP BY clave) ORDER BY id ASC"
          )
            .bind(cleanPrefijo)
            .all();
          const rawEntregables = entRes?.results || [];
          const indicaciones_humano = rawEntregables
            .filter((r) => r.estado === "indicacion")
            .map((r) => ({ clave: r.clave, mensaje: r.contenido, autor: r.autor || "moderador", created_at: r.created_at }));

          const entregables = args.incluir_contenido
            ? rawEntregables
            : rawEntregables.map(({ contenido: _omit, ...rest }) => rest);

          const turno = calcularEstadoTurno(sesion, rawEntregables);
          const inicio = parseUtcDate(sesion.created_at);
          const maxMinutos = Number(sesion.max_minutos) || 60;
          const minutos = inicio ? Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 60000)) : null;
          const tiempoAgotado = minutos !== null && minutos >= maxMinutos;

          return textResult(
            id,
            JSON.stringify(
              {
                sesion,
                limites: {
                  max_rondas: Number(sesion.max_rondas) || 5,
                  max_minutos: maxMinutos,
                  espera_turno_min: Number(sesion.espera_turno_min) || 10,
                },
                ronda_actual: turno.ronda_actual,
                turno_de: turno.turno_de,
                siguiente_accion: turno.siguiente_accion,
                sugerir_juez: Boolean(turno.sugerir_juez || (tiempoAgotado && sesion.estado === "abierta")),
                minutos_transcurridos: minutos,
                tiempo_agotado: tiempoAgotado,
                indicaciones_humano,
                laudo: turno.laudo || null,
                entregables,
              },
              null,
              2
            )
          );
        }

        if (name === "guardar_sesion") {
          const { prefijo, contenido, modo, estado, autor, max_rondas, max_minutos, espera_turno_min } = args;
          if (typeof prefijo !== "string" || !prefijo.trim() || typeof contenido !== "string" || !contenido.trim()) {
            return textResult(id, "Faltan los parametros 'prefijo' o 'contenido'.", true);
          }
          const cleanModo = modo ?? "general";
          if (!VALID_MODOS.includes(cleanModo)) {
            return textResult(id, "El parametro 'modo' debe ser 'general' o 'codigo'.", true);
          }
          const cleanEstado = estado ?? "abierta";
          if (!VALID_ESTADOS.includes(cleanEstado)) {
            return textResult(id, "Estado invalido. Usa: " + VALID_ESTADOS.join(", ") + ".", true);
          }
          const maxR = clampInt(max_rondas, 5, 1, 50);
          const maxM = clampInt(max_minutos, 60, 5, 1440);
          const espM = clampInt(espera_turno_min, 10, 1, 120);
          if (maxR === null || maxM === null || espM === null) {
            return textResult(id, "Limites invalidos (max_rondas 1-50, max_minutos 5-1440, espera_turno_min 1-120).", true);
          }

          await env.DB.prepare(
            "INSERT INTO sesiones (prefijo, contenido, modo, estado, max_rondas, max_minutos, espera_turno_min, autor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now')) ON CONFLICT(prefijo) DO UPDATE SET contenido = excluded.contenido, modo = excluded.modo, estado = excluded.estado, max_rondas = excluded.max_rondas, max_minutos = excluded.max_minutos, espera_turno_min = excluded.espera_turno_min, autor = excluded.autor, updated_at = datetime('now')"
          )
            .bind(prefijo.trim(), contenido, cleanModo, cleanEstado, maxR, maxM, espM, typeof autor === "string" ? autor : null)
            .run();
          return textResult(
            id,
            "Sesion '" + prefijo.trim() + "' guardada (modo: " + cleanModo + ", estado: " + cleanEstado + ", limites: " + maxR + " rondas / " + maxM + " min)."
          );
        }

        if (name === "ajustar_sesion") {
          const { prefijo, max_rondas, max_minutos, espera_turno_min, estado } = args;
          if (typeof prefijo !== "string" || !prefijo.trim()) {
            return textResult(id, "Falta el parametro 'prefijo'.", true);
          }
          const cleanPrefijo = prefijo.trim();
          const cur = await env.DB.prepare(
            "SELECT prefijo, estado, max_rondas, max_minutos, espera_turno_min FROM sesiones WHERE prefijo = ?"
          )
            .bind(cleanPrefijo)
            .first();
          if (!cur) return textResult(id, "No hay ninguna sesion guardada con prefijo '" + cleanPrefijo + "'.", true);

          const nextEstado = estado ?? cur.estado;
          if (!VALID_ESTADOS.includes(nextEstado)) {
            return textResult(id, "Estado invalido. Usa: " + VALID_ESTADOS.join(", ") + ".", true);
          }
          const nextR = clampInt(max_rondas, Number(cur.max_rondas) || 5, 1, 50);
          const nextM = clampInt(max_minutos, Number(cur.max_minutos) || 60, 5, 1440);
          const nextE = clampInt(espera_turno_min, Number(cur.espera_turno_min) || 10, 1, 120);
          if (nextR === null || nextM === null || nextE === null) {
            return textResult(id, "Limites invalidos (max_rondas 1-50, max_minutos 5-1440, espera_turno_min 1-120).", true);
          }

          await env.DB.prepare(
            "UPDATE sesiones SET estado = ?, max_rondas = ?, max_minutos = ?, espera_turno_min = ?, updated_at = datetime('now') WHERE prefijo = ?"
          )
            .bind(nextEstado, nextR, nextM, nextE, cleanPrefijo)
            .run();
          return textResult(
            id,
            "Sesion '" + cleanPrefijo + "' actualizada (estado: " + nextEstado + ", rondas: " + nextR + ", tiempo: " + nextM + " min, espera: " + nextE + " min)."
          );
        }

        if (name === "intervenir") {
          const { prefijo, mensaje, autor } = args;
          if (typeof prefijo !== "string" || !prefijo.trim() || typeof mensaje !== "string" || !mensaje.trim()) {
            return textResult(id, "Faltan los parametros 'prefijo' o 'mensaje'.", true);
          }
          const cleanPrefijo = prefijo.trim();
          const exists = await env.DB.prepare("SELECT prefijo FROM sesiones WHERE prefijo = ?").bind(cleanPrefijo).first();
          if (!exists) return textResult(id, "No hay ninguna sesion guardada con prefijo '" + cleanPrefijo + "'.", true);

          const countRow = await env.DB.prepare(
            "SELECT COUNT(*) AS total FROM entregables WHERE prefijo = ? AND estado = 'indicacion'"
          )
            .bind(cleanPrefijo)
            .first();
          const num = Number(countRow?.total || 0) + 1;
          const clave = cleanPrefijo + "-intervencion-" + num;

          await env.DB.prepare(
            "INSERT INTO entregables (prefijo, clave, contenido, autor, estado, created_at, updated_at) VALUES (?, ?, ?, ?, 'indicacion', datetime('now'), datetime('now'))"
          )
            .bind(cleanPrefijo, clave, mensaje.trim(), typeof autor === "string" && autor.trim() ? autor.trim() : "moderador")
            .run();
          await env.DB.prepare("UPDATE sesiones SET updated_at = datetime('now') WHERE prefijo = ?").bind(cleanPrefijo).run();
          return textResult(id, "Indicacion del moderador guardada como '" + clave + "'.");
        }

        if (name === "dictar_laudo") {
          const { prefijo, decision, resolucion, juez } = args;
          if (
            typeof prefijo !== "string" ||
            !prefijo.trim() ||
            typeof decision !== "string" ||
            typeof resolucion !== "string" ||
            !resolucion.trim()
          ) {
            return textResult(id, "Faltan los parametros 'prefijo', 'decision' o 'resolucion'.", true);
          }
          if (!VALID_DECISIONES.includes(decision)) {
            return textResult(id, "La 'decision' debe ser: " + VALID_DECISIONES.join(", ") + ".", true);
          }
          const cleanPrefijo = prefijo.trim();
          const cur = await env.DB.prepare("SELECT prefijo, max_rondas FROM sesiones WHERE prefijo = ?").bind(cleanPrefijo).first();
          if (!cur) return textResult(id, "No hay ninguna sesion guardada con prefijo '" + cleanPrefijo + "'.", true);

          const clave = cleanPrefijo + "-laudo";
          await env.DB.prepare(
            "INSERT INTO entregables (prefijo, clave, contenido, autor, estado, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))"
          )
            .bind(cleanPrefijo, clave, resolucion.trim(), typeof juez === "string" && juez.trim() ? juez.trim() : "Juez C", decision)
            .run();

          if (decision === "nueva_ronda") {
            const nextRondas = Math.min((Number(cur.max_rondas) || 5) + 2, 50);
            await env.DB.prepare(
              "UPDATE sesiones SET estado = 'abierta', max_rondas = ?, updated_at = datetime('now') WHERE prefijo = ?"
            )
              .bind(nextRondas, cleanPrefijo)
              .run();
          } else {
            await env.DB.prepare("UPDATE sesiones SET estado = 'laudo', updated_at = datetime('now') WHERE prefijo = ?")
              .bind(cleanPrefijo)
              .run();
          }
          return textResult(id, "Laudo registrado en '" + clave + "' con decision '" + decision + "'.");
        }

        if (name === "dejar_entregable") {
          const { clave, contenido, prefijo, autor } = args;
          if (typeof clave !== "string" || !clave.trim() || typeof contenido !== "string" || !contenido.trim()) {
            return textResult(id, "Faltan los parametros 'clave' o 'contenido'.", true);
          }
          const cleanClave = clave.trim();
          const cleanPrefijo = typeof prefijo === "string" && prefijo.trim() ? prefijo.trim() : inferPrefijo(cleanClave);

          await env.DB.prepare(
            "INSERT INTO entregables (prefijo, clave, contenido, autor, estado, created_at, updated_at) VALUES (?, ?, ?, ?, 'pendiente', datetime('now'), datetime('now'))"
          )
            .bind(cleanPrefijo, cleanClave, contenido, typeof autor === "string" ? autor : null)
            .run();

          if (cleanClave === cleanPrefijo + "-final" && /\bconforme\b/i.test(contenido)) {
            await env.DB.prepare(
              "UPDATE sesiones SET estado = 'consenso', updated_at = datetime('now') WHERE prefijo = ?"
            )
              .bind(cleanPrefijo)
              .run();
          }

          return textResult(id, "Entregable guardado con clave '" + cleanClave + "' (prefijo: '" + cleanPrefijo + "').");
        }

        if (name === "leer_entregable") {
          const { clave } = args;
          if (typeof clave !== "string" || !clave.trim()) {
            return textResult(id, "Falta el parametro 'clave'.", true);
          }
          const cleanClave = clave.trim();
          const row = await env.DB.prepare(
            "SELECT prefijo, clave, contenido, autor, estado, revision_notas, revisor, created_at, updated_at FROM entregables WHERE clave = ? ORDER BY id DESC LIMIT 1"
          )
            .bind(cleanClave)
            .first();
          if (!row) return textResult(id, "No hay ningun entregable con clave '" + cleanClave + "'.", true);
          return textResult(id, JSON.stringify(row, null, 2));
        }

        if (name === "revisar") {
          const { clave, veredicto, notas, revisor } = args;
          if (typeof clave !== "string" || !clave.trim() || typeof veredicto !== "string") {
            return textResult(id, "Faltan los parametros 'clave' o 'veredicto'.", true);
          }
          if (!["aprobado", "cambios", "rechazado"].includes(veredicto)) {
            return textResult(id, "El parametro 'veredicto' debe ser 'aprobado', 'cambios' o 'rechazado'.", true);
          }
          const cleanClave = clave.trim();
          const res = await env.DB.prepare(
            "UPDATE entregables SET estado = ?, revision_notas = ?, revisor = ?, updated_at = datetime('now') WHERE id = (SELECT id FROM entregables WHERE clave = ? ORDER BY id DESC LIMIT 1)"
          )
            .bind(veredicto, typeof notas === "string" ? notas : null, typeof revisor === "string" ? revisor : null, cleanClave)
            .run();
          if (!res?.meta?.changes) {
            return textResult(id, "No hay ningun entregable con clave '" + cleanClave + "'.", true);
          }
          return textResult(id, "Entregable '" + cleanClave + "' marcado como " + veredicto + ".");
        }

        return rpcError(id, -32601, "Herramienta desconocida: " + String(name));
      } catch (e) {
        console.error(
          JSON.stringify({
            message: "tool call failed",
            tool: name,
            error: e instanceof Error ? e.message : String(e),
          })
        );
        return rpcError(id, -32603, "Error interno al ejecutar la herramienta");
      }
    }

    return rpcError(id, -32601, "Metodo no soportado: " + String(method));
  },
};
