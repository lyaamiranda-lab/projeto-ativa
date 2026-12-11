# Ativa Habitus

Aplicativo PWA para organizar hábitos, rotina, metas e evolução, com interface adaptada a celulares e computadores.

## Recursos do aplicativo

- Checklist diário e hábitos personalizados, organizados por áreas.
- Rotina com horários e registros de conclusão.
- Metas, calendário, histórico e indicadores de evolução.
- Personalização, preferências e lembretes.
- Salvamento local, exportação e restauração de backup.
- Cadastro, login, recuperação de senha e sincronização entre aparelhos via Supabase.
- Notificações Web Push para lembretes, inclusive com o aplicativo fechado quando o navegador e o sistema oferecem suporte.
- Instalação como PWA e suporte offline básico para abrir a interface armazenada.

## Estado técnico e orientações de manutenção

A integração com Supabase, a sincronização protegida e o fluxo de notificações push já estão implementados no repositório. A responsável pelo aplicativo relatou testes desses recursos. Esta documentação não deve ser interpretada como instrução para executar novamente migrações, recriar tabelas, substituir chaves ou reconfigurar o agendamento.

Antes de qualquer alteração no Supabase, confira o estado atual do projeto e faça backup. Não execute migrações novamente sem verificar se são necessárias. Nunca coloque `SUPABASE_SERVICE_ROLE_KEY`, `VAPID_PRIVATE_KEY` ou `HABIT_PUSH_CRON_SECRET` no código público, no navegador ou no repositório.

### Sincronização

O cliente utiliza a função SQL `save_user_app_data` para gravação com controle de versão, evitando sobrescrever silenciosamente uma alteração remota mais recente. A função está definida em `supabase/migrations/20261112_protected_sync.sql`. A segurança efetiva depende também das permissões e políticas RLS aplicadas no banco de produção.

### Notificações push

A migração `supabase/migrations/20261127_habit_push_notifications.sql` define as tabelas de inscrições e controle de envios. A Edge Function `send-habit-reminders` processa os lembretes e exige o segredo de agendamento no cabeçalho `x-cron-secret`. A configuração do servidor utiliza secrets do Supabase; a chave pública VAPID pode ficar no cliente.

O service worker recebe as notificações e trata o clique para abrir o aplicativo. A entrega depende de permissão, conexão, inscrição válida e suporte do navegador/sistema operacional.

### Exclusão de conta

O fluxo fica em **Ajustes → Conta e sincronização → Excluir minha conta e meus dados**. A Edge Function `delete-account` valida o token da sessão e solicita a exclusão da identidade autenticada. A remoção dos dados relacionados depende das chaves estrangeiras e regras `ON DELETE CASCADE` efetivamente existentes no banco de produção.

A página pública `excluir-conta.html` descreve o fluxo no aplicativo e oferece contato alternativo. Backups exportados e dados locais do navegador/dispositivo precisam ser apagados separadamente.

### Idade mínima

O Ativa Habitus é destinado exclusivamente a pessoas com 18 anos ou mais. O cadastro apresenta uma confirmação obrigatória de idade mínima. Essa confirmação é uma autodeclaração: não equivale à verificação documental da idade.

## Privacidade e páginas públicas

- Política de Privacidade: [privacidade.html](privacidade.html)
- Solicitação de exclusão de conta: [excluir-conta.html](excluir-conta.html)
- Revisão técnica: [SECURITY_REVIEW.md](SECURITY_REVIEW.md)
- Configuração de domínio: [DOMAIN_SETUP.md](DOMAIN_SETUP.md)

A política informa as categorias de dados tratadas, o uso do Supabase e das notificações e os controles disponíveis. Mantenha-a atualizada caso sejam adicionados novos dados, serviços, finalidades ou prazos de retenção.

## Publicação

Domínio de produção configurado no projeto: **https://ativahabitus.com.br/**. O repositório contém o arquivo `CNAME` e o roteiro de configuração em `DOMAIN_SETUP.md`. A disponibilidade atual do domínio, a entrega do certificado e o comportamento das rotas públicas precisam ser conferidos diretamente no ambiente publicado; uma configuração registrada no repositório, isoladamente, não comprova disponibilidade em tempo real.

Endereço anterior do GitHub Pages: https://lyaamiranda-lab.github.io/projeto-ativa/

O service worker utiliza nome de cache versionado. Após uma atualização, feche e abra o aplicativo ou atualize a página para receber os arquivos mais recentes.

## Android e Google Play

O identificador de pacote destinado à versão Android é `br.com.ativahabitus.app`. O arquivo `.well-known/assetlinks.json` declara esse pacote e uma impressão digital SHA-256 de certificado para verificação de links associados.

Antes da publicação ou de qualquer atualização do pacote Android, confira no Play Console o certificado SHA-256 de **App signing** e compare-o com o valor publicado em `.well-known/assetlinks.json`. Se o Google Play App Signing estiver ativo, o certificado de assinatura do app no Play Console é o que deve corresponder ao arquivo de links associados; não presuma que o certificado de upload seja o mesmo.

O pacote anterior `br.com.ativahabitus.twa` não deve ser usado para a publicação pretendida.

## Revisões antes de ampliar a distribuição

A revisão estática do código não substitui testes operacionais. Antes de ampliar a distribuição, mantenha registrados os resultados de:
1. Cadastro, confirmação de e-mail, login e recuperação de senha.
2. Sincronização da mesma conta em mais de um aparelho, inclusive em caso de conflito.
3. Lembretes push em aparelho real, com o app fechado e com as permissões concedidas.
4. Exclusão de conta com uma conta secundária descartável e conferência da remoção dos dados associados no banco.
5. Acesso público por HTTPS à política de privacidade, à página de exclusão e ao arquivo `.well-known/assetlinks.json`.
6. Correspondência entre o certificado de App signing do Play Console e a impressão digital declarada em `assetlinks.json`.

Não use o aplicativo para armazenar informações médicas, financeiras sigilosas ou outros dados altamente sensíveis.
