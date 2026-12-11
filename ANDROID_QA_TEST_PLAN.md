# Ativa Habitus — plano de testes antes da Google Play

Este plano é para execução antes do primeiro lançamento. Os testes marcados como pendentes precisam ser realizados em navegador/aparelho e, quando indicado, com conta descartável. Não considerar a funcionalidade aprovada apenas porque existe código para ela.

## A. Instalação e navegação PWA

- [ ] Abrir a URL de produção por HTTPS.
- [ ] Conferir nome, ícone, cores e tela inicial ao instalar.
- [ ] Abrir o app instalado e confirmar modo standalone, sem barra do navegador (no Android/TWA).
- [ ] Testar voltar/avançar, recarregar e abrir links internos.
- [ ] Confirmar que páginas de privacidade e exclusão abrem corretamente.
- [ ] Testar atualização após nova versão e confirmar que não fica preso em cache antigo.

## B. Dados locais e hábitos

- [ ] Criar, editar, desativar e excluir um hábito.
- [ ] Marcar e desmarcar conclusão em dias diferentes.
- [ ] Navegar para dias anteriores e futuros e confirmar que as marcações permanecem corretas.
- [ ] Fechar e reabrir o app e confirmar persistência local.
- [ ] Testar exportação e restauração de backup com cópia de teste.
- [ ] Conferir diário, calendário e evolução com dados de teste.

## C. Conta e sincronização

Executar somente com uma conta secundária descartável, nunca com a conta pessoal principal.

- [ ] Criar conta e confirmar e-mail, se a confirmação estiver habilitada.
- [ ] Entrar e sair.
- [ ] Recuperar senha e abrir o link no mesmo domínio final.
- [ ] Criar registros no aparelho A e confirmar sincronização no aparelho B.
- [ ] Alterar dados em ambos os aparelhos e observar resolução de conflitos.
- [ ] Confirmar que sair da conta não apaga os dados locais que devem ser preservados.
- [ ] Excluir a conta de teste e confirmar que Auth, dados sincronizados e inscrições push relacionadas foram removidos.

## D. Notificações

- [ ] Ativar permissão de notificações em Android/Chrome.
- [ ] Criar lembrete para horário de teste e confirmar entrega com o app fechado.
- [ ] Tocar na notificação e confirmar abertura do aplicativo no domínio correto.
- [ ] Confirmar que um hábito concluído não dispara lembrete duplicado.
- [ ] Desativar lembretes e revogar permissão; confirmar comportamento esperado.
- [ ] Republicar a Edge Function atualizada no Supabase antes do teste final.
- [ ] Confirmar que os segredos VAPID e HABIT_PUSH_CRON_SECRET estão configurados e não aparecem no cliente.

## E. Offline, atualização e recuperação

- [ ] Abrir o app uma vez online e depois testar navegação offline.
- [ ] Confirmar mensagem/limitação adequada para funções que exigem conexão.
- [ ] Restaurar conexão e confirmar sincronização sem perda de dados.
- [ ] Atualizar o service worker e confirmar substituição do cache anterior.
- [ ] Testar falha temporária de rede durante gravação e recuperação.

## F. Privacidade e loja

- [ ] Política de privacidade acessível sem login.
- [ ] Página de exclusão de conta acessível sem login.
- [ ] Confirmar que a política descreve os dados e serviços reais, retenção, compartilhamento e direitos do usuário.
- [ ] Completar Segurança dos dados na Play Console com base na implementação real.
- [ ] Definir público-alvo e classificação indicativa com informações verdadeiras.
- [ ] Preparar capturas de tela reais em Android, sem dados pessoais.
- [ ] Revisar título, descrição curta e descrição completa da ficha da loja.
- [x] Package ID usado no AAB verificado: `br.com.ativahabitus.app`; não usar o antigo `br.com.ativahabitus.twa`.

## G. TWA / assinatura / release

