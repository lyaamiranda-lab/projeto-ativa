import { existsSync, readFileSync } from "node:fs";

const checks = [];
const add = (label, ok, detail) => checks.push({ label, ok, detail });

const manifest = JSON.parse(readFileSync("manifest.webmanifest", "utf8"));
add("Manifesto PWA válido", manifest.name === "Ativa Habitus" && manifest.display === "standalone", "Nome e modo standalone");
add("Domínio oficial no CNAME", readFileSync("CNAME", "utf8").trim() === "ativahabitus.com.br", "ativahabitus.com.br");
add("Ícone Android 192×192", existsSync("icons/icon-192.png"), "icons/icon-192.png");
add("Ícone Android 512×512", existsSync("icons/icon-512.png"), "icons/icon-512.png");
add("Ícone maskable 512×512", existsSync("icons/icon-maskable-512.png"), "icons/icon-maskable-512.png");
add("Manifesto declara PNG Android", manifest.icons.some(i => i.src.endsWith(".png") && i.sizes?.includes("192")) &&
  manifest.icons.some(i => i.src.endsWith(".png") && i.sizes?.includes("512")), "192 e 512 PNG");
add("Application ID documentado", readFileSync("ANDROID_BUILD_PLAN.md", "utf8").includes("br.com.ativahabitus.app"), "br.com.ativahabitus.app");
add("Sem assetlinks prematuro", !existsSync(".well-known/assetlinks.json"), "Criar somente após certificado SHA-256 real");
add("Sem keystore no repositório", !existsSync("android.keystore") && !existsSync("upload-keystore.jks"), "Chave de assinatura deve ficar fora do GitHub");

for (const c of checks) {
  console.log(`${c.ok ? "PASS" : "PENDENTE"} | ${c.label} | ${c.detail}`);
}
const pending = checks.filter(c => !c.ok);
console.log(`\nPré-checagem Android: ${checks.length - pending.length}/${checks.length} itens concluídos; ${pending.length} pendentes.`);
if (pending.length) console.log("Os itens pendentes são bloqueios conhecidos e não devem ser contornados com placeholders.");
