# Supabase — migração de autenticação para o domínio próprio

Domínio oficial do app: `https://ativahabitus.com.br`

Este documento registra as alterações que precisam ser feitas no painel Supabase. O acesso administrativo ao projeto Supabase não está disponível por meio da conexão atual, então nenhuma configuração remota foi alterada por este commit.

## URLs que devem ser permitidas

No painel do projeto Supabase `ewgqlchnvdnbuovjrlef`, abrir Authentication → URL Configuration.

- **Site URL:** `https://ativahabitus.com.br`
- **Redirect URLs:** adicionar, sem apagar as antigas durante a transição:
  - `https://ativahabitus.com.br/**`
  - `https://www.ativahabitus.com.br/**`
  - `https://lyaamiranda-lab.github.io/projeto-ativa/**`

Se o painel não aceitar curingas no formato indicado, adicionar explicitamente os caminhos usados pelos fluxos de confirmação e recuperação, por exemplo `https://ativahabitus.com.br/` e `https://ativahabitus.com.br/**`, conforme a validação da interface Supabase.

## Verificações após salvar

1. Abrir o Ativa Habitus pelo domínio oficial.
2. Criar/usar uma conta secundária de teste.
3. Testar cadastro e confirmação de e-mail, se habilitada.
4. Testar login e logout.
5. Testar “esqueci minha senha” e confirmar que o link retorna ao domínio oficial.
6. Verificar se a sessão persiste após fechar e reabrir o navegador.
7. Confirmar sincronização em outro aparelho usando somente dados de teste.

## Edge Functions e push

O código da Edge Function `send-habit-reminders` foi alterado para limitar o diagnóstico a uma inscrição selecionada. Essa alteração precisa ser implantada no projeto Supabase antes do teste de push. Conferir também os secrets `HABIT_PUSH_CRON_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` e `VAPID_SUBJECT` no ambiente de funções, sem copiar seus valores para o GitHub ou para o navegador.

A alteração do domínio pode exigir nova implantação da função de lembretes e novo teste com inscrição de dispositivo descartável.

## Segurança

- Não publicar service-role key, segredo VAPID privado ou segredo de cron em arquivos públicos.
- Não testar exclusão usando a conta pessoal principal.
- Não apagar os redirect URLs antigos até concluir a migração e verificar todos os fluxos.
- Registrar o resultado do teste no `ANDROID_QA_TEST_PLAN.md`.
