# Ativa Habitus — revisão técnica de segurança

Revisão estática do repositório em 11/12/2026. Este documento não é auditoria de penetração e não comprova a configuração real do projeto Supabase em produção.

## Melhorias aplicadas nesta revisão

- O modo de diagnóstico da Edge Function `send-habit-reminders` exigia o segredo de cron, mas antes percorria todas as inscrições push e podia enviar uma notificação de teste a todos os usuários inscritos.
- O modo de diagnóstico foi alterado para exigir um `subscription_id` válido e enviar somente para a inscrição selecionada.
- A validação automática agora verifica a presença desse limite no código.
- O envio normal de lembretes continua usando a lista de inscrições e os dados de hábitos, com controle de duplicidade por inscrição, hábito e data local.

## Controles observados no código

### Público-alvo e cadastro
- O aplicativo declara público exclusivamente adulto (18 anos ou mais).
- O formulário de cadastro exige marcar a confirmação de idade mínima antes de chamar o Supabase Auth.
- Esse controle é uma autodeclaração; não há verificação documental ou independente da idade. A classificação de público e as respostas do Play Console devem refletir essa limitação.


### Autenticação e exclusão
- A Edge Function de exclusão exige token Bearer.
- O token é validado com Supabase Auth antes de obter o ID do usuário.
- A função administrativa exclui somente o usuário autenticado identificado pelo token.
- A limpeza de dados associados depende das chaves estrangeiras com `ON DELETE CASCADE` realmente aplicadas no banco. A constraint de `user_app_data.user_id` para `auth.users` foi confirmada por consulta direta no projeto Supabase em 11/12/2026. **Risco de rastreabilidade:** as migrações versionadas neste repositório não criam essa constraint; portanto, o schema ativo contém uma configuração importante que ainda não está reproduzida no histórico de migrações. A exclusão em produção depende do schema ativo confirmado, não apenas dos arquivos versionados.

### Sincronização
- A função SQL usa `SECURITY INVOKER`.
- Exige usuário autenticado por `auth.uid()`.
- A gravação compara o timestamp esperado para evitar sobrescrita silenciosa quando a versão remota mudou.
- O isolamento efetivo também depende das políticas RLS e grants da tabela `user_app_data` no banco de produção.

### Notificações
- A tabela `push_subscriptions` habilita RLS e restringe as operações do usuário ao próprio `user_id`.
- O log de notificações habilita RLS sem políticas para usuários finais, para uso da função administrativa.
- Uma chave única impede duplicidade por inscrição, hábito e data.
- O endpoint de lembretes exige `HABIT_PUSH_CRON_SECRET` e usa a chave de serviço apenas no servidor.
- O modo de diagnóstico agora é limitado a uma inscrição escolhida.

### Cliente público
- O arquivo `supabase-config.js` contém URL, chave publicável e chave pública VAPID. A chave publicável e a VAPID pública não são segredos administrativos.
- A revisão estática não encontrou chaves de serviço, VAPID privada ou segredo de cron nos arquivos públicos analisados.
- O app usa conteúdo dinâmico em HTML e possui função de escape `esc()`; novos pontos que renderizem conteúdo do usuário devem manter escape contextual e validação.

## Verificações operacionais já confirmadas no Supabase

Em verificações realizadas no SQL Editor do projeto, foram observados os seguintes resultados:

- `user_app_data.user_id` referencia `auth.users(id)` com `ON DELETE CASCADE`.
- `push_subscriptions.user_id` referencia `auth.users(id)` com `ON DELETE CASCADE`.
- `push_notification_log.subscription_id` referencia `push_subscriptions(id)` com `ON DELETE CASCADE`.
- RLS está habilitado em `push_subscriptions` e `push_notification_log`; a tabela de log não possui políticas para usuários finais.
- Os privilégios de tabela de `push_notification_log` foram revogados para `anon` e `authenticated`; a consulta posterior não retornou grants para esses papéis.
- Foram confirmados privilégios `SELECT`, `INSERT` e `DELETE` para `service_role` em `push_notification_log`.
- O log tinha 182 registros, duas inscrições distintas associadas ao mesmo usuário, e índice único por inscrição/hábito/data local. As duas inscrições não foram removidas porque não há confirmação de qual dispositivo ainda está em uso.

Essas verificações confirmam o estado observado no banco naquele momento; não provam que a versão atual da Edge Function de exclusão já esteja publicada nem substituem um teste ponta a ponta com conta descartável.

## Verificações pendentes no ambiente Supabase

1. **Rastreabilidade do schema:** registrar em uma migração versionada a constraint já confirmada no banco para `user_app_data.user_id` → `auth.users(id) ON DELETE CASCADE`, após conferir seu nome e a definição exata no banco. Não executar uma segunda criação sem essa inspeção.
2. Conferir políticas RLS reais da tabela `user_app_data` para SELECT, INSERT e UPDATE, todas limitadas a `auth.uid() = user_id`.
3. Confirmar que somente o servidor possui `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY` e `HABIT_PUSH_CRON_SECRET`.
4. Confirmar que `VAPID_SUBJECT` está configurado com um contato válido e que as chaves VAPID pública/privada correspondem.
5. Confirmar agendamento da Edge Function e testar lembrete em uma conta de teste.
6. Executar exclusão ponta a ponta com conta descartável e conferir ausência dos registros relacionados.
7. Verificar retenção de backups e logs do provedor e ajustar a política de privacidade com prazos reais.

## Observações para a política de privacidade e Play Console

