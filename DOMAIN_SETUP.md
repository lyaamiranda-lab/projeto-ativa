# Domínio próprio — Ativa Habitus

Domínio de produção: `https://ativahabitus.com.br/`  
Provedor DNS: Registro.br  
Hospedagem: GitHub Pages — repositório `lyaamiranda-lab/projeto-ativa`

## Histórico de configuração e validações pendentes

A configuração abaixo foi registrada durante a implantação inicial. Ela documenta o que foi confirmado naquele momento, não uma checagem em tempo real realizada nesta revisão.

- [x] Domínio registrado e publicado no Registro.br.
- [x] Quatro registros A configurados para o domínio raiz: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
- [x] CNAME `www` configurado para `lyaamiranda-lab.github.io`.
- [x] Arquivo `CNAME` na raiz do repositório contém `ativahabitus.com.br`.
- [x] Domínio personalizado salvo em GitHub Settings → Pages.
- [x] GitHub Pages informa “DNS check successful”.
- [x] Certificado HTTPS emitido e opção Enforce HTTPS habilitada.
- [x] Navegador Chrome confirmou “A conexão é segura” em `ativahabitus.com.br`.
- [x] Aplicativo abriu pelo domínio próprio.
- [ ] Confirmar também `https://www.ativahabitus.com.br/` e seu redirecionamento/comportamento.
- [ ] Validar manifesto, service worker, política de privacidade e página de exclusão no domínio próprio. Os arquivos existem no repositório; a disponibilidade pública não pôde ser confirmada nesta revisão.
- [ ] Conferir no painel Supabase se as URLs permitidas de autenticação/redirecionamento incluem o domínio próprio e testar confirmação/recuperação de senha.
- [ ] Conferir no painel Supabase a versão implantada das Edge Functions, secrets e agendamento; realizar teste controlado de notificações push. Não republicar funções nem alterar secrets sem comparar com o estado atual.

## Configuração DNS aplicada

| Tipo | Nome/Host | Destino |
|---|---|---|
| A | raiz do domínio | `185.199.108.153` |
| A | raiz do domínio | `185.199.109.153` |
| A | raiz do domínio | `185.199.110.153` |
| A | raiz do domínio | `185.199.111.153` |
| CNAME | `www` | `lyaamiranda-lab.github.io` |

## Configuração GitHub Pages

O domínio personalizado está salvo em Settings → Pages. A verificação DNS foi concluída e o certificado foi emitido. A confirmação visual do Chrome mostrou “A conexão é segura”.

## Android App Links

O repositório já contém `.well-known/assetlinks.json` com o Application ID `br.com.ativahabitus.app` e uma fingerprint SHA-256. Antes da publicação, comparar exatamente essa fingerprint com o certificado **App signing** exibido em Play Console → Integridade do app (ou seção equivalente). Se o Google Play App Signing estiver ativo, não usar automaticamente a fingerprint do certificado de upload.

O endereço esperado é `https://ativahabitus.com.br/.well-known/assetlinks.json`. A existência do arquivo no GitHub não comprova que ele esteja acessível publicamente com HTTPS, JSON válido, sem redirecionamentos e com o cabeçalho correto. Validar isso no domínio publicado antes de considerar os App Links concluídos.

Não remover o endereço antigo do GitHub Pages até validar os fluxos principais no domínio próprio.
