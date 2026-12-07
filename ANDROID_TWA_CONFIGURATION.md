# Ativa Habitus — parâmetros de empacotamento TWA

Este documento reúne os valores definidos para preencher o PWABuilder/Bubblewrap. O domínio personalizado e HTTPS foram confirmados pela usuária em 07/12/2026. Os ícones PNG Android já estão versionados no repositório e declarados no manifesto. Este documento ainda não é um projeto Android compilável e não representa um AAB gerado.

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
- O package ID deve ser conferido na Play Console antes do primeiro envio. Depois da publicação, não deve ser alterado.

## Geração

1. Abrir PWABuilder e informar `https://ativahabitus.com.br/`.
2. Selecionar Android / Trusted Web Activity.
3. Conferir host, start URL e manifesto detectados.
4. Preencher os valores da tabela acima.
5. Gerar o projeto Android e revisar o `applicationId`, `versionName`, `versionCode`, `targetSdkVersion` e permissões.
6. Gerar/guardar a chave de upload em local seguro, fora do GitHub.
7. Gerar APK para teste e AAB assinado para a Play Console.
8. Ativar Play App Signing se aplicável e registrar a fingerprint SHA-256 do certificado de assinatura do app.
9. Criar Digital Asset Links em `/.well-known/assetlinks.json` somente com o package ID e a fingerprint reais.
10. Validar a TWA verificada no aparelho antes de enviar o AAB.

## Segurança da assinatura

- Nunca enviar keystore, senha, arquivo de propriedades ou chave privada para o repositório.
- Manter pelo menos duas cópias seguras da chave de upload e das senhas, em locais controlados.
- Não usar fingerprint da chave de upload no Digital Asset Links quando a TWA exigir a fingerprint do certificado de assinatura do app.
- Não publicar `assetlinks.json` com valores de exemplo ou placeholders.

## Ícones

Os arquivos PNG de trabalho foram entregues separadamente nesta conversa:
- `icon-192.png`
- `icon-512.png`
- `icon-maskable-512.png`

Eles precisam ser conferidos visualmente em máscaras Android e adicionados ao repositório/manifesto antes do build final. O manifesto atualmente publicado declara SVG; não presumir que o pacote Android final já está pronto.

## Saída esperada

- Projeto Android TWA gerado pelo PWABuilder/Bubblewrap.
- APK de teste instalado e validado em aparelho físico.
- AAB de release assinado.
- Keystore de upload guardado fora do GitHub.
- Digital Asset Links publicado e validado.
- Evidência da versão/código e do target SDK usados no build.
