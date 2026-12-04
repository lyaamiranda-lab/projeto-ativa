# Domínio próprio — Ativa Habitus

Domínio registrado: `ativahabitus.com.br`  
Provedor DNS: Registro.br  
Hospedagem atual: GitHub Pages — `lyaamiranda-lab.github.io/projeto-ativa/`

## Estado em 04/12/2026

- [x] Domínio registrado e publicado no Registro.br.
- [x] Pagamento de R$ 40,00 confirmado por e-mail.
- [x] Arquivo `CNAME` criado na raiz do repositório com `ativahabitus.com.br`.
- [ ] Zona DNS do Registro.br liberada (painel informou “Domínio em transição”).
- [ ] Criar quatro registros A para o domínio raiz.
- [ ] Criar CNAME para `www`.
- [ ] Confirmar propagação DNS.
- [ ] Cadastrar o domínio em Settings → Pages no GitHub.
- [ ] Aguardar o certificado HTTPS e habilitar Enforce HTTPS.
- [ ] Testar app, manifesto, service worker, política de privacidade e exclusão de conta no novo domínio.

## DNS para GitHub Pages

Quando a zona DNS estiver liberada, configurar:

| Tipo | Nome/Host | Destino |
|---|---|---|
| A | raiz do domínio (nome vazio, se o painel representar assim) | `185.199.108.153` |
| A | raiz do domínio | `185.199.109.153` |
| A | raiz do domínio | `185.199.110.153` |
| A | raiz do domínio | `185.199.111.153` |
| CNAME | `www` | `lyaamiranda-lab.github.io` |

O Registro.br pode representar o domínio raiz com o campo Nome em branco. Não digite `@` ou `*` se a interface não aceitar esses caracteres. Não remova registros existentes sem verificar se são usados por algum serviço. Não configure MX: não há solicitação de e-mail no domínio.

## GitHub Pages

No repositório `lyaamiranda-lab/projeto-ativa`:

1. Abrir Settings → Pages.
2. Em Custom domain, informar `ativahabitus.com.br`.
3. Salvar e aguardar a verificação DNS.
4. Quando o certificado estiver pronto, habilitar Enforce HTTPS.
5. Confirmar `https://ativahabitus.com.br/` e `https://www.ativahabitus.com.br/`.

O arquivo `CNAME` já está na raiz do repositório, mas não substitui os registros DNS nem a configuração Custom domain.

## Cuidados para Android

Não publicar `assetlinks.json` antes de definir o Application ID e obter a fingerprint SHA-256 do certificado de assinatura de produção. O endereço final será `https://ativahabitus.com.br/.well-known/assetlinks.json`.

Não remova o endereço antigo do GitHub Pages até confirmar o domínio novo, o HTTPS e os principais recursos.
