# Ativa Habitus — preparação para Google Play

Documento de trabalho para a primeira publicação Android. Não contém chaves privadas, senhas ou fingerprints.

## Estado conhecido

- PWA publicada em HTTPS: https://lyaamiranda-lab.github.io/projeto-ativa/
- Manifesto: `manifest.webmanifest`
- Nome: Ativa Habitus
- Nome curto: Ativa Hab.
- Cor de tema: `#285b63`
- Ícones vetoriais: `icons/icon.svg` e `icons/icon-maskable.svg`
- Backend: Supabase; exclusão de conta implementada no código como Edge Function `delete-account`.
- Ainda não existe pacote Android AAB no repositório.
- Ainda não há `/.well-known/assetlinks.json`; isso é esperado até definir o identificador do pacote e as chaves de assinatura.

## Atenção: domínio e Digital Asset Links

A URL atual é um GitHub Pages de projeto (`https://lyaamiranda-lab.github.io/projeto-ativa/`), ou seja, o aplicativo está em um caminho dentro do host `lyaamiranda-lab.github.io`. O arquivo Digital Asset Links precisa estar disponível na raiz do host em `https://lyaamiranda-lab.github.io/.well-known/assetlinks.json`, não dentro de `/projeto-ativa/`. Como esse host pode ser compartilhado com outros repositórios e não é um domínio próprio do projeto, não devemos presumir que seja possível publicar e manter esse arquivo na raiz com segurança.

**Caminho recomendado antes de gerar o TWA:** avaliar um domínio próprio para o Ativa Habitus e apontar o GitHub Pages para ele (ou escolher uma hospedagem que permita servir o diretório `.well-known` na raiz do domínio). Só depois disso configurar o PWABuilder e gerar o `assetlinks.json`. Não gerar um arquivo com package ID ou fingerprint fictícios.

## Ícones para empacotamento

O manifesto atual declara ícones SVG. Para o pacote Android, preparar também arquivos PNG quadrados, preferencialmente 512×512 sem sombras, e uma versão maskable PNG com área segura. O PWABuilder recomenda PNG 512×512 para o ícone principal e PNG maskable para o campo de ícone adaptável.

## Valores que precisam ser decididos antes de gerar o pacote

1. **Application ID / Package ID:** escolher um identificador permanente e exclusivo, em formato de domínio invertido (exemplo apenas ilustrativo: `br.com.exemplo.ativahabitus`). Não publicar antes de confirmar, pois o identificador será a identidade do app na loja.
2. **Versão inicial:** sugestão de trabalho `1.0.0`, código de versão `1`.
3. **Nome do desenvolvedor:** usar o nome que será exibido na ficha da loja, conforme a conta Play Console.

## Requisitos de build Android

- Gerar um pacote Android como Trusted Web Activity (TWA), usando PWABuilder/Bubblewrap.
- Confirmar que o build usa `targetSdkVersion 36` ou superior para cumprir o requisito vigente do Google Play para novos apps desde 31/08/2026.
- Gerar e guardar o arquivo AAB para envio à Play Console.
- Guardar com segurança o keystore e as credenciais de assinatura. Nunca colocar esses arquivos ou senhas no GitHub.
- Testar o APK em um aparelho Android real antes de enviar o AAB.
- Configurar Digital Asset Links em `/.well-known/assetlinks.json` com o package ID e o SHA-256 correto do certificado de assinatura.
- Se o Google Play App Signing for ativado, conferir o fingerprint do **App signing key certificate** na Play Console e atualizar o `assetlinks.json` com esse fingerprint. O fingerprint da chave de upload pode ser diferente.

## Checklist de qualidade e políticas

- [ ] Fluxo de exclusão de conta testado com conta secundária descartável; confirmar exclusão no Supabase Auth e cascatas de dados.
- [ ] Política de privacidade publicada e revisada.
- [ ] Página externa de solicitação de exclusão publicada e acessível.
- [ ] Testar cadastro, login, recuperação de senha e sincronização em dois aparelhos.
- [ ] Testar notificações push e revogação da inscrição.
- [ ] Testar backup, restauração e preservação de dados locais.
- [ ] Testar modo offline, abertura após atualização e navegação para páginas de privacidade/exclusão.
- [ ] Preparar classificação indicativa, público-alvo, declaração de dados e ficha da loja na Play Console.
- [ ] Para conta pessoal nova sujeita à regra de teste fechado, concluir o teste exigido pela Play Console antes de solicitar acesso à produção.

## Limitações importantes

- O identificador do pacote e o certificado de assinatura não podem ser inventados antes da geração do pacote.
- O `assetlinks.json` só pode ser finalizado depois de conhecidos o identificador do pacote e o fingerprint do certificado.
- O arquivo AAB só poderá ser gerado após a ferramenta de empacotamento produzir o projeto Android e sua assinatura.
- O requisito de API deve ser confirmado novamente no momento do build, pois a política do Google Play pode mudar.
