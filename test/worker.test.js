import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import worker from "../worker.js";

const SCHEMA_SQL = readFileSync(new URL("../schema.sql", import.meta.url), "utf8");
const TOKEN = "test-secret-token-123";

function createMockD1() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);

  return {
    prepare(sql) {
      let params = [];
      return {
        bind(...args) {
          params = args;
          return this;
        },
        async first() {
          const row = db.prepare(sql).get(...params);
          return row ?? null;
        },
        async all() {
          const results = db.prepare(sql).all(...params);
          return { results };
        },
        async run() {
          const info = db.prepare(sql).run(...params);
          return { meta: { changes: info.changes } };
        },
      };
    },
  };
}

function createEnv() {
  return { TOKEN, DB: createMockD1() };
}

async function rpc(env, body, { token = TOKEN, method = "POST", path = "/" } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token !== null) headers.Authorization = `Bearer ${token}`;
  const req = new Request(`https://asamblea.example.workers.dev${path}`, {
    method,
    headers,
    body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined,
  });
  const res = await worker.fetch(req, env);
  const text = await res.text();
  return { status: res.status, headers: res.headers, data: text ? JSON.parse(text) : null };
}

async function callTool(env, name, args = {}, id = 1) {
  return rpc(env, { jsonrpc: "2.0", id, method: "tools/call", params: { name, arguments: args } });
}

test("GET /salud devuelve 200 sin auth", async () => {
  const env = createEnv();
  const res = await rpc(env, null, { token: null, method: "GET", path: "/salud" });
  assert.equal(res.status, 200);
  assert.equal(res.data.ok, true);
  assert.equal(res.data.servicio, "asamblea");
});

test("OPTIONS devuelve 204 con cabeceras CORS", async () => {
  const env = createEnv();
  const res = await rpc(env, null, { token: null, method: "OPTIONS" });
  assert.equal(res.status, 204);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), "*");
});

test("Auth invalida devuelve 401 y metodo GET en / devuelve 405", async () => {
  const env = createEnv();
  const unauth = await rpc(env, { jsonrpc: "2.0", id: 1, method: "ping" }, { token: "wrong" });
  assert.equal(unauth.status, 401);
  assert.equal(unauth.data.error.code, -32001);

  const notAllowed = await rpc(env, null, { method: "GET" });
  assert.equal(notAllowed.status, 405);

  const badJson = await rpc(env, "{not-json");
  assert.equal(badJson.status, 400);
  assert.equal(badJson.data.error.code, -32700);
});

test("initialize, notifications y tools/list con annotations", async () => {
  const env = createEnv();
  const init = await rpc(env, {
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26" },
  });
  assert.equal(init.status, 200);
  assert.equal(init.data.result.protocolVersion, "2025-03-26");

  const notif = await rpc(env, { jsonrpc: "2.0", method: "notifications/initialized" });
  assert.equal(notif.status, 202);

  const list = await rpc(env, { jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.equal(list.status, 200);
  const names = list.data.result.tools.map((t) => t.name);
  assert.deepEqual(names, [
    "instrucciones",
    "listar_sesiones",
    "sesion",
    "estado_sesion",
    "guardar_sesion",
    "ajustar_sesion",
    "dejar_entregable",
    "leer_entregable",
    "revisar",
    "intervenir",
    "dictar_laudo",
  ]);
  for (const tool of list.data.result.tools) {
    assert.ok(tool.annotations, `Faltan annotations en ${tool.name}`);
  }
});

test("instrucciones soporta modo general y codigo sin mencionar rN-revision", async () => {
  const env = createEnv();
  const gen = await callTool(env, "instrucciones", { modo: "general" });
  const genText = gen.data.result.content[0].text;
  assert.ok(!genText.includes("RAMA Y PUSH"));
  assert.ok(!genText.includes("prefijo-rN-revision"));

  const cod = await callTool(env, "instrucciones", { modo: "codigo" });
  const codText = cod.data.result.content[0].text;
  assert.ok(codText.includes("RAMA Y PUSH"));
});

test("flujo completo de rondas, turnos en estado_sesion y consenso", async () => {
  const env = createEnv();

  // 1. Guardar sesion
  const g = await callTool(env, "guardar_sesion", {
    prefijo: "demo",
    contenido: "Revisar propuesta de arquitectura. A propone, B revisa.",
    modo: "general",
    autor: "paolo",
  });
  assert.equal(g.data.result.isError, undefined);

  // Listar sesiones
  const lista = await callTool(env, "listar_sesiones");
  const sesiones = JSON.parse(lista.data.result.content[0].text);
  assert.equal(sesiones.length, 1);
  assert.equal(sesiones[0].prefijo, "demo");

  // Estado inicial -> turno de A (ronda 1)
  let estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "demo" })).data.result.content[0].text);
  assert.equal(estado.turno_de, "A");
  assert.equal(estado.ronda_actual, 1);

  // 2. A deja r1-informe -> turno pasa a B
  await callTool(env, "dejar_entregable", { clave: "demo-r1-informe", contenido: "Propuesta v1", autor: "A" });
  estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "demo" })).data.result.content[0].text);
  assert.equal(estado.turno_de, "B");
  assert.equal(estado.ronda_actual, 1);

  // 3. B pide cambios -> turno pasa a A (ronda 2)
  await callTool(env, "revisar", {
    clave: "demo-r1-informe",
    veredicto: "cambios",
    notas: "Falta seccion de costes",
    revisor: "B",
  });
  estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "demo" })).data.result.content[0].text);
  assert.equal(estado.turno_de, "A");
  assert.equal(estado.ronda_actual, 2);

  // 4. A deja r2-informe y B aprueba -> turno pasa a A para confirmar consenso
  await callTool(env, "dejar_entregable", { clave: "demo-r2-informe", contenido: "Propuesta v2 con costes", autor: "A" });
  await callTool(env, "revisar", {
    clave: "demo-r2-informe",
    veredicto: "aprobado",
    notas: "Todo correcto",
    revisor: "B",
  });
  estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "demo" })).data.result.content[0].text);
  assert.equal(estado.turno_de, "A");
  assert.match(estado.siguiente_accion, /demo-final/);

  // 5. A confirma con demo-final ('conforme') -> sesion pasa a consenso
  await callTool(env, "dejar_entregable", { clave: "demo-final", contenido: "Conforme. Cerramos.", autor: "A" });
  estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "demo" })).data.result.content[0].text);
  assert.equal(estado.sesion.estado, "consenso");
  assert.equal(estado.turno_de, "ninguno");
});

