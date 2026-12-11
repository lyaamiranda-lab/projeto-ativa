# Ativa Habitus — parâmetros de empacotamento TWA

Este documento reúne os valores definidos para preencher o PWABuilder/Bubblewrap. O domínio personalizado e HTTPS foram confirmados pela usuária em 07/12/2026. Os ícones PNG Android já estão versionados no repositório e declarados no manifesto. O workflow PWA quality checks passou na execução 48 em 07/12/2026. O AAB Android foi gerado fora do repositório e sua verificação criptográfica foi registrada anteriormente para `br.com.ativahabitus.app`, versão 1.0.0.0 / código 1. Este documento continua sendo apenas a referência dos parâmetros; não contém o projeto compilável nem o binário.

## Valores do aplicativo

| Campo | Valor |
|---|---|
| Nome do aplicativo | Ativa Habitus |
| Nome curto | Ativa Hab. |
| Package ID / Application ID | br.com.ativahabitus.app |
| Versão | 1.0.0 |
| Version code | 1 |
| Host | ativahabitus.com.br |
| Start URL | / |
| Manifest URL | https://ativahabitus.com.br/manifest.webmanifest |
| Display | standalone |
| Orientação | portrait |
| Cor de tema | #285b63 |
| Cor de fundo | #f6f5ef |
| Idioma | pt-BR |

## Pré-condições obrigatórias

- O DNS do domínio deve apontar corretamente para o GitHub Pages.
- O domínio personalizado deve estar salvo nas configurações Pages do GitHub.
- HTTPS deve estar ativo e sem erros de certificado.
- A página inicial, manifesto, service worker, política de privacidade e página de exclusão devem responder pelo domínio final.
- [x] O manifesto declara ícones PNG adequados para Android, incluindo ícone maskable 512 × 512.
- O package ID do AAB verificado é `br.com.ativahabitus.app`; não usar o identificador antigo `br.com.ativahabitus.twa`.
- Conferir os metadados do AAB final e o `targetSdkVersion` real (36 ou superior) antes do envio.

## Geração

1. O AAB/TWA já foi gerado fora do repositório e a verificação criptográfica foi registrada para `br.com.ativahabitus.app`.
2. Antes do envio, conferir no artefato final `applicationId`, `versionName`, `versionCode`, `targetSdkVersion` (36 ou superior) e permissões.
3. Guardar AAB e chave de upload em local seguro, fora do GitHub.
4. Conferir no Play Console o certificado **App signing** e comparar sua fingerprint SHA-256 com `.well-known/assetlinks.json`.
5. Validar o endpoint público Digital Asset Links e testar a TWA verificada em aparelho Android.

## Segurança da assinatura

- Nunca enviar keystore, senha, arquivo de propriedades ou chave privada para o repositório.
- Manter pelo menos duas cópias seguras da chave de upload e das senhas, em locais controlados.
- Não usar fingerprint da chave de upload no Digital Asset Links quando a TWA exigir a fingerprint do certificado de assinatura do app.
- Não publicar `assetlinks.json` com valores de exemplo ou placeholders.

## Ícones

Os arquivos PNG `icon-192.png`, `icon-512.png` e `icon-maskable-512.png` já estão versionados no repositório e declarados no manifesto. Ainda é necessário conferir visualmente as máscaras Android antes do build final.

## Saída esperada

- AAB de release gerado e verificado anteriormente; manter o artefato final fora do GitHub.
- APK de teste instalado e validado em aparelho físico (pendente de evidência).
- Keystore de upload guardado fora do GitHub.
- Digital Asset Links comparado com o certificado App signing e validado publicamente (pendente).
- Evidência da versão/código e do target SDK usados no build.