- [ ] Domínio final com HTTPS estável.
- [ ] Manifesto e ícones PNG acessíveis por HTTPS.
- [x] AAB/TWA gerado fora do repositório; verificação criptográfica registrada para Package ID `br.com.ativahabitus.app`, versão 1.0.0.0 / código 1.
- [ ] Confirmar no AAB final `targetSdkVersion` 36 ou superior e conferir versão/código.
- [ ] Confirmar que keystore e senhas estão guardados fora do GitHub, com cópia segura.
- [ ] Instalar e testar APK em aparelho Android físico.
- [ ] Comparar Digital Asset Links com SHA-256 do certificado **App signing** da Play Console e validar endpoint público.
- [ ] Validar que o app abre como TWA verificada.
- [ ] Concluir teste fechado caso a Play Console exija para a conta.

## Critério de aprovação

O primeiro lançamento só deve ser enviado quando os fluxos críticos (instalação, persistência, login/sincronização, exclusão de conta, notificações, política de privacidade e TWA verificada) tiverem sido testados com resultado documentado. Nunca usar dados pessoais reais em testes destrutivos.


## H. Verificações automatizadas do repositório

- [x] JSON do manifesto válido e identidade principal conferida.
- [x] Arquivos essenciais e ícones declarados conferidos.
- [x] CNAME conferido contra o domínio planejado.
- [x] Service worker sem o caminho antigo absoluto e com destino relativo para notificações.
- [x] Edge Function de lembretes sem caminho absoluto antigo.
- [x] Verificações estáticas da validação de sessão e exclusão da conta.
- [x] Verificações estáticas de RLS, isolamento por usuário e prevenção de push duplicado.
- [x] Verificações estáticas da função de sincronização protegida.
- [x] Verificação de possíveis segredos administrativos em arquivos públicos do cliente.
- [x] Verificação de contato e instruções nas páginas de privacidade e exclusão.
- [x] GitHub Actions executou o workflow "PWA quality checks" no commit `8bd2ea7bb7304779c8dfb4a09426fd3da4eb87e2`; job `validate-pwa` concluído com sucesso em 04/12/2026.

**Limite:** os itens acima são verificações estáticas do repositório. Não substituem teste de navegador, teste real do Supabase, teste em aparelho Android nem auditoria independente de segurança.

## I. Revisão manual de código — observações

- O HTML carrega a biblioteca oficial do cliente Supabase por CDN e o arquivo local de configuração pública.
- Na revisão estática do HTML, não foram encontradas referências a analytics, câmera, microfone ou geolocalização. Isso não é prova de ausência de processamento em bibliotecas ou serviços externos.
- O app usa `localStorage` para persistência local e faz sincronização remota quando há sessão.
- O código possui função de escape de caracteres HTML para conteúdo dinâmico. Ainda assim, qualquer mudança que introduza novos campos renderizados por HTML deve manter escape/validação e ser revisada.
- A função de exclusão valida o token da sessão com Supabase Auth antes de excluir o próprio usuário autenticado.
- A migração de notificações habilita RLS e restringe operações do usuário ao próprio `user_id`; o log de envios não recebe política para usuários finais.
- O envio remoto depende de segredos configurados no ambiente Supabase e de agendamento externo; o código no GitHub, por si só, não ativa o serviço.

## J. Itens que continuam sem aprovação

- [ ] Testes funcionais em Android real.
- [ ] Testes de conta descartável, sincronização em dois aparelhos e exclusão ponta a ponta.
- [ ] Testes de notificação push com o servidor efetivamente implantado.
- [ ] Validação de domínio, HTTPS e Digital Asset Links.
- [ ] Validação final da ficha e Segurança dos dados na Play Console.
- [ ] Build assinado APK/AAB e teste de instalação.


## K. Segurança do modo de diagnóstico push

- [x] Modo de teste remoto exige um `subscription_id` específico.
- [x] O modo de teste não envia mais notificações de diagnóstico para todas as inscrições cadastradas.
- [ ] Validar no Supabase com uma única conta/inscrição de teste após redeploy da Edge Function.
- [ ] Confirmar que a chamada sem `subscription_id` retorna erro 400 e não envia notificações.
