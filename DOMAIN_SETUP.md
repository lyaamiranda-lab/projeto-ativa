# Domínio próprio — Ativa Habitus

Domínio registrado: `ativahabitus.com.br`  
Provedor DNS: Registro.br  
Hospedagem atual: GitHub Pages — `lyaamiranda-lab.github.io/projeto-ativa/`

## Estado em 04/12/2026

- [x] Domínio registrado e publicado no Registro.br.
- [x] Pagamento de R$ 40,00 confirmado por e-mail.
- [x] Arquivo `CNAME` criado na raiz do repositório com `ativahabitus.com.br`.
- [ ] Zona DNS do Registro.br liberada (painel informou “Domínio em transição”).
- [ ] Criar os quatro registros A para o domínio raiz.
- [ ] Criar o registro CNAME para `www`.
- [ ] Confirmar propagação DNS.
- [ ] Cadastrar o domínio personalizado nas configurações GitHub Pages.
- [ ] Aguardar emissão do certificado HTTPS e habilitar “Enforce HTTPS”.
- [ ] Testar domínio raiz, www, manifest, service worker, política de privacidade e exclusão de conta.
- [ ] Atualizar referências absolutas/canônicas, se houver, somente após os testes.

## Registros DNS esperados para GitHub Pages

Quando o Registro.br liberar a edição da zona, configurar:

| Tipo | Nome/Host | Destino |
|---|---|---|
| A | raiz do domínio (campo Nome vazio, se o painel usar vazio para o domínio raiz) | `185.199.108.153` |
| A | raiz do domínio | `185.199.109.153` |
| A | raiz do domínio | `185.199.110.153` |
| A | raiz do domínio | `185.199.111.153` |
| CNAME | `www` | `lyaamiranda-lab.github.io` |

A interface do Registro.br pode representar o domínio raiz com o campo Nome em branco. Não digitar `@` ou `*` se o painel não aceitar esses caracteres. Não remover registros existentes sem antes conferir se são necessários para algum serviço já utilizado.

Não configurar MX nem servidor de e-mail: não há solicitação para criar e-mail no domínio.

## Configuração no GitHub

No repositório `lyaamiranda-lab/projeto-ativa`:

1. Abrir Settings → Pages.
2. Em Custom domain, informar `ativahabitus.com.br`.
3. Salvar e aguardar a verificação DNS.
4. Quando o certificado estiver pronto, habilitar Enforce HTTPS.
5. Confirmar que `https://ativahabitus.com.br` abre o aplicativo e que `https://www.ativahabitus.com.br` resolve conforme esperado.

O arquivo `CNAME` já foi adicionado à raiz do repositório. O arquivo não substitui os registros DNS nem a configuração Custom domain em Settings → Pages.

## Cuidados

- Não trocar os servidores DNS do Registro.br.
- Não usar redirecionamento HTTP na tela simplificada; o objetivo é apontar o domínio ao GitHub Pages.
- Não publicar `assetlinks.json` antes de definir o Application ID Android e obter a fingerprint SHA-256 do certificado de assinatura de produção.
- O caminho de Digital Asset Links deverá ser `https://ativahabitus.com.br/.well-known/assetlinks.json`.
