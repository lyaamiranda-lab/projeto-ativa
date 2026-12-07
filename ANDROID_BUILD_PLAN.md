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

O domínio definitivo já está configurado no GitHub Pages e o Chrome confirmou conexão HTTPS segura em 07/12/2026. A geração da TWA ainda depende de validar o manifesto/arquivos públicos no domínio final e integrar os ícones PNG Android ao manifesto.

## Etapas de geração

1. Confirmar que `https://ativahabitus.com.br/` abre o PWA.
2. Confirmar que `https://ativahabitus.com.br/manifest.webmanifest` responde corretamente.
3. Publicar e validar ícones PNG 512×512, incluindo a versão maskable, no manifesto e na origem HTTPS.
4. Abrir PWABuilder, informar a URL final do PWA e selecionar Android / Trusted Web Activity.
5. Conferir os valores de host, start URL, package ID, nome, versão e cores listados acima.
6. Gerar o projeto/pacote e guardar o keystore em local seguro, fora do GitHub.
7. Testar o APK em aparelho Android antes de enviar o AAB.
8. Obter da Play Console a fingerprint SHA-256 do certificado de assinatura do app.
9. Publicar `/.well-known/assetlinks.json` com package ID e fingerprint corretos.
10. Validar a TWA sem barra do navegador e então enviar o AAB à Play Console.

## Regras de segurança

- Não colocar keystore, senha de assinatura, chave privada ou arquivo de credenciais no repositório.
- Não inventar fingerprint SHA-256 nem criar Digital Asset Links incompleto.
- O Package ID `br.com.ativahabitus.app` foi escolhido para a primeira versão; conferir que pode ser usado antes do primeiro envio. Após publicação, não o alterar.
- O AAB ainda não foi gerado; este documento é planejamento, não evidência de build concluído.

## Observação sobre versão

Usar `1.0.0` e `1` no primeiro pacote. Cada atualização posterior deve incrementar o código da versão.
