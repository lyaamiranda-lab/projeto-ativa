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

## Estado atual

O domínio definitivo está configurado no GitHub Pages e o Chrome confirmou conexão HTTPS segura em 07/12/2026. Os ícones PNG Android foram gerados automaticamente a partir da arte SVG aprovada, versionados no repositório e declarados no manifesto. A qualidade do PWA passou no commit `58d41ef` (execução GitHub Actions 48, 07/12/2026). A disponibilidade dos lembretes push em segundo plano ainda precisa ser confirmada operacionalmente no Android final e no agendamento do Supabase. O AAB Android foi gerado fora do repositório e a verificação criptográfica foi registrada para `br.com.ativahabitus.app`, versão 1.0.0.0 / código 1. Ainda faltam evidências do target SDK, instalação física e validação da TWA.

## Etapas de geração

1. [x] Confirmar que `https://ativahabitus.com.br/` abre o PWA.
2. [ ] Validar publicamente o manifesto, o service worker, as páginas legais e os ícones no domínio HTTPS.
3. [x] Gerar e versionar ícones PNG 192×192 e 512×512, incluindo a versão maskable, e declará-los no manifesto.
4. [x] Validar localmente as dimensões e a estrutura dos ícones.
5. [x] Gerar o AAB Android com Package ID `br.com.ativahabitus.app`; verificação criptográfica registrada anteriormente.
6. [ ] Conferir no AAB final o host, `applicationId`, versão/código, `targetSdkVersion` (36 ou superior) e permissões.
7. [ ] Confirmar que o keystore e as credenciais estão guardados em local seguro, fora do GitHub.
8. [ ] Testar a instalação/APK em aparelho Android físico.
9. [ ] Obter na Play Console a fingerprint SHA-256 do certificado **App signing**.
10. [ ] Comparar a fingerprint com `.well-known/assetlinks.json` e validar o endpoint HTTPS público.
11. [ ] Validar a TWA sem barra do navegador e enviar o AAB à Play Console.

## Regras de segurança

- Não colocar keystore, senha de assinatura, chave privada ou arquivo de credenciais no repositório.
- Não inventar fingerprint SHA-256 nem criar Digital Asset Links incompleto.
- O Package ID `br.com.ativahabitus.app` foi escolhido para a primeira versão; conferir que pode ser usado antes do primeiro envio. Após publicação, não o alterar.
- O AAB já foi gerado fora do repositório e teve verificação criptográfica registrada; este documento não contém o binário nem substitui a conferência final do artefato e do certificado App signing.

## Observação sobre versão

Usar `1.0.0` e `1` no primeiro pacote. Cada atualização posterior deve incrementar o código da versão.
