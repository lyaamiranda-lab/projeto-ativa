# Google Play — rascunho interno de Segurança dos dados

Este documento é uma preparação para preencher a seção “Segurança dos dados” da Play Console. **Não é uma declaração final nem substitui a revisão do comportamento real do app e dos serviços contratados.** O público-alvo informado é exclusivamente adulto (18+), e o cadastro oferece e-mail, nome e apelido. As demais respostas devem ser confirmadas antes do envio.

## O que a revisão do código-fonte encontrou

Na versão de `index.html` revisada em 04/12/2026:
- Há armazenamento local via `localStorage`.
- Há autenticação e sincronização via Supabase.
- Há registro de inscrição de notificações push e fuso horário do dispositivo quando o usuário ativa esse recurso.
- Não foram encontradas referências a geolocalização, câmera, microfone, analytics, Google Analytics ou SDK de publicidade no HTML revisado.
- A ausência de uma referência no HTML não prova, por si só, que nenhum serviço externo processe dados. Revisar também as bibliotecas carregadas, Supabase e serviços de push antes de declarar.

## Categorias de dados que podem estar envolvidas

| Categoria provável | Exemplos no Ativa Habitus | Observação para a Play Console |
|---|---|---|
| Informações pessoais | E-mail, nome e apelido informados no cadastro | O cadastro oferece os três campos; confirmar no teste de rede quais são enviados e sincronizados |
| Conteúdo gerado pelo usuário | Hábitos, metas, rotina, anotações e diário | Parte pode ficar apenas no dispositivo; parte pode sincronizar com a conta |
| Atividade no app | Marcações de hábitos, conclusão de tarefas e preferências | Declarar conforme os dados efetivamente transmitidos e armazenados |
| Identificadores técnicos | Endpoint/token de push e dados técnicos da inscrição | Necessários para entregar notificações quando habilitadas |
| Informações do dispositivo | Fuso horário associado à inscrição push | O código envia o fuso horário; não presumir coleta de outros dados do dispositivo |

## Segurança, compartilhamento e exclusão

- A autenticação, o armazenamento sincronizado e as inscrições push usam Supabase.
- A inscrição push é opcional e habilitada pelo usuário.
- O aplicativo oferece exclusão da conta autenticada; a página externa explica como solicitar ajuda se a exclusão no app falhar.
- A exclusão não apaga cópias exportadas nem os dados que permanecem no armazenamento local do aparelho/navegador.
- Não declarar que todos os dados são criptografados em repouso sem confirmação contratual/técnica do provedor. O tráfego do app deve ser servido por HTTPS.
- A política atual informa que não há venda de informações nem uso de hábitos/diário para publicidade direcionada; confirmar que isso corresponde à operação real.

## Perguntas que precisam de confirmação antes da declaração

1. O aplicativo coleta ou transmite algum dado além dos itens listados acima?
2. Algum dado é compartilhado com terceiros além dos provedores técnicos necessários (Supabase e serviços de push do navegador)?
3. Há logs, backups ou retenção residual no Supabase após exclusão? Qual prazo?
4. O público-alvo definido é exclusivamente adulto (18+). O cadastro agora exige que a pessoa marque uma confirmação declarando ter 18 anos ou mais antes de criar a conta. Essa autodeclaração não verifica documentalmente a idade nem impede que alguém informe uma idade falsa. A classificação de público-alvo e as declarações correspondentes ainda precisam ser confirmadas na Play Console.
5. O diário e as anotações podem conter dados de saúde ou outros dados sensíveis? O app deve orientar a não inserir esse tipo de informação.
6. A política de privacidade descreve com precisão todos os dados, finalidades, provedores e prazos?

## Próxima validação técnica

- [ ] Revisar a configuração do Supabase e as políticas RLS.
- [ ] Confirmar serviços externos carregados pelo app e pelo backend.
- [ ] Testar exportação, restauração e exclusão com conta descartável.
- [ ] Verificar se o pedido de exclusão remove a conta e os registros associados.
- [ ] Só então preencher a declaração oficial da Play Console.


## Complemento da revisão dos fluxos — 11/12/2026

A revisão do código também identificou que:
- O backup JSON e o resumo CSV podem conter conteúdo do diário (humor, gratidão e reflexão), anotações, hábitos e metas. Esses arquivos são exportados para o aparelho e não são criptografados pelo app.
- O endpoint/token de Web Push e o fuso horário são enviados ao Supabase para habilitar lembretes. A entrega passa também pelo serviço push associado ao navegador/sistema operacional; o fornecedor efetivo pode variar conforme o ambiente.
- A exclusão pelo app remove a conta e, pelas chaves estrangeiras confirmadas no banco, os dados remotos vinculados; não apaga arquivos exportados nem dados locais em outros aparelhos. A versão atual da Edge Function ainda precisa ser implantada e testada.
- O app guarda cópia local de recuperação antes de substituir dados locais por dados da nuvem em determinadas situações. A retenção dessa cópia não tem expiração automática identificada na revisão do código.

**Antes de preencher a declaração oficial:** confirmar no Supabase as políticas RLS de `user_app_data`, serviços push efetivamente usados, retenção de logs/backups do provedor, e testar exclusão/backup/restauração. Não declarar criptografia de arquivos exportados, nem prazo de retenção, sem evidência.
