# Ativa Habitus — preparação para Google Play

Documento de trabalho para a primeira publicação Android. Não contém chaves privadas ou senhas. A fingerprint pública usada em Digital Asset Links está no arquivo próprio e precisa de conferência com o certificado App signing.

## Estado conhecido

- Domínio próprio: https://ativahabitus.com.br, DNS validado pelo GitHub Pages e HTTPS confirmado no Chrome em 07/12/2026.
- Arquivo `CNAME` criado na raiz do repositório com `ativahabitus.com.br`.
- Guia de conexão do domínio: `DOMAIN_SETUP.md`.
- Parâmetros TWA organizados em `ANDROID_TWA_CONFIGURATION.md`.
- Conteúdo da ficha da loja revisado em `GOOGLE_PLAY_LISTING_DRAFT.md`.
- Plano de QA ampliado com evidência do workflow automático em `ANDROID_QA_TEST_PLAN.md`.
- PWA publicada no domínio próprio: https://ativahabitus.com.br/ (endereço antigo do GitHub Pages mantido durante a transição).
- Manifesto: `manifest.webmanifest`
- Nome: Ativa Habitus
- Nome curto: Ativa Hab.
- Package ID do AAB gerado e verificado: `br.com.ativahabitus.app` (não usar o identificador antigo `br.com.ativahabitus.twa`)
- Cor de tema: `#285b63`
- Ícones vetoriais: `icons/icon.svg` e `icons/icon-maskable.svg`
- Backend: Supabase; exclusão de conta implementada no código como Edge Function `delete-account`.
- O AAB Android foi gerado fora do repositório; a revisão anterior registrou a verificação criptográfica do pacote `br.com.ativahabitus.app`, versão 1.0.0.0 / código 1. O arquivo binário e a chave de upload não devem ser armazenados no GitHub.
- O arquivo `/.well-known/assetlinks.json` já existe no repositório. A fingerprint nele registrada ainda precisa ser comparada com o certificado **App signing** da Play Console e o endpoint público precisa ser validado.

## Domínio próprio e Digital Asset Links

O domínio `ativahabitus.com.br` está configurado no Registro.br e no GitHub Pages. Os quatro registros A e o CNAME `www` foram cadastrados; o GitHub informou `DNS check successful`, emitiu o certificado e o Chrome confirmou `A conexão é segura` em 07/12/2026.

Próximas etapas, ainda pendentes:

1. [x] Configurar os quatro registros A e CNAME no Registro.br.
2. [x] Cadastrar `ativahabitus.com.br` como domínio personalizado nas configurações Pages.
3. [x] Confirmar DNS e HTTPS; Chrome confirmou conexão segura.
4. [x] A usuária confirmou abertura segura de `www` e login/carregamento de dados no domínio próprio.
5. [x] A usuária confirmou atualização de Site URL e Redirect URLs no Supabase.
6. [ ] Validar por acesso externo manifesto, service worker, privacidade, exclusão e `/.well-known/assetlinks.json` após a última implantação.
7. [ ] Comparar a fingerprint publicada no `assetlinks.json` com o certificado **App signing** da Play Console. O arquivo já existe; não recriar sem necessidade.

O arquivo Digital Asset Links precisa estar disponível na raiz do host em `https://ativahabitus.com.br/.well-known/assetlinks.json`, não em uma subpasta do app. O arquivo já está no repositório, mas não considerar a associação validada até comparar a fingerprint com o certificado App signing e testar o endpoint publicado.

## Ícones para empacotamento

Os arquivos PNG `icon-192.png`, `icon-512.png` e `icon-maskable-512.png` agora são gerados automaticamente a partir da arte SVG aprovada e estão versionados no repositório. O manifesto declara os três PNGs, mantendo os SVGs como alternativas. Antes do build final, conferir visualmente em diferentes máscaras Android; o ícone adaptável deve manter a arte dentro da área segura.

## Metadados do pacote Android já gerado

1. **Application ID / Package ID:** `br.com.ativahabitus.app`, usado no AAB gerado e verificado anteriormente. Não publicar o pacote antigo `br.com.ativahabitus.twa`.
2. **Versão registrada no AAB verificado:** `1.0.0.0`, código `1`. Confirmar os metadados do arquivo final antes do envio.
3. **Nome do desenvolvedor:** usar o nome que será exibido na ficha da loja, conforme a conta Play Console.

## Requisitos de build Android

- O AAB/TWA foi gerado e verificado anteriormente; antes do envio, confirmar no arquivo final que `targetSdkVersion` é 36 ou superior e que versão/código correspondem ao pacote aprovado.
- Manter o arquivo AAB final e a chave de upload em armazenamento seguro, fora do GitHub.
- Guardar com segurança o keystore e as credenciais de assinatura. Nunca colocar esses arquivos ou senhas no GitHub.
- Testar o APK em um aparelho Android real antes de enviar o AAB.
- Configurar Digital Asset Links em `/.well-known/assetlinks.json` com o package ID e o SHA-256 correto do certificado de assinatura.
- Se o Google Play App Signing for ativado, conferir o fingerprint do **App signing key certificate** na Play Console e atualizar o `assetlinks.json` com esse fingerprint. O fingerprint da chave de upload pode ser diferente.

## Checklist de qualidade e políticas

