// Asamblea (antes MCP Buzon) v2.3 - Worker + D1. Buzon compartido de entregables entre agentes.
// Herramientas: instrucciones, sesion, guardar_sesion, dejar_entregable, leer_entregable, revisar.
// Protocolo: MCP sobre HTTP (JSON-RPC 2.0): initialize, tools/list, tools/call.
// Auth: cabecera "Authorization: Bearer <TOKEN>" (secreto TOKEN del Worker).

// El token NO va en el codigo: se guarda como secreto (wrangler secret put TOKEN).

const REGLAS = [
  "REGLAS DE ITERACION DE LA ASAMBLEA (valen para cualquier sesion)",
  "",
  "1. La sesion (herramienta 'sesion') te da un prefijo y tu rol: A (audita y propone) o B (revisa e implementa).",
  "2. Rondas numeradas. Claves: prefijo-rN-informe y prefijo-rN-revision (N = 1, 2, 3...).",
  "3. A deja prefijo-rN-informe con dejar_entregable. B lo lee con leer_entregable, lo revisa con revisar (veredicto: aprobado o cambios) y deja sus notas.",
  "4. Si hay cambios, A lee la revision, corrige y deja prefijo-r(N+1)-informe. Y asi sucesivamente.",
  "5. TURNOS: empieza A (deja r1-informe); B espera a ese informe; despues alternais, uno por turno. Antes de actuar, lee la ultima clave del otro; si no hay nada nuevo, espera y vuelve a mirar cada 2 minutos.",
  "5b. TIEMPOS: espera maxima por turno del otro = 10 minutos (5 comprobaciones sin novedad). Pasado eso, para, deja prefijo-final explicando donde quedo y avisa a la persona responsable. Duracion maxima de toda la sesion = 60 minutos desde tu primera llamada: al cumplirse, para igual.",
  "6. PARAR cuando B da veredicto 'aprobado', o tras 5 rondas, o si dos rondas seguidas no cambian nada, o por los limites de tiempo de 5b. Al parar, A deja prefijo-final con el resultado (o con el motivo de parar). No sigas iterando despues de parar.",
  "6b. APROBADO = CONSENSO: B da 'aprobado' solo si el ultimo informe cumple lo pedido y no tiene nada que cambiar; A lo confirma dejando prefijo-final con 'conforme' (o con sus objeciones, y entonces sigue otra ronda). Sin esa confirmacion de A no hay cierre por consenso.",
  "7. Quien pare avisa a la persona responsable en una linea. Nada se fusiona en main ni se publica sin su OK.",
  "8. No escribas el token en ningun archivo ni respuesta.",
  "9. RAMA Y PUSH: solo B crea la rama de trabajo y solo B hace push (nunca a main). A solo audita y revisa: deja informes con propuestas y no crea ramas ni hace push.",
  "10. DEDICACION: A es un agente dedicado a la Asamblea, sin ninguna otra tarea mientras dure la sesion.",
  "11. PERMISO DE PUSH: si el encargo dice 'puedes hacer push a la rama (nunca a main)', B hace push sin pedir permiso. Si no lo dice, B pide permiso a la persona responsable antes del push.",
  "12. ESPERA: ambos esperan los tiempos pactados (5b) hasta llegar a consenso (6b); no cierran antes por impaciencia."
].join("\n");

const TOOLS = [
  {
    name: "instrucciones",
    description: "Devuelve las reglas generales de iteracion de la Asamblea (rondas, claves, roles A/B, cuando parar). Llamala SIEMPRE primero, antes que cualquier otra herramienta.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "sesion",
    description: "Lee la sesion guardada con un prefijo: que hay que hacer y tu rol. Llamala despues de instrucciones.",
    inputSchema: {
      type: "object",
      properties: {
        prefijo: { type: "string", description: "Prefijo de la sesion (p.ej. eal)." }
      },
      required: ["prefijo"]
    }
  },
  {
    name: "guardar_sesion",
    description: "Guarda o reemplaza la sesion de un prefijo. Solo la usa la persona responsable o su agente principal.",
    inputSchema: {
      type: "object",
      properties: {
        prefijo: { type: "string" },
        contenido: { type: "string", description: "Que hay que hacer y roles." },
        autor: { type: "string" }
      },
      required: ["prefijo", "contenido"]
    }
  },
  {
    name: "dejar_entregable",
    description: "Deja un entregable en el buzon para que otro agente lo recoja. Antes de usarla, llama a instrucciones.",
    inputSchema: {
      type: "object",
      properties: {
        clave: { type: "string", description: "Nombre unico del entregable (p.ej. eal-r1-informe)." },
        contenido: { type: "string", description: "Texto del entregable." },
        autor: { type: "string", description: "Quien lo deja." }
      },
      required: ["clave", "contenido"]
    }
  },
  {
    name: "leer_entregable",
    description: "Lee el ultimo entregable guardado con una clave, con su estado y revision. Antes de usarla, llama a instrucciones.",
    inputSchema: {
      type: "object",
      properties: {
        clave: { type: "string" }
      },
      required: ["clave"]
    }
  },
  {
    name: "revisar",
    description: "Marca un entregable como aprobado o con cambios, con notas de la revision. Antes de usarla, llama a instrucciones.",
    inputSchema: {
      type: "object",
      properties: {
        clave: { type: "string" },
        veredicto: { type: "string", enum: ["aprobado", "cambios", "rechazado"], description: "Resultado de la revision." },
        notas: { type: "string", description: "Notas de la revision." },
        revisor: { type: "string", description: "Quien revisa." }
      },
      required: ["clave", "veredicto"]
    }
  }
];

