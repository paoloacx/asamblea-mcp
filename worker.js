// Asamblea v2.4 - Worker + D1. Buzon compartido de entregables entre agentes.
// Herramientas: instrucciones, listar_sesiones, sesion, estado_sesion, guardar_sesion, dejar_entregable, leer_entregable, revisar.
// Protocolo: MCP sobre HTTP (JSON-RPC 2.0): initialize, ping, tools/list, tools/call.
// Auth: cabecera "Authorization: Bearer <TOKEN>" (secreto TOKEN del Worker).

import { renderDashboardHtml } from "./ui.js";

const VERSION = "2.4.0";
const SUPPORTED_PROTOCOLS = ["2025-03-26", "2024-11-05"];
const MAX_BODY_BYTES = 512 * 1024; // 512 KB

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept, Mcp-Session-Id",
};

const REGLAS_BASE = [
  "REGLAS DE ITERACION DE LA ASAMBLEA (valen para cualquier sesion)",
  "",
  "1. La sesion (herramientas 'sesion' y 'estado_sesion') te da un prefijo, el modo ('general' o 'codigo') y tu rol: A (audita y propone) o B (revisa y valida/implementa).",
  "2. Rondas numeradas. Claves de entregables: prefijo-rN-informe (N = 1, 2, 3...) y prefijo-final al cerrar. Las revisiones NO crean una clave nueva: se guardan sobre prefijo-rN-informe con la herramienta 'revisar'.",
  "3. A deja prefijo-rN-informe con dejar_entregable. B lo lee con leer_entregable, lo revisa con revisar (veredicto: aprobado, cambios o rechazado) y deja sus notas.",
  "4. Si hay cambios, A lee la revision en prefijo-rN-informe, corrige y deja prefijo-r(N+1)-informe. Y asi sucesivamente.",
  "5. TURNOS: empieza A (deja r1-informe); B espera a ese informe; despues alternais, uno por turno. Antes de actuar, llama a estado_sesion para comprobar de quien es el turno. En modo automatico, si aun no te toca, espera y vuelve a mirar cada 2 minutos. En modo por turnos manual, haz solo tu paso actual y detente hasta que la persona responsable te de paso.",
  "5b. TIEMPOS: espera maxima por turno del otro = 10 minutos (5 comprobaciones sin novedad). Pasado eso, para, deja prefijo-final explicando donde quedo y avisa a la persona responsable. Duracion maxima de toda la sesion = 60 minutos desde su inicio: al cumplirse, para igual.",
  "6. PARAR cuando B da veredicto 'aprobado', o tras 5 rondas, o si dos rondas seguidas no cambian nada, o por los limites de tiempo de 5b. Al parar, A deja prefijo-final con el resultado (o con el motivo de parar). No sigas iterando despues de parar.",
  "6b. APROBADO = CONSENSO: B da 'aprobado' solo si el ultimo informe cumple lo pedido y no tiene nada que cambiar; A lo confirma dejando prefijo-final con 'conforme' (o con sus objeciones, y entonces sigue otra ronda). Sin esa confirmacion de A no hay cierre por consenso.",
  "7. Quien pare avisa a la persona responsable en una linea. Nada se publica ni se da por definitivo sin su OK.",
  "8. DEDICACION: A es un agente dedicado a la Asamblea, sin ninguna otra tarea mientras dure la sesion.",
  "9. ESPERA: ambos esperan los tiempos pactados (5b) hasta llegar a consenso (6b); no cierran antes por impaciencia.",
].join("\n");

const REGLAS_CODIGO = [
  "",
  "REGLAS ADICIONALES PARA SESIONES DE CODIGO CON GIT (modo = 'codigo')",
  "G1. RAMA Y PUSH: solo B crea la rama de trabajo y solo B hace push (nunca a main). A solo audita y revisa: deja informes con propuestas y no crea ramas ni hace push.",
  "G2. PERMISO DE PUSH: si el encargo dice 'puedes hacer push a la rama (nunca a main)', B hace push sin pedir permiso. Si no lo dice, B pide permiso a la persona responsable antes del push.",
  "G3. Nada se fusiona en main ni se publica sin el OK de la persona responsable.",
].join("\n");