- [x] Zona DNS configurada e validada pelo GitHub Pages.
- [x] Domínio personalizado cadastrado nas configurações Pages do GitHub.
- [x] HTTPS ativo e conexão segura confirmada em https://ativahabitus.com.br.
- [x] Validar abertura de `www` com conexão segura (confirmação da usuária).
- [ ] Validar manifesto, service worker, privacidade, exclusão e Digital Asset Links no domínio próprio por acesso externo.
- [x] Atualizar Site URL e Redirect URLs do Supabase para o domínio próprio; a usuária confirmou login e dados carregados no novo domínio.
- [ ] Fluxo de exclusão de conta testado com conta secundária descartável; confirmar exclusão no Supabase Auth e cascatas de dados.
- [ ] Confirmar por acesso externo a publicação e o conteúdo da política de privacidade.
- [ ] Confirmar por acesso externo a página de solicitação de exclusão.
- [ ] Testar recuperação de senha, confirmação de e-mail e sincronização em segundo dispositivo no domínio próprio.
- [ ] Testar cadastro, login, recuperação de senha e sincronização em dois aparelhos.
- [x] Ajustado no código do service worker e da Edge Function de lembretes: os destinos de notificação agora são relativos ao escopo do app (`./`), funcionando tanto no endereço antigo quanto no domínio próprio.
- [ ] Confirmar operacionalmente a entrega de push com o app fechado na versão Android final; código e service worker existem, mas agendamento e envio em produção ainda não foram comprovados nesta revisão.
- [ ] Validar o clique na notificação após a migração do domínio e testar revogação da inscrição.
- [x] Removido fallback de contato fictício `admin@example.com` da Edge Function; o assunto VAPID padrão agora usa o e-mail de suporte do projeto.
- [x] Revisão estática inicial do código e ampliação dos testes automatizados do repositório.
- [x] Workflow GitHub Actions `PWA quality checks` aprovado no commit `8bd2ea7bb7304779c8dfb4a09426fd3da4eb87e2` em 04/12/2026.
- [x] GitHub Actions `PWA quality checks` aprovado no commit `0423cdc32f2c9c33c36975dfa3b10d128b2499ae` (execução 32, 07/12/2026).\n- [x] Workflow `Generate Android PNG icons` executado com sucesso; PNGs 192×192 e 512×512, incluindo maskable, foram gerados e versionados.\n- [x] PWA quality checks aprovado no commit `58d41efc69a22e0ae40e4284f16a2a6edae7279b` (execução 48, 07/12/2026).
- [x] Android build preflight aprovado no commit `3ac915b8f7963242c50619781476ebdc5b6c6a33` (11/12/2026).
- [x] PWA quality checks aprovado no commit `10260e2fb0224a42e1cb10ed0b83b617a9223426` (11/12/2026).
- [x] GitHub Pages concluiu a implantação do mesmo commit com sucesso (execução 319).
- [ ] Executar os testes manuais descritos em `ANDROID_QA_TEST_PLAN.md` em aparelho/navegador e com conta descartável.
- [ ] Testar backup, restauração e preservação de dados locais.
- [ ] Testar modo offline, abertura após atualização e navegação para páginas de privacidade/exclusão.
- [x] Preparar texto editorial da ficha da loja e orientações para capturas reais em `GOOGLE_PLAY_LISTING_DRAFT.md`.
- [ ] Confirmar classificação indicativa, público-alvo, declaração de dados e ficha da loja na Play Console.
- [ ] Para conta pessoal nova sujeita à regra de teste fechado, concluir o teste exigido pela Play Console antes de solicitar acesso à produção.

## Limitações importantes

- O pacote `br.com.ativahabitus.app` e um AAB verificado já foram registrados no histórico do projeto; a conferência do certificado App signing da Play Console continua pendente.
- O `assetlinks.json` já existe no repositório, mas sua validade de associação depende da comparação da fingerprint com o certificado App signing e da validação do endpoint publicado.
- O AAB binário e o keystore devem permanecer fora do repositório.
- O requisito de API deve ser confirmado novamente no momento do build, pois a política do Google Play pode mudar.


## Resultado da revisão técnica complementar — 11/12/2026

- A identidade Android permanece definida como `br.com.ativahabitus.app`; o arquivo `.well-known/assetlinks.json` contém uma fingerprint SHA-256 com formato válido. **Ainda não está confirmada** contra o certificado App signing da Play Console.
- O preflight Android automático passou no commit `0309a467e562140f931e90a60b6060edfe97839b` (execução 11). Ele verifica manifesto, ícones, package ID documentado, JSON do Digital Asset Links, ausência de keystore no checkout, limites da ficha e presença das páginas legais. Isso não compila nem valida um AAB.
- O repositório atual contém o PWA e documentação, mas não contém projeto Android/Gradle nem o AAB binário. O AAB citado no histórico foi gerado fora do repositório; não foi possível reabrir esse arquivo nesta revisão para confirmar target SDK, permissões, assinatura e versão do artefato que será enviado.
- Portanto, não emitir um novo pacote final nem declarar TWA validada sem o AAB final, o certificado App signing e um teste em aparelho físico.
- A política de privacidade foi complementada em 11/12/2026 para explicar backups exportados e possível retenção técnica dos provedores. A declaração oficial de Segurança dos dados continua pendente de confirmação dos serviços, RLS, retenção e testes reais.
