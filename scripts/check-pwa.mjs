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
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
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
  if (!worker.includes("  './icons/icon-192.png',") || !worker.includes("icon: './icons/icon-192.png'")) {
    errors.push("Service worker deve usar o ícone PNG para notificações e incluí-lo no cache offline");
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


const securityFiles = [
  "supabase/functions/delete-account/index.ts",
  "supabase/migrations/20261112_protected_sync.sql",
  "supabase/migrations/20261127_habit_push_notifications.sql",
  "privacidade.html",
  "excluir-conta.html",
];
for (const file of securityFiles) {
  if (!existsSync(file)) errors.push(`Arquivo de segurança/documentação ausente: ${file}`);
}

if (existsSync("supabase/functions/send-habit-reminders/index.ts")) {
  const reminders = readFileSync("supabase/functions/send-habit-reminders/index.ts", "utf8");
  if (!reminders.includes("diagnosticTargets") || !reminders.includes("requestBody?.subscription_id")) {
    errors.push("Modo de teste push deve limitar o envio a uma inscrição explicitamente selecionada");
  }
}

if (existsSync("supabase/functions/delete-account/index.ts")) {
  const deletion = readFileSync("supabase/functions/delete-account/index.ts", "utf8");
  if (!deletion.includes('auth.getUser(token)')) errors.push("Exclusão de conta deve validar a sessão do usuário no Supabase Auth");
  if (!deletion.includes('admin.auth.admin.deleteUser(userId)')) errors.push("Exclusão de conta não chama a remoção administrativa do usuário autenticado");
  if (!deletion.includes('const { data: authData, error: authError } = await authClient.auth.getUser(token)')) {
    errors.push("Exclusão deve validar o token Bearer antes de identificar a conta");
  }
  if (!deletion.includes('SUPABASE_SERVICE_ROLE_KEY')) errors.push("Exclusão deve usar a chave administrativa somente no servidor");
  if (deletion.includes('.from("user_app_data").delete()') || deletion.includes('.from("push_subscriptions").delete()')) {
    errors.push("Exclusão deve evitar limpeza sequencial; usar as chaves estrangeiras em cascata");
  }
  if (deletion.includes('SUPABASE_SERVICE_ROLE_KEY') && deletion.includes('localStorage')) errors.push("Possível exposição indevida de chave administrativa no código de cliente");
}

if (existsSync("supabase/migrations/20261127_habit_push_notifications.sql")) {
  const pushSql = readFileSync("supabase/migrations/20261127_habit_push_notifications.sql", "utf8");
  if (!pushSql.includes("enable row level security")) errors.push("Migração de notificações deve habilitar RLS");
  if (!pushSql.includes("auth.uid() = user_id")) errors.push("Inscrições push devem ser limitadas ao próprio usuário");
  if (!pushSql.includes("unique(subscription_id, habit_id, local_date)")) errors.push("Log push deve impedir notificações duplicadas no mesmo dia");
}

if (existsSync("supabase/migrations/20261112_protected_sync.sql")) {
  const syncSql = readFileSync("supabase/migrations/20261112_protected_sync.sql", "utf8");
  if (!syncSql.includes("security invoker")) errors.push("Função de sincronização deve operar com privilégios do invocador");
  if (!syncSql.includes("auth.uid() is null")) errors.push("Função de sincronização deve exigir usuário autenticado");
  if (!syncSql.includes("is not distinct from p_expected_updated_at")) errors.push("Sincronização protegida deve validar a versão esperada");
}


for (const clientFile of ["index.html", "supabase-config.js", "service-worker.js"]) {
  if (!existsSync(clientFile)) continue;
  const clientSource = readFileSync(clientFile, "utf8");
  if (/SUPABASE_SERVICE_ROLE_KEY|VAPID_PRIVATE_KEY|HABIT_PUSH_CRON_SECRET|sb_secret_[A-Za-z0-9_-]+/.test(clientSource)) {
    errors.push(`Possível segredo administrativo encontrado em arquivo público: ${clientFile}`);
  }
}

if (existsSync("privacidade.html")) {
  const privacy = readFileSync("privacidade.html", "utf8");
  if (!privacy.includes("lyakarla@hotmail.com")) errors.push("Política de privacidade sem contato de suporte");
  if (!privacy.includes("excluir-conta.html") && !privacy.includes("Excluir minha conta")) errors.push("Política deve explicar como excluir a conta");
}

if (existsSync("excluir-conta.html")) {
  const deletionPage = readFileSync("excluir-conta.html", "utf8");
  if (!deletionPage.includes("mailto:lyakarla@hotmail.com")) errors.push("Página de exclusão sem contato alternativo de suporte");
  if (!deletionPage.includes("Ajustes")) errors.push("Página de exclusão sem instruções no aplicativo");
}

if (errors.length) {
  console.error("Falha nas verificações PWA:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("Verificações básicas PWA concluídas com sucesso.");
console.log("Manifesto JSON, arquivos essenciais, ícones declarados e CNAME conferidos.");
