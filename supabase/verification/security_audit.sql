-- Ativa Habitus — auditoria somente leitura do schema Supabase
-- Execute no SQL Editor do projeto de PRODUÇÃO.
-- Este script não altera tabelas, políticas, permissões, dados ou agendamentos.
-- Não retorna conteúdo pessoal, tokens, chaves ou valores de secrets.

-- 1) RLS habilitado nas tabelas que armazenam dados sincronizados e push.
select
  n.nspname as schema_name,
  c.relname as table_name,
  c.relrowsecurity as rls_enabled,
  c.relforcerowsecurity as rls_forced
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('user_app_data', 'push_subscriptions', 'push_notification_log')
  and c.relkind = 'r'
order by c.relname;

-- 2) Políticas efetivamente existentes nessas tabelas.
select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('user_app_data', 'push_subscriptions', 'push_notification_log')
order by tablename, policyname;

-- 3) Privilégios de tabela concedidos aos papéis de aplicação.
select
  table_schema,
  table_name,
  grantee,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in ('user_app_data', 'push_subscriptions', 'push_notification_log')
  and grantee in ('anon', 'authenticated', 'service_role')
order by table_name, grantee, privilege_type;

-- 4) Chaves estrangeiras e ações de exclusão em cascata.
select
  child.relname as table_name,
  con.conname as constraint_name,
  pg_get_constraintdef(con.oid) as definition
from pg_constraint con
join pg_class child on child.oid = con.conrelid
join pg_namespace ns on ns.oid = child.relnamespace
where ns.nspname = 'public'
  and child.relname in ('user_app_data', 'push_subscriptions', 'push_notification_log')
  and con.contype = 'f'
order by child.relname, con.conname;

-- 5) Existência e configuração básica da função de sincronização.
select
  p.proname as function_name,
  pg_get_function_identity_arguments(p.oid) as arguments,
  p.prosecdef as security_definer,
  p.proconfig as function_settings
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'save_user_app_data';

-- 6) Privilégios de execução da função de sincronização.
select
  routine_schema,
  routine_name,
  grantee,
  privilege_type
from information_schema.routine_privileges
where routine_schema = 'public'
  and routine_name = 'save_user_app_data'
order by grantee, privilege_type;

-- 7) Se pg_cron estiver instalado, lista apenas nome, frequência e estado dos jobs.
-- Não consulta nem exibe o comando SQL dos jobs, que pode conter informação sensível.
select
  jobname,
  schedule,
  active
from cron.job
where jobname ilike '%habit%'
   or jobname ilike '%reminder%'
order by jobname;
