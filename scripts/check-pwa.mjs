import { readFileSync, existsSync } from "node:fs";

const errors = [];
const required = [
  "index.html",
  "manifest.webmanifest",
  "service-worker.js",
  "supabase/functions/send-habit-reminders/index.ts",
  "supabase-config.js",
  "privacidade.html",
  "excluir-conta.html",
  "CNAME",
  "icons/icon.svg",
  "icons/icon-maskable.svg",
];

for (const file of required) {
  if (!existsSync(file)) errors.push(`Arquivo obrigatório ausente: ${file}`);
}

let manifest;
try {
  manifest = JSON.parse(readFileSync("manifest.webmanifest", "utf8"));
} catch (error) {
  errors.push(`manifest.webmanifest não contém JSON válido: ${error.message}`);
}

if (manifest) {
  if (manifest.name !== "Ativa Habitus") errors.push("Nome do manifesto diferente de Ativa Habitus");
  if (!manifest.start_url) errors.push("Manifesto sem start_url");
  if (!manifest.scope) errors.push("Manifesto sem scope");
  if (manifest.display !== "standalone") errors.push("display deve ser standalone");
  if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) {
    errors.push("Manifesto sem ícones");
  } else {
    for (const icon of manifest.icons) {
      if (!icon.src) errors.push("Ícone sem src no manifesto");
      else if (!existsSync(icon.src.replace(/^\.\//, ""))) errors.push(`Ícone referenciado não encontrado: ${icon.src}`);
    }
  }
}


if (existsSync("service-worker.js")) {
  const worker = readFileSync("service-worker.js", "utf8");
  if (worker.includes("/projeto-ativa/")) {
    errors.push("Service worker ainda contém caminho absoluto da hospedagem antiga");
  }
  if (!worker.includes("payload.url || './'")) {
    errors.push("Fallback de destino das notificações deve ser relativo ao escopo do app");
  }
}

const reminderFunction = "supabase/functions/send-habit-reminders/index.ts";
if (existsSync(reminderFunction)) {
  const source = readFileSync(reminderFunction, "utf8");
  if (source.includes('/projeto-ativa/')) {
    errors.push("Edge Function de lembretes ainda contém caminho absoluto da hospedagem antiga");
  }
}

if (existsSync("CNAME")) {
  const domain = readFileSync("CNAME", "utf8").trim();
  if (domain !== "ativahabitus.com.br") errors.push(`CNAME inesperado: ${domain}`);
}

if (errors.length) {
  console.error("Falha nas verificações PWA:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Verificações básicas PWA concluídas com sucesso.");
console.log("Manifesto JSON, arquivos essenciais, ícones declarados e CNAME conferidos.");
