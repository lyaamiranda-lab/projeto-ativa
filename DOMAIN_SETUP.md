# Domínio próprio — Ativa Habitus

Domínio de produção: `https://ativahabitus.com.br/`  
Provedor DNS: Registro.br  
Hospedagem: GitHub Pages — repositório `lyaamiranda-lab/projeto-ativa`

## Estado confirmado em 07/12/2026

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
- [ ] Validar manifesto, service worker, política de privacidade e página de exclusão no domínio próprio.
- [ ] Atualizar e testar URLs permitidas de autenticação/redirecionamento no Supabase.
- [ ] Republicar Edge Functions que foram alteradas e testar notificações push.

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

## Cuidados para Android

Não publicar `assetlinks.json` antes de definir o Application ID final e obter a fingerprint SHA-256 do certificado de assinatura de produção. O endereço final será `https://ativahabitus.com.br/.well-known/assetlinks.json`.

Não remover o endereço antigo do GitHub Pages até validar os fluxos principais no domínio próprio.
