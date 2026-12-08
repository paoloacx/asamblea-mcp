import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const WRANGLER_PATH = new URL("../wrangler.toml", import.meta.url);
const PLACEHOLDER = "PON_AQUI_EL_ID_DE_TU_BASE_D1";

function run(cmd, options = {}) {
  console.log(`\n> ${cmd}`);
  return execSync(cmd, { encoding: "utf8", stdio: ["pipe", "pipe", "inherit"], ...options });
}

try {
  let toml = readFileSync(WRANGLER_PATH, "utf8");

  if (toml.includes(PLACEHOLDER)) {
    console.log("1/4 Creando base de datos D1 'asamblea' en Cloudflare...");
    const out = run("npx wrangler d1 create asamblea");
    console.log(out);
    const match = out.match(/database_id\s*=\s*"([0-9a-f-]{36})"/i);
    if (!match) {
      throw new Error("No se pudo detectar el database_id. Copialo manualmente en wrangler.toml y vuelve a ejecutar.");
    }
    toml = toml.replace(PLACEHOLDER, match[1]);
    writeFileSync(WRANGLER_PATH, toml, "utf8");
    console.log(`database_id actualizado en wrangler.toml: ${match[1]}`);
  } else {
    console.log("1/4 wrangler.toml ya tiene un database_id configurado, saltando creacion de D1.");
  }

  console.log("2/4 Aplicando schema.sql en D1...");
  console.log(run("npx wrangler d1 execute asamblea --remote --file=schema.sql --yes"));

  console.log("3/4 Generando y guardando secreto TOKEN...");
  const token = process.env.TOKEN || randomBytes(24).toString("hex");
  execSync("npx wrangler secret put TOKEN", { input: `${token}\n`, stdio: ["pipe", "inherit", "inherit"] });

  console.log("4/4 Desplegando Worker...");
  const deployOut = run("npx wrangler deploy");
  console.log(deployOut);

  const urlMatch = deployOut.match(/https:\/\/[a-z0-9-]+\.[a-z0-9.-]+\.workers\.dev/i);
  const workerUrl = urlMatch ? urlMatch[0] : "https://tu-worker.workers.dev";

  console.log("\n===========================================================");
  console.log("  Asamblea instalada y desplegada con exito");
  console.log("===========================================================");
  console.log(`  Panel web:    ${workerUrl}`);
  console.log(`  Token:        ${token}`);
  console.log("");
  console.log("  Configuracion MCP (lista para pegar en Claude / Cursor / VS Code):");
  console.log(
    JSON.stringify(
      {
        mcpServers: {
          asamblea: {
            url: workerUrl,
            headers: { Authorization: `Bearer ${token}` },
          },
        },
      },
      null,
      2
    )
  );
  console.log("");
} catch (err) {
  console.error("\nError durante la instalacion:", err instanceof Error ? err.message : String(err));
  process.exit(1);
}