- A política descreve dados locais e dados que podem ser sincronizados. A declaração de Segurança dos dados deve refletir também os serviços técnicos que recebem dados.
- O prazo de retenção de backups/logs do provedor não está definido nos arquivos revisados; não declarar um prazo até confirmar.
- A função de exclusão remove a identidade Auth; a exclusão dos dados sincronizados depende do schema real. A constraint de `user_app_data` foi confirmada diretamente no banco, mas ainda não está representada nas migrações versionadas; preservar essa configuração e documentá-la em migração revisada. A página de privacidade não deve prometer mais do que o banco efetivamente executa.
- O app orienta a evitar informações médicas e altamente sensíveis. Isso deve permanecer visível no produto e na ficha da loja.

## Estado dos testes e limites desta revisão

A responsável pelo aplicativo relatou testes de sincronização e notificações push no uso do app. Esses relatos são úteis para o histórico do projeto, mas não substituem a verificação independente do banco, dos secrets, do agendamento e dos registros de execução no Supabase. Não repetir migrações nem alterar secrets apenas com base neste documento.


Não foram executados testes autenticados no projeto Supabase, não foram inspecionados segredos do ambiente, não foi feito teste de invasão e não foi validado comportamento em aparelho Android. Os controles descritos são observações de código e precisam de confirmação operacional.


## Revisão aprofundada dos fluxos de dados — 11/12/2026

### Cadastro, sessão e recuperação
- O cadastro chama Supabase Auth com e-mail e senha; a senha mínima validada no cliente é de 8 caracteres. A confirmação de 18+ é uma caixa de autodeclaração, não verificação de idade.
- A confirmação de e-mail, quando habilitada no projeto, deixa a pessoa sem sessão e orienta a confirmar e depois entrar. A URL de retorno usa a URL atual da página; a recuperação de senha usa a origem e o caminho atuais. É necessário testar ambos no domínio final e em aparelho Android.
- A inicialização restaura uma sessão existente e carrega os dados remotos. O código não mostra um fluxo de verificação independente da idade.

### Sincronização e conflitos
- Os dados locais são gravados em `localStorage`; cada gravação autenticada agenda sincronização após cerca de 900 ms.
- A função SQL `save_user_app_data` é `SECURITY INVOKER`, exige `auth.uid()` e compara `updated_at` esperado na atualização para evitar sobrescrita silenciosa entre aparelhos.
- Se a versão remota mudou, o cliente pausa a sincronização e pede que a pessoa saia e entre novamente para escolher qual cópia manter. Antes de aplicar dados da nuvem sobre dados locais com progresso, o app tenta preservar uma cópia local de recuperação.
- **Pendência de risco:** a revisão do repositório não comprova as políticas RLS ativas de `user_app_data` nem os grants de produção. É obrigatório verificar SELECT/INSERT/UPDATE por `auth.uid() = user_id` antes do lançamento.
- **Limite de recuperação:** a cópia local anterior à sincronização fica em uma chave separada do `localStorage`; o código não mostra expiração automática. A política deve explicar que o usuário pode ter cópias locais e backups exportados, e o app deve oferecer forma clara de removê-los.

### Backup e restauração
- A exportação gera arquivo JSON com todo o objeto de dados, incluindo diário, anotações, hábitos, metas e preferências. O arquivo não é criptografado pelo aplicativo; deve ser tratado como conteúdo privado e guardado em local seguro.
- A importação aceita arquivos de até 5 MB, verifica a estrutura principal e solicita confirmação antes de substituir os dados locais. Quando há sessão, a gravação pode iniciar sincronização com a nuvem.
- **Melhoria recomendada antes da publicação:** validar explicitamente versão do formato, limites de tamanho dos campos e tipos de todos os subobjetos; informar com destaque que a restauração substitui os dados deste aparelho e pode sincronizar a substituição para a conta. Testar backup/restauração com arquivo válido, truncado, malformado e acima do limite.
- O resumo mensal CSV também inclui registros do diário (humor, gratidão e reflexão). Deve ser tratado como exportação de dados pessoais, não apenas como relatório agregado.

### Exclusão de conta
- O cliente pede duas confirmações, invoca a Edge Function autenticada e, após sucesso, tenta cancelar a inscrição push local, remover dados locais e encerrar a sessão.
- A versão atual da Edge Function exclui diretamente a identidade Auth com a chave administrativa no servidor; as tabelas relacionadas dependem das cascatas confirmadas no banco. O código da função está no GitHub, mas **não há evidência de que esta versão esteja implantada no Supabase**.
- A exclusão do armazenamento local só ocorre no aparelho que executa o comando. Outros aparelhos, arquivos exportados e cópias locais não são apagados remotamente por esse fluxo.
- O erro do cliente avisa que a exclusão pode não ter sido concluída; não repetir sucessivas tentativas sem conferir o estado da conta.

### Push e processamento por terceiros
- O endpoint de inscrição push e o fuso horário são gravados no Supabase. O envio usa Web Push e o serviço push associado ao navegador/sistema operacional; o provedor concreto pode variar conforme o aparelho e o navegador.
- A função percorre cada inscrição do usuário. Se houver mais de um aparelho/inscrição ativo, cada inscrição pode receber o lembrete, o que é esperado para sincronização multiaparelho.
- O agendamento precisa executar com frequência compatível com a janela de um minuto usada pelo código. A existência da função no GitHub não comprova deploy, secrets ou cron ativos.

### Privacidade e minimização
- O JSON/CSV de backup pode conter diário e anotações livres. A política deve informar claramente a natureza desses conteúdos e que os arquivos exportados não são apagados pelo comando de exclusão da conta.
- Não há evidência no material revisado de criptografia adicional dos arquivos de backup gerados no dispositivo. Não afirmar que esses arquivos são criptografados.
- Não foi possível confirmar prazo de retenção de backups/logs do Supabase ou do serviço de push; manter essa informação como pendência, sem inventar prazo.
