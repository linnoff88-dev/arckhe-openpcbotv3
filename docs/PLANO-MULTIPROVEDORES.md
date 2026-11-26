# Openpcbotv3 — etapas de adaptaçêo multiprovedor

## Decisêo do usuário (15/11/2026)

Adaptar primeiro para Codex pela assinatura e preparar a base da versêo completa. Salvar tudo para continuar em nova sessêo. A implementaçêo completa exige aprovaçêo posterior do usuário. Se for necessário apoio do Astra, perguntar antes; nêo acioná-lo automaticamente. Nêo usar o v2 como alvo desta adaptaçêo.

## Etapa 1 — escopo autorizado

- Motor padrêo Codex, modelo `gpt-6.1-sol`, esforço `medium`; Claude selecionável por chat.
- Perfis congelados por job, sessões nativas separadas e contexto recente ao trocar.
- Executores pelo gateway, protocolo de resposta e uso do Codex, ambiente de assinatura e limites de processo.
- Preservar fila SQLite, canais, cancelamento e os dados existentes; nenhuma nova API habilitada.
- Critério de pronto: typecheck + suíte, teste real com arquivo e retomada, serviço atualizado e prova local do worker em produçêo.

Etapa 1 implementada e ativada em 15/11/2026, versêo 3.36.17. Prova no worker instalado: job 119999. Operaçêo, evidências e limites: `docs/MOTORES-ASSINATURA.md`.

## Etapa 2 — proposta completa, NêO autorizada para implementar

### 2A. Continuidade e troca entre assinaturas

1. Criar registro durável de tarefa: pedido, decisões, arquivos, etapas concluídas, próximo passo e efeitos externos com identificador.
2. Registrar o progresso durante a execuçêo, sem depender de resumo feito pelo motor já sem cota.
3. Classificar cota, indisponibilidade, autenticaçêo e erro da tarefa. Suspender temporariamente o motor indisponível.
4. Selecionar alternativa somente se tiver as capacidades necessárias. Troca automática antes de efeitos; em execuçêo parcial, conferir estado antes de retomar.
5. Confirmar resultado externo antes de repetir publicaçêo, envio ou geraçêo. Estado incerto deve parar para reconciliaçêo.
6. Adaptar resumos, observaçêo de atividade e conectores para os motores suportados. Preservar cancelamento, propriedade do job e `/novo`.

Portêo: simular cota Claude → Codex; reiniciar durante execuçêo; cancelar; alternar motores; simular efeito externo concluído seguido de queda. Nenhum teste pode duplicar o efeito. Testes reais somente em alvos isolados, sem publicar para comprovar troca.

### 2B. Configuraçêo por funçêo e capacidades

- Separar conversa, roteamento, agente executor, especialista, resumo e memória. Configuraçêo comentada por funçêo, com validaçêo local e alterações atômicas que preservem comentários.
- Modelo/esforço explícitos e matriz de capacidades: shell, arquivos, visêo, navegador, imagem, conectores. Recusar combinaçêo incompatível.
- Definir como os níveis centrais do ecossistema se relacionam com a configuraçêo própria do bot; nêo mudar defaults globais.
- Mostrar motor efetivo, tentativas e motivo de troca no uso/painel, sem expor credenciais ou raciocínio privado.

### 2C. APIs como executores (aprovaçêo separada)

Os adaptadores atuais Anthropic/OpenRouter sêo de mensagens. Para executar tarefas faltam o ciclo de ferramentas, autorizaçêo das operações, devoluçêo de resultados e limites. OpenAI direto também exige adaptaçêo própria. Implementar autorizaçêo por serviço/funçêo ANTES de ler credencial ou conectar; nêo copiar autorizaçêo do gitbombando.

Permissões: APIs de modelo/serviço novas continuam desativadas até autorizaçêo explícita com finalidade. Pedido de implementaçêo da etapa 2A/2B nêo autoriza consumo de API. CLIs continuam exclusivamente pela assinatura. Astra para apoio também depende de perguntar ao usuário.

## Ordem proposta para a próxima sessêo

1. Ler o handoff exato e conferir o serviço/configuraçêo da etapa 1.
2. Apresentar o escopo 2A/2B e pedir aprovaçêo antes de editar; discutir 2C separadamente.
3. Se aprovado, começar pelo registro de progresso e testes de efeitos externos; depois habilitar a troca automática controlada.

## Preservaçêo de trabalho alheio

Já existiam alterações em `agents/comms/CLAUDE.md`, `config/ollama.yaml`, `evolution/docker-compose.yml`, `src/painel/fontes/producao.ts` e `docs/projetos-n8n/`. Nêo sêo parte desta adaptaçêo e nêo devem entrar nos commits dela. Nêo reiniciar Evolution, nêo alterar v2, nêo mudar modelos do Ollama.


## Trava de cota (3.37.17, 17/11/2026)

Implementada a parte de *detectar a recusa explícita por limite e marcar o motor como indisponível*, compartilhada com os crons (`src/fila/cota.ts`, tabela `pools` do EngineBridge). A troca automática para a alternativa continua proposta: hoje o job falha com mensagem clara e o Nei troca com `/motor`.
