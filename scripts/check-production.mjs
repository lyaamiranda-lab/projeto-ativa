const base = "https://ativahabitus.com.br";
const checks = [
  { path: "/", type: "text/html" },
  { path: "/manifest.webmanifest", type: "application/manifest+json" },
  { path: "/service-worker.js", type: "javascript" },
  { path: "/privacidade.html", type: "text/html" },
  { path: "/excluir-conta.html", type: "text/html" },
];

let failed = false;
const responses = new Map();

for (const check of checks) {
  try {
    const response = await fetch(new URL(check.path, base), {
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
      headers: { "user-agent": "AtivaHabitus-Production-Smoke-Test/1.1" },
    });
    const body = await response.text();
    responses.set(check.path, { response, body });
    if (!response.ok) {
      console.error(`FAIL ${check.path}: HTTP ${response.status}`);
      failed = true;
    } else if (response.url.startsWith("http://")) {
      console.error(`FAIL ${check.path}: redirected to insecure HTTP`);
      failed = true;
    } else if (!response.headers.get("content-type")?.toLowerCase().includes(check.type)) {
      console.error(`FAIL ${check.path}: Content-Type inesperado (${response.headers.get("content-type")})`);
      failed = true;
    } else {
      console.log(`PASS ${check.path}: HTTP ${response.status}, HTTPS e Content-Type`);
    }
  } catch (error) {
    console.error(`FAIL ${check.path}: ${error.message}`);
    failed = true;
  }
}

const manifestEntry = responses.get("/manifest.webmanifest");
if (manifestEntry?.response.ok) {
  try {
    const manifest = JSON.parse(manifestEntry.body);
    if (manifest.name !== "Ativa Habitus") throw new Error("nome inesperado");
    if (manifest.display !== "standalone") throw new Error("display não é standalone");
    if (!manifest.start_url || !manifest.scope || !Array.isArray(manifest.icons) || !manifest.icons.length) {
      throw new Error("campos essenciais ou ícones ausentes");
    }
    const startUrl = new URL(manifest.start_url, manifestEntry.response.url);
    const scopeUrl = new URL(manifest.scope, manifestEntry.response.url);
    if (startUrl.origin !== new URL(base).origin || scopeUrl.origin !== new URL(base).origin) {
      throw new Error("start_url/scope fora do domínio oficial");
    }
    const required = new Set(["192x192", "512x512"]);
    for (const icon of manifest.icons) {
      const iconUrl = new URL(icon.src, manifestEntry.response.url);
      if (iconUrl.origin !== new URL(base).origin) throw new Error(`ícone fora do domínio oficial: ${icon.src}`);
      const iconResponse = await fetch(iconUrl, { redirect: "follow", signal: AbortSignal.timeout(20000) });
      if (!iconResponse.ok) throw new Error(`ícone indisponível: ${icon.src} (HTTP ${iconResponse.status})`);
      const bytes = new Uint8Array(await iconResponse.arrayBuffer());
      const isPng = bytes.length >= 24 &&
        bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
        bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
      if (icon.type === "image/png") {
        if (!isPng) throw new Error(`arquivo declarado PNG não tem assinatura PNG: ${icon.src}`);
        const width = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(16);
        const height = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(20);
        if (icon.sizes !== `${width}x${height}`) {
          throw new Error(`dimensão declarada ${icon.sizes} difere do arquivo ${width}x${height}: ${icon.src}`);
        }
        if (required.has(icon.sizes)) required.delete(icon.sizes);
        console.log(`PASS ícone PNG ${icon.sizes}: ${icon.src}`);
      } else if (!iconResponse.headers.get("content-type")?.toLowerCase().includes("image/svg+xml")) {
        throw new Error(`tipo de conteúdo inesperado para ícone SVG: ${icon.src}`);
      }
    }
    if (required.size) throw new Error(`ícones PNG obrigatórios ausentes: ${[...required].join(", ")}`);
    if (!manifest.icons.some((icon) => icon.purpose?.split(/\s+/).includes("maskable") && icon.type === "image/png")) {
      throw new Error("ícone PNG maskable ausente");
    }
    console.log("PASS manifesto: JSON, identidade, escopo, standalone e ícones públicos válidos");
  } catch (error) {
    console.error(`FAIL manifesto: ${error.message}`);
    failed = true;
  }
}

const wwwUrl = "https://www.ativahabitus.com.br/";
try {
  const response = await fetch(wwwUrl, { redirect: "follow", signal: AbortSignal.timeout(20000) });
  if (!response.ok || response.url.startsWith("http://")) {
    console.error(`FAIL www: HTTP ${response.status}, destino final ${response.url}`);
    failed = true;
  } else {
    console.log(`PASS www: HTTP ${response.status}, destino final ${response.url}`);
  }
} catch (error) {
  console.error(`FAIL www: ${error.message}`);
  failed = true;
}


const assetlinksPath = "/.well-known/assetlinks.json";
try {
  const response = await fetch(new URL(assetlinksPath, base), {
    redirect: "follow",
    signal: AbortSignal.timeout(20000),
    headers: { "user-agent": "AtivaHabitus-Production-Smoke-Test/1.2" },
  });
  if (!response.ok || response.url.startsWith("http://")) {
    throw new Error(`HTTP ${response.status}, destino final ${response.url}`);
  }
  if (!response.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    throw new Error(`Content-Type inesperado (${response.headers.get("content-type")})`);
  }
  const links = await response.json();
  const target = Array.isArray(links) ? links.find(item =>
    item?.relation?.includes("delegate_permission/common.handle_all_urls") &&
    item?.target?.namespace === "android_app" &&
    item?.target?.package_name === "br.com.ativahabitus.app"
  ) : null;
  const fingerprints = target?.target?.sha256_cert_fingerprints;
  if (!Array.isArray(fingerprints) || !fingerprints.length ||
      !fingerprints.every(value => /^[A-F0-9]{2}(?::[A-F0-9]{2}){31}$/.test(value))) {
    throw new Error("relação, pacote Android ou fingerprint SHA-256 ausente/inválido");
  }
  console.log(`PASS ${assetlinksPath}: HTTPS, JSON, pacote Android e fingerprint sintaticamente válida`);
  console.log("ATENÇÃO: comparar a fingerprint com o certificado App signing no Play Console.");
} catch (error) {
  console.error(`FAIL ${assetlinksPath}: ${error.message}`);
  failed = true;
}

if (failed) process.exit(1);
console.log("Verificação de produção concluída.");
