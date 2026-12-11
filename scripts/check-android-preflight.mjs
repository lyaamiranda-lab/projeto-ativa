import { existsSync, readFileSync } from "node:fs";

const checks = [];
const add = (label, ok, detail) => checks.push({ label, ok, detail });

const manifest = JSON.parse(readFileSync("manifest.webmanifest", "utf8"));
add("Manifesto PWA válido", manifest.name === "Ativa Habitus" && manifest.display === "standalone", "Nome e modo standalone");
add("Domínio oficial no CNAME", readFileSync("CNAME", "utf8").trim() === "ativahabitus.com.br", "ativahabitus.com.br");
const pngDimensions = path => {
  if (!existsSync(path)) return null;
  const bytes = readFileSync(path);
  if (bytes.length < 24 || bytes.toString("hex", 0, 8) !== "89504e470d0a1a0a") return null;
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
};
const icon192 = pngDimensions("icons/icon-192.png");
const icon512 = pngDimensions("icons/icon-512.png");
const iconMaskable = pngDimensions("icons/icon-maskable-512.png");
add("Ícone Android 192×192", icon192?.width === 192 && icon192?.height === 192, "PNG 192×192 válido");
add("Ícone Android 512×512", icon512?.width === 512 && icon512?.height === 512, "PNG 512×512 válido");
add("Ícone maskable 512×512", iconMaskable?.width === 512 && iconMaskable?.height === 512, "PNG maskable 512×512 válido");
add("Manifesto declara PNG Android", manifest.icons.some(i => i.src.endsWith(".png") && i.sizes?.includes("192")) &&
  manifest.icons.some(i => i.src.endsWith(".png") && i.sizes?.includes("512")), "192 e 512 PNG");
add("Application ID documentado", readFileSync("ANDROID_BUILD_PLAN.md", "utf8").includes("br.com.ativahabitus.app"), "br.com.ativahabitus.app");
let assetlinksValid = false;
let assetlinksDetail = "Arquivo ausente";
if (existsSync(".well-known/assetlinks.json")) {
  try {
    const links = JSON.parse(readFileSync(".well-known/assetlinks.json", "utf8"));
    const target = Array.isArray(links) ? links.find(item =>
      item?.relation?.includes("delegate_permission/common.handle_all_urls") &&
      item?.target?.namespace === "android_app" &&
      item?.target?.package_name === "br.com.ativahabitus.app"
    ) : null;
    const fingerprints = target?.target?.sha256_cert_fingerprints;
    assetlinksValid = Array.isArray(fingerprints) && fingerprints.length > 0 &&
      fingerprints.every(value => /^[A-F0-9]{2}(?::[A-F0-9]{2}){31}$/.test(value));
    assetlinksDetail = assetlinksValid
      ? "JSON válido, pacote correto e fingerprint SHA-256 sintaticamente válida; comparar com App signing no Play Console"
      : "JSON/pacote/fingerprint ausente ou inválido";
  } catch {
    assetlinksDetail = "JSON inválido";
  }
}
add("Digital Asset Links", assetlinksValid, assetlinksDetail);
// Procura artefatos de assinatura em qualquer subdiretório versionado no checkout.
const { readdirSync } = await import("node:fs");
const { join } = await import("node:path");
const sensitiveFileNames = [];
const scan = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) scan(fullPath);
    else if (/\.(jks|keystore|p12|pfx)$/i.test(entry.name) || /^key\.properties$/i.test(entry.name)) {
      sensitiveFileNames.push(fullPath);
    }
  }
};
scan(".");
add("Sem keystore/credenciais de assinatura no repositório", sensitiveFileNames.length === 0,
  sensitiveFileNames.length ? `Arquivos encontrados: ${sensitiveFileNames.join(", ")}` : "Nenhum artefato de assinatura encontrado");

// Confere os limites editoriais básicos da ficha antes de copiar para a Play Console.
const listingPath = "GOOGLE_PLAY_LISTING_DRAFT.md";
if (existsSync(listingPath)) {
  const listing = readFileSync(listingPath, "utf8");
  const shortDescription = listing.match(/## Descrição curta\\s*\\n([\\s\\S]*?)(?=\\n## )/)?.[1]?.trim() || "";
  const fullDescription = listing.match(/## Descrição completa\\s*\\n([\\s\\S]*?)(?=\\n## )/)?.[1]?.trim() || "";
  add("Descrição curta dentro do limite Play", shortDescription.length > 0 && shortDescription.length <= 80,
    `${shortDescription.length}/80 caracteres`);
  add("Descrição completa dentro do limite Play", fullDescription.length > 0 && fullDescription.length <= 4000,
    `${fullDescription.length}/4000 caracteres`);
} else {
  add("Rascunho da ficha Play presente", false, "GOOGLE_PLAY_LISTING_DRAFT.md ausente");
}

const privacyPath = "privacidade.html";
const deletionPath = "excluir-conta.html";
add("Política de privacidade e contato presentes",
  existsSync(privacyPath) && readFileSync(privacyPath, "utf8").includes("lyakarla@hotmail.com"),
  "Página pública e contato de suporte");
add("Página de exclusão e contato alternativo presentes",
  existsSync(deletionPath) && readFileSync(deletionPath, "utf8").includes("mailto:lyakarla@hotmail.com"),
  "Página pública com canal alternativo de suporte");

for (const c of checks) {
  console.log(`${c.ok ? "PASS" : "PENDENTE"} | ${c.label} | ${c.detail}`);
}
const pending = checks.filter(c => !c.ok);
console.log(`\nPré-checagem Android: ${checks.length - pending.length}/${checks.length} itens concluídos; ${pending.length} pendentes.`);
if (pending.length) console.log("Os itens pendentes são bloqueios conhecidos e não devem ser contornados com placeholders.");