function rpcResult(id, result) {
  return Response.json({ jsonrpc: "2.0", id: id ?? null, result });
}
function rpcError(id, code, message) {
  return Response.json({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });
}
function textResult(id, text) {
  return rpcResult(id, { content: [{ type: "text", text }] });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/salud") {
      return Response.json({ ok: true, servicio: "asamblea" });
    }

    const auth = request.headers.get("Authorization") || "";
    if (!env.TOKEN || auth !== "Bearer " + env.TOKEN) {
      return rpcError(null, -32001, "No autorizado");
    }

    if (request.method !== "POST") {
      return rpcError(null, -32600, "Usa POST con JSON-RPC 2.0");
    }

    let msg;
    try {
      msg = await request.json();
    } catch {
      return rpcError(null, -32700, "JSON invalido");
    }
    const { id, method, params } = msg || {};

    if (method === "initialize") {
      return rpcResult(id, {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: "asamblea", version: "2.3.0" }
      });
    }
    if (method === "notifications/initialized") {
      return new Response(null, { status: 202 });
    }
    if (method === "ping") {
      return rpcResult(id, {});
    }
    if (method === "tools/list") {
      return rpcResult(id, { tools: TOOLS });
    }
    if (method === "tools/call") {
      const name = params?.name;
      const args = params?.arguments || {};
      try {
        if (name === "instrucciones") {
          return textResult(id, REGLAS);
        }
        if (name === "sesion") {
          const { prefijo } = args;
          if (!prefijo) return rpcError(id, -32602, "Falta prefijo");
          const row = await env.DB.prepare(
            "SELECT prefijo, contenido, autor, updated_at FROM sesiones WHERE prefijo = ?"
          ).bind(prefijo).first();
          if (!row) return textResult(id, "No hay ninguna sesion guardada con prefijo '" + prefijo + "'.");
          return textResult(id, JSON.stringify(row, null, 2));
        }
        if (name === "guardar_sesion") {
          const { prefijo, contenido, autor } = args;
          if (!prefijo || !contenido) return rpcError(id, -32602, "Faltan prefijo o contenido");
          await env.DB.prepare(
            "INSERT INTO sesiones (prefijo, contenido, autor, updated_at) VALUES (?, ?, ?, datetime('now')) ON CONFLICT(prefijo) DO UPDATE SET contenido = excluded.contenido, autor = excluded.autor, updated_at = datetime('now')"
          ).bind(prefijo, contenido, autor || null).run();
          return textResult(id, "Sesion '" + prefijo + "' guardada.");
        }
        if (name === "dejar_entregable") {
          const { clave, contenido, autor } = args;
          if (!clave || !contenido) return rpcError(id, -32602, "Faltan clave o contenido");
          await env.DB.prepare(
            "INSERT INTO entregables (clave, contenido, autor, estado, created_at, updated_at) VALUES (?, ?, ?, 'pendiente', datetime('now'), datetime('now'))"
          ).bind(clave, contenido, autor || null).run();
          return textResult(id, "Entregable guardado con clave '" + clave + "'.");
        }
        if (name === "leer_entregable") {
          const { clave } = args;
          if (!clave) return rpcError(id, -32602, "Falta clave");
          const row = await env.DB.prepare(
            "SELECT clave, contenido, autor, estado, revision_notas, revisor, created_at, updated_at FROM entregables WHERE clave = ? ORDER BY id DESC LIMIT 1"
          ).bind(clave).first();
          if (!row) return textResult(id, "No hay ningun entregable con clave '" + clave + "'.");
          return textResult(id, JSON.stringify(row, null, 2));
        }
        if (name === "revisar") {
          const { clave, veredicto, notas, revisor } = args;
          if (!clave || !veredicto) return rpcError(id, -32602, "Faltan clave o veredicto");
          if (!["aprobado", "cambios", "rechazado"].includes(veredicto)) return rpcError(id, -32602, "veredicto debe ser aprobado, cambios o rechazado");
          const res = await env.DB.prepare(
            "UPDATE entregables SET estado = ?, revision_notas = ?, revisor = ?, updated_at = datetime('now') WHERE id = (SELECT id FROM entregables WHERE clave = ? ORDER BY id DESC LIMIT 1)"
          ).bind(veredicto, notas || null, revisor || null, clave).run();
          if (!res.meta.changes) return textResult(id, "No hay ningun entregable con clave '" + clave + "'.");
          return textResult(id, "Entregable '" + clave + "' marcado como " + veredicto + ".");
        }
        return rpcError(id, -32601, "Herramienta desconocida: " + name);
      } catch (e) {
        return rpcError(id, -32603, "Error interno: " + (e && e.message ? e.message : String(e)));
      }
    }
    return rpcError(id, -32601, "Metodo no soportado: " + method);
  }
};