test("errores de negocio en tools/call devuelven isError: true", async () => {
  const env = createEnv();
  const missing = await callTool(env, "leer_entregable", { clave: "no-existe" });
  assert.equal(missing.data.result.isError, true);

  const badVeredicto = await callTool(env, "revisar", { clave: "x", veredicto: "invalido" });
  assert.equal(badVeredicto.data.result.isError, true);
});

test("GET / sirve el panel web HTML para navegadores y estado_sesion soporta incluir_contenido", async () => {
  const env = createEnv();
  const res = await worker.fetch(
    new Request("https://asamblea.example.workers.dev/", {
      method: "GET",
      headers: { Accept: "text/html,application/xhtml+xml" },
    }),
    env
  );
  assert.equal(res.status, 200);
  assert.match(res.headers.get("Content-Type") || "", /text\/html/);
  const html = await res.text();
  assert.ok(html.includes('name="color-scheme" content="light dark"'));
  assert.ok(html.includes("Sala de control de Asamblea"));
  assert.ok(html.includes("Intervenir como moderador"));
  assert.ok(html.includes("Juez C"));

  await callTool(env, "guardar_sesion", { prefijo: "ui", contenido: "Test UI", modo: "general" });
  await callTool(env, "dejar_entregable", { clave: "ui-r1-informe", contenido: "Texto completo r1", autor: "A" });
  await callTool(env, "revisar", { clave: "ui-r1-informe", veredicto: "cambios", notas: "Nota detallada", revisor: "B" });

  const full = JSON.parse(
    (await callTool(env, "estado_sesion", { prefijo: "ui", incluir_contenido: true })).data.result.content[0].text
  );
  assert.equal(full.entregables[0].contenido, "Texto completo r1");
  assert.equal(full.entregables[0].revision_notas, "Nota detallada");
});

test("ajustar_sesion, intervenir y Tribunal (Juez C con dictar_laudo)", async () => {
  const env = createEnv();

  const juezRules = await callTool(env, "instrucciones", { modo: "juez" });
  assert.ok(juezRules.data.result.content[0].text.includes("dictar_laudo"));

  await callTool(env, "guardar_sesion", { prefijo: "trib", contenido: "Debate tecnico", modo: "general" });
  await callTool(env, "ajustar_sesion", { prefijo: "trib", max_rondas: 7, max_minutos: 90, espera_turno_min: 15 });

  await callTool(env, "intervenir", { prefijo: "trib", mensaje: "Priorizad simplicidad sobre micro-optimizaciones" });

  let estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "trib", incluir_contenido: true })).data.result.content[0].text);
  assert.equal(estado.limites.max_rondas, 7);
  assert.equal(estado.limites.max_minutos, 90);
  assert.equal(estado.limites.espera_turno_min, 15);
  assert.equal(estado.indicaciones_humano.length, 1);
  assert.match(estado.indicaciones_humano[0].mensaje, /Priorizad simplicidad/);

  // Convocar tribunal -> turno pasa a C
  await callTool(env, "ajustar_sesion", { prefijo: "trib", estado: "tribunal" });
  estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "trib" })).data.result.content[0].text);
  assert.equal(estado.turno_de, "C");
  assert.equal(estado.sugerir_juez, true);

  // Juez C decide nueva_ronda -> reabre y suma +2 rondas
  await callTool(env, "dictar_laudo", {
    prefijo: "trib",
    decision: "nueva_ronda",
    resolucion: "Falta aclarar costes; abrimos 2 rondas mas.",
  });
  estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "trib" })).data.result.content[0].text);
  assert.equal(estado.sesion.estado, "abierta");
  assert.equal(estado.limites.max_rondas, 9);

  // Juez C dicta laudo final (sintesis) -> sesion pasa a 'laudo'
  await callTool(env, "dictar_laudo", {
    prefijo: "trib",
    decision: "sintesis",
    resolucion: "Adoptamos arquitectura de A con los controles de seguridad propuestos por B.",
  });
  estado = JSON.parse((await callTool(env, "estado_sesion", { prefijo: "trib", incluir_contenido: true })).data.result.content[0].text);
  assert.equal(estado.sesion.estado, "laudo");
  assert.equal(estado.turno_de, "ninguno");
  assert.equal(estado.laudo.estado, "sintesis");
});
