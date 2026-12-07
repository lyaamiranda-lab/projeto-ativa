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
      headers: { "user-agent": "AtivaHabitus-Production-Smoke-Test/1.0" },
    });
    const body = await response.text();
    responses.set(check.path, { response, body });
    if (!response.ok) {
      console.error(`FAIL ${check.path}: HTTP ${response.status}`);
      failed = true;
    } else if (response.url.startsWith("http://")) {
      console.error(`FAIL ${check.path}: redirected to insecure HTTP`);
      failed = true;
    } else {
      console.log(`PASS ${check.path}: HTTP ${response.status}, HTTPS`);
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
    for (const icon of manifest.icons) {
      const iconUrl = new URL(icon.src, manifestEntry.response.url);
      const iconResponse = await fetch(iconUrl, { redirect: "follow", signal: AbortSignal.timeout(20000) });
      if (!iconResponse.ok) throw new Error(`ícone indisponível: ${icon.src} (HTTP ${iconResponse.status})`);
    }
    console.log("PASS manifesto: JSON, identidade, modo standalone e ícones acessíveis");
  } catch (error) {
    console.error(`FAIL manifesto: ${error.message}`);
    failed = true;
  }
}

const wwwUrl = "https://www.ativahabitus.com.br/";
try {
  const response = await fetch(wwwUrl, { redirect: "follow", signal: AbortSignal.timeout(20000) });
  if (!response.ok) {
    console.error(`WARN www: HTTP ${response.status}; verificar redirecionamento/certificado`);
  } else {
    console.log(`PASS www: HTTP ${response.status}, destino final ${response.url}`);
  }
} catch (error) {
  console.warn(`WARN www: ${error.message}; verificar separadamente no navegador`);
}

if (failed) process.exit(1);
console.log("Verificação de produção concluída.");
