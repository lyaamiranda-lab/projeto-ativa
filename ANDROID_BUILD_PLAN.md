# Ativa Habitus — plano de geração do pacote Android

## Identidade definida para a primeira publicação

- Nome do app: Ativa Habitus
- Nome no launcher: Ativa Hab.
- Package ID: `br.com.ativahabitus.app`
- Versão inicial: `1.0.0`
- Código inicial da versão: `1`
- Orientação: retrato (`portrait`)
- Modo: Trusted Web Activity (TWA), `standalone`
- Cor de tema: `#285b63`
- Cor de fundo: `#f6f5ef`
- Host definitivo: `ativahabitus.com.br`
- Start URL esperado após domínio ativo: `/`
- Manifesto esperado: `https://ativahabitus.com.br/manifest.webmanifest`

## Por que o projeto Android ainda não foi gerado

O domínio definitivo já está configurado no GitHub Pages e o Chrome confirmou conexão HTTPS segura em 07/12/2026. Os ícones PNG Android foram gerados automaticamente a partir da arte SVG aprovada, versionados no repositório e declarados no manifesto. Os três ícones PNG já estão versionados em `icons/` e declarados no manifesto. A pré-checagem Android e a qualidade do PWA passaram no commit `cf47a99`. A conferência visual local do ícone maskable também foi realizada. A validação pública dos arquivos no domínio e a geração/assinatura do pacote Android continuam pendentes.

## Etapas de geração

1. Confirmar que `https://ativahabitus.com.br/` abre o PWA.
2. Confirmar que `https://ativahabitus.com.br/manifest.webmanifest` responde corretamente.
3. [x] Gerar e versionar ícones PNG 192×192 e 512×512, incluindo a versão maskable, e declará-los no manifesto.\n4. Validar visualmente os ícones no domínio HTTPS e em diferentes máscaras Android.
6. Abrir PWABuilder, informar a URL final do PWA e selecionar Android / Trusted Web Activity.
7. Conferir os valores de host, start URL, package ID, nome, versão e cores listados acima.
8. Gerar o projeto/pacote e guardar o keystore em local seguro, fora do GitHub.
9. Testar o APK em aparelho Android antes de enviar o AAB.
10. Obter da Play Console a fingerprint SHA-256 do certificado de assinatura do app.
11. Publicar `/.well-known/assetlinks.json` com package ID e fingerprint corretos.
12. Validar a TWA sem barra do navegador e então enviar o AAB à Play Console.

## Regras de segurança

- Não colocar keystore, senha de assinatura, chave privada ou arquivo de credenciais no repositório.
- Não inventar fingerprint SHA-256 nem criar Digital Asset Links incompleto.
- O Package ID `br.com.ativahabitus.app` foi escolhido para a primeira versão; conferir que pode ser usado antes do primeiro envio. Após publicação, não o alterar.
- O AAB ainda não foi gerado; este documento é planejamento, não evidência de build concluído.

## Observação sobre versão

Usar `1.0.0` e `1` no primeiro pacote. Cada atualização posterior deve incrementar o código da versão.