const TOOLS = [
  {
    name: "instrucciones",
    description:
      "Devuelve las reglas de iteracion de la Asamblea (rondas, claves, roles A/B, cuando parar). Llamala SIEMPRE primero, antes que cualquier otra herramienta.",
    inputSchema: {
      type: "object",
      properties: {
        modo: {
          type: "string",
          enum: ["general", "codigo"],
          description: "Opcional. 'general' para reglas base, 'codigo' para incluir reglas de Git/ramas. Si se omite, devuelve ambas.",
        },
      },
    },
    annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  },
  {
    name: "listar_sesiones",
    description: "Lista las sesiones guardadas mas recientes con su prefijo, modo y estado.",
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
    description: "Lee la sesion guardada con un prefijo: que hay que hacer, modo y roles. Llamala despues de instrucciones.",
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
      "Devuelve un resumen completo de la sesion: encargo, lista de entregables con su estado/veredicto, ronda actual, de quien es el turno y tiempo transcurrido.",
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
          enum: ["general", "codigo"],
          description: "Tipo de sesion: 'general' (por defecto) o 'codigo' (incluye reglas de Git).",
        },
        estado: {
          type: "string",
          enum: ["abierta", "consenso", "cerrada"],
          description: "Estado de la sesion (por defecto 'abierta').",
        },
        autor: { type: "string", description: "Quien crea o actualiza la sesion." },
      },
      required: ["prefijo", "contenido"],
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
      "Marca un entregable (p.ej. prefijo-r1-informe) como aprobado, con cambios o rechazado, guardando las notas de la revision. Antes de usarla, llama a instrucciones.",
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
  const match = clave.match(/^(.+?)(?:-r\d+-informe|-final)$/i);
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
  if (sesion.estado === "cerrada" || sesion.estado === "consenso") {
    return { ronda_actual: 0, turno_de: "ninguno", motivo: "Sesion en estado '" + sesion.estado + "'." };
  }

  const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const informeRe = new RegExp("^" + escapeRegex(sesion.prefijo) + "-r(\\d+)-informe$");
  const finalKey = sesion.prefijo + "-final";

  let ultimoInforme = null;
  let maxRonda = 0;
  let finalRow = null;

  for (const row of entregables) {
    if (row.clave === finalKey) finalRow = row;
    const m = row.clave.match(informeRe);
    if (m) {
      const n = Number(m[1]);
      if (n >= maxRonda) {
        maxRonda = n;
        ultimoInforme = row;
      }
    }
  }

  if (!ultimoInforme) {
    return {
      ronda_actual: 1,
      turno_de: "A",
      siguiente_accion: "A debe dejar '" + sesion.prefijo + "-r1-informe'.",
    };
  }

  if (ultimoInforme.estado === "pendiente") {
    return {
      ronda_actual: maxRonda,
      turno_de: "B",
      siguiente_accion: "B debe revisar '" + ultimoInforme.clave + "'.",
    };
  }

  if (ultimoInforme.estado === "aprobado") {
    if (finalRow && finalRow.id > ultimoInforme.id) {
      return {
        ronda_actual: maxRonda,
        turno_de: "ninguno",
        siguiente_accion: "Consenso cerrado con '" + finalKey + "'.",
      };
    }
    return {
      ronda_actual: maxRonda,
      turno_de: "A",
      siguiente_accion: "B aprobo '" + ultimoInforme.clave + "'. A debe confirmar consenso dejando '" + finalKey + "'.",
    };
  }

  if (maxRonda >= 5) {
    return {
      ronda_actual: maxRonda,
      turno_de: "A",
      siguiente_accion: "Se alcanzo el limite de 5 rondas. A debe dejar '" + finalKey + "' y avisar a la persona responsable.",
    };
  }

  return {
    ronda_actual: maxRonda + 1,
    turno_de: "A",
    siguiente_accion:
      "B marco '" + ultimoInforme.clave + "' como '" + ultimoInforme.estado + "'. A debe dejar '" + sesion.prefijo + "-r" + (maxRonda + 1) + "-informe'.",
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
          return textResult(id, REGLAS_BASE + "\n" + REGLAS_CODIGO);
        }

        if (name === "listar_sesiones") {
          const rawLimit = Number(args.limite);
          const limite = Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 50) : 20;
          const res = await env.DB.prepare(
            "SELECT prefijo, modo, estado, autor, created_at, updated_at FROM sesiones ORDER BY updated_at DESC LIMIT ?"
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
            "SELECT prefijo, contenido, modo, estado, autor, created_at, updated_at FROM sesiones WHERE prefijo = ?"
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
            "SELECT prefijo, contenido, modo, estado, autor, created_at, updated_at FROM sesiones WHERE prefijo = ?"
          )
            .bind(cleanPrefijo)
            .first();
          if (!sesion) return textResult(id, "No hay ninguna sesion guardada con prefijo '" + cleanPrefijo + "'.", true);

          const cols = args.incluir_contenido
            ? "id, clave, contenido, autor, estado, revision_notas, revisor, created_at, updated_at"
            : "id, clave, autor, estado, revisor, created_at, updated_at";
          const entRes = await env.DB.prepare(
            "SELECT " +
              cols +
              " FROM entregables WHERE id IN (SELECT MAX(id) FROM entregables WHERE prefijo = ? GROUP BY clave) ORDER BY id ASC"
          )
            .bind(cleanPrefijo)
            .all();
          const entregables = entRes?.results || [];
          const turno = calcularEstadoTurno(sesion, entregables);
          const inicio = parseUtcDate(sesion.created_at);
          const minutos = inicio ? Math.max(0, Math.floor((Date.now() - inicio.getTime()) / 60000)) : null;

          return textResult(
            id,
            JSON.stringify(
              {
                sesion,
                ...turno,
                minutos_transcurridos: minutos,
                tiempo_agotado: minutos !== null && minutos >= 60,
                entregables,
              },
              null,
              2
            )
          );
        }

        if (name === "guardar_sesion") {
          const { prefijo, contenido, modo, estado, autor } = args;
          if (typeof prefijo !== "string" || !prefijo.trim() || typeof contenido !== "string" || !contenido.trim()) {
            return textResult(id, "Faltan los parametros 'prefijo' o 'contenido'.", true);
          }
          const cleanModo = modo ?? "general";
          if (!["general", "codigo"].includes(cleanModo)) {
            return textResult(id, "El parametro 'modo' debe ser 'general' o 'codigo'.", true);
          }
          const cleanEstado = estado ?? "abierta";
          if (!["abierta", "consenso", "cerrada"].includes(cleanEstado)) {
            return textResult(id, "El parametro 'estado' debe ser 'abierta', 'consenso' o 'cerrada'.", true);
          }
          await env.DB.prepare(
            "INSERT INTO sesiones (prefijo, contenido, modo, estado, autor, created_at, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now')) ON CONFLICT(prefijo) DO UPDATE SET contenido = excluded.contenido, modo = excluded.modo, estado = excluded.estado, autor = excluded.autor, updated_at = datetime('now')"
          )
            .bind(prefijo.trim(), contenido, cleanModo, cleanEstado, typeof autor === "string" ? autor : null)
            .run();
          return textResult(id, "Sesion '" + prefijo.trim() + "' guardada (modo: " + cleanModo + ", estado: " + cleanEstado + ").");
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
