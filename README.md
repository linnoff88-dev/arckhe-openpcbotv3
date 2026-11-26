ï»¿# openpcbot v3

**ê°Å¸â¡Â§ê°Å¸â¡Â· [PortuguêÂªs](README.md) êÂ· ê°Å¸â¡Âºê°Å¸â¡Â¸ [English](README.en.md) êÂ· ê°Å¸â¡Âªê°Å¸â¡Â¸ [EspaêÂ±ol](README.es.md)**

## O que êÂ©

O openpcbotv3 êÂ© um assistente pessoal que vocêÂª usa pelo Telegram, pelo painel Jarvis ou por outros canais habilitados. Ele organiza pedidos em uma fila, mantêÂ©m memêÂ³ria e executa tarefas com ferramentas. VocêÂª pode escolher entre as assinaturas Claude Code e Codex por chat, mantendo o Codex como padrêÂ£o atual. Para usar a execuêÂ§êÂ£o por assinatura, êÂ© preciso instalar o sistema e autenticar os CLIs desejados.

Plano e arquitetura: [PLANO-MIGRACAO-V3.md](PLANO-MIGRACAO-V3.md). Estado por fase: [CHANGELOG.md](CHANGELOG.md). Falhas: [FALHAS.md](FALHAS.md).

Bot no Telegram: **@ARCKHÉv3bot** (o v2 continua no @ARCKHÉclaudebot).

**Conectar e-mails, agendas e o Telegram ao cêÂ©rebro:** [docs/CONECTORES.md](docs/CONECTORES.md).

## Jarvis com vêÂ¡rias assinaturas: Claude e Codex

O openpcbotv3 jêÂ¡ permite escolher o agente executor por chat. O padrêÂ£o configurado êÂ© **Codex pela assinatura, modelo `gpt-6.1-sol`, esforêÂ§o `medium`**. Claude Code pela assinatura êÂ© a alternativa, com modelo/esforêÂ§o definidos por agente. Cada assinatura precisa de login vêÂ¡lido e cota disponêÂ­vel.

| Comando no chat | Resultado |
|---|---|
| `/motor` | Mostra motor, modelo e esforêÂ§o selecionados. |
| `/motor codex` | PrêÂ³ximos pedidos usam a assinatura Codex. |
| `/motor claude` | PrêÂ³ximos pedidos usam a assinatura Claude Code. |
| `/motor padrao` | Volta ao padrêÂ£o de `config/agentes-ia.yaml`, atualmente Codex. |
| `/status 12345` | Confere o estado e o motor do job. |
| `/job 12345 continue de onde parou` | Cria uma continuaêÂ§êÂ£o no motor selecionado agora; substitua o ID pelo real. |

Se o Codex atingir o limite, confira o pedido e selecione Claude:

```text
/status 12345
/motor claude
/job 12345 continue de onde parou
```

A mudanêÂ§a nêÂ£o exige restart e nêÂ£o altera pedidos jêÂ¡ criados. SessêÂµes de Claude e Codex ficam separadas; uma troca abre sessêÂ£o no outro motor e leva o contexto recente disponêÂ­vel. A continuaêÂ§êÂ£o por `/job` tambêÂ©m leva o pedido original. Isso nêÂ£o transfere integralmente a conversa nem garante que todos os conectores estejam disponêÂ­veis nos dois motores. Confira o resultado de publicaêÂ§êÂ£o, envio ou geraêÂ§êÂ£o antes de repetir.

ConfiguraêÂ§êÂ£o padrêÂ£o atual:

```yaml
motor: codex
codex:
  modelo: gpt-6.1-sol
  esforco: medium
```

```bash
npm run ia -- ver
npm run ia -- validar
```

Esses comandos sêÂ£o locais e nêÂ£o chamam modelos nem verificam login/cota. Uma preferêÂªncia definida por `/motor` no chat vence o YAML; `/motor padrao` remove essa preferêÂªncia.

### Troca automêÂ¡tica por limite: como poderia funcionar

**Proposta, ainda nêÂ£o implementada.** O prêÂ³prio cêÂ³digo detectaria a recusa explêÂ­cita por limite, marcaria o motor como indisponêÂ­vel, conferiria as capacidades da alternativa e retomaria a partir do progresso salvo. **Essa decisêÂ£o por regras nêÂ£o gasta tokens de IA e nêÂ£o precisa de cota restante no Codex.**

Continuar no Claude consome a assinatura dele, inclusive para receber o contexto. A chamada anterior pode jêÂ¡ ter consumido cota antes de parar; uma nova chamada para testar disponibilidade tambêÂ©m pode consumir. Se houve efeito externo ou o estado estiver incerto, êÂ© necessêÂ¡rio conferir antes de retomar para nêÂ£o duplicar publicaêÂ§êÂ£o ou envio. Se ambos estiverem limitados, o bot deve aguardar ou pedir intervenêÂ§êÂ£o.

O registro durêÂ¡vel de progresso, a troca automêÂ¡tica controlada e APIs como agentes completos pertencem êÂ  adaptaêÂ§êÂ£o completa, que aguarda aprovaêÂ§êÂ£o. Nenhuma API nova foi habilitada nesta etapa.

[Passo a passo no guia](https://linnoff88-dev.github.io/arckhe-/guia/#motores) êÂ· [OperaêÂ§êÂ£o e limites](docs/MOTORES-ASSINATURA.md) êÂ· [Plano completo](docs/PLANO-MULTIPROVEDORES.md)

## Jev para observar o roteamento

`/jev observar` ativa comparaêÂ§êÂ£o de rota, agente e skill pelo OpenRouter neste chat; `/jev` mostra o resultado e `/jev off` desliga. Desde a 3.4.4 cada comparaêÂ§êÂ£o fica guardada: `/jev historico` lista e `/jev relatorio dia|semana` resume (enviado sozinho no Telegram êÂ s 8h05 e êÂ s segundas 8h10). O roteador atual continua decidindo. Custos passam pelo gateway e aparecem em `/usage`. [ConfiguraêÂ§êÂ£o, limites e teste real](docs/JEV.md).

Os comandos Jev tambêÂ©m estêÂ£o na ajuda do bot: envie `/help` ou `/ajuda` para ver a lista e `/ajuda jev` para consultar a explicaêÂ§êÂ£o detalhada. A observaêÂ§êÂ£o envia ao provedor a mensagem atual e os critêÂ©rios de classificaêÂ§êÂ£o, sem memêÂ³ria ou histêÂ³rico; as sugestêÂµes nêÂ£o alteram rotas nem executam skills.

## ê°Å¸ââ Guia de uso

Guia completo (landing + passo a passo): **https://linnoff88-dev.github.io/arckhe-/guia/**

---

## 1. Subir

```bash
npm install
cp .env.exemplo .env          # TELEGRAM_BOT_TOKEN_V3 = bot PRêâPRIO, do BotFather
npm run doctor                # checa env, Ollama, RAM, CLIs, v2, unit
npx tsx src/cli/importar.ts   # (uma vez) importa memêÂ³rias do v2 por snapshot
bash scripts/instalar-servico.sh   # unit systemd --user, MemoryMax=2G, Restart=on-failure
```

Sem token do Telegram o serviêÂ§o sobe mesmo assim com HTTP (`127.0.0.1:3142`) e CLI. O token do v2 êÂ© **recusado** (dois `getUpdates` = 409 e bot surdo).

## 2. Operar

| O quêÂª | Como |
|---|---|
| Health (o hub `wifi` consome) | `GET http://127.0.0.1:3142/health` |
| Painel de monitoramento (TV/celular) | `http://127.0.0.1:3142/` ou `/painel` êÂ· JSON em `/api/painel` (ver "O processo do painel" na seêÂ§êÂ£o 11) |
| Dashboard antigo | `http://127.0.0.1:3142/dashboard` |
| Testar o painel sem ligar o bot | `npx tsx src/cli/painel-teste.ts 3199` (sêÂ³ HTTP do painel, banco sêÂ³ leitura) |
| Falar com o bot sem Telegram | `npm run cli -- "mensagem"` ou `POST /mensagem {"texto":"..."}` |
| Logs | `journalctl --user -u openpcbotv3 -f -o cat` |
| Restart apêÂ³s mudar `src/` ou `.env` | `bash scripts/instalar-servico.sh` |
| DiagnêÂ³stico | `npm run doctor` (config) êÂ· `npm run doctor -- --deep` (probes reais: manda mensagem no Telegram e roda um job) |
| Parar tudo agora | `/parar tudo <motivo>` no chat; `/retomar` libera |
| Testes | `npm test` (301) |
| Senha do painel (porta 3143) | `npm run painel-senha` (ou `-- --gerar`) |

---

## 3. Como funciona (o caminho de uma mensagem)

```
Telegram / CLI / HTTP
   ê¢ââ  adaptador traduz para o BUS ("mensagem.recebida")
   ê¢âÂ¼
ORQUESTRADOR
   ê¢âÅê¢ââ¬ comeêÂ§a com "/"?  ê¢â â comando (seêÂ§êÂ£o 4), responde na hora
   ê¢âÅê¢ââ¬ janela collect 2 s: mensagens seguidas viram uma sêÂ³
   ê¢âÅê¢ââ¬ ROTEADOR: llama3.2 (local, grêÂ¡tis) devolve JSON {rota, agente, tier, motivo}
   ê¢ââ     "direto"  ê¢â â conversa, pergunta curta, resumo, traduêÂ§êÂ£o
   ê¢ââ     "agente"  ê¢â â precisa de ferramenta: arquivo, shell, repo, web, skill, calendêÂ¡rio
   ê¢âÅê¢ââ¬ Cêâ°REBRO monta o contexto de memêÂ³ria (atêÂ© 600 tokens, seêÂ§êÂ£o 6)
   ê¢ââ
   ê¢âÅê¢ââ¬ direto ê¢â â GATEWAY LLM (tier local = qwen3.8:27b residente) ê¢â â resposta
   ê¢ââ           grava turno + memêÂ³ria; se for fato durêÂ¡vel, propêÂµe entrada no vault
   ê¢ââ
   ê¢ââê¢ââ¬ agente ê¢â â job na FILA (lane `agente`, 1 por vez)
               worker roda `codex exec --json` ou `claude -p --output-format json` com prompt em camadas
               (identidade + agente + memêÂ³ria + skills + mensagem)
               resultado volta pelo bus ao chat de origem; custo real registrado
   ê¢âÂ¼
GUARDA DE EXFILTRAêâ¡êÆO: todo texto que sai êÂ© varrido (tokens, keys, JWT, valores do .env) ê¢â â [REDIGIDO]
```

**SessêÂ£o do agente e pausa (3.12.6).** O `claude` do chat êÂ© retomado (`--resume`) sêÂ³ enquanto o cache do provedor vale: atêÂ© 55 min depois da êÂºltima resposta. Aos 40ê¢â¬â52 min parada, o cron `resumo-sessoes` roda uma cêÂ³pia da sessêÂ£o (`--fork-session`, cache quente, sem ferramentas que escrevem) que escreve um resumo de retomada (pedido, o que foi feito com caminhos, o que falta, decisêÂµes do Nei) e guarda em `sessions.resumo`. Depois de 55 min (atêÂ© 24 h), o pedido seguinte abre sessêÂ£o NOVA com esse resumo + as 6 êÂºltimas mensagens do chat no prompt. `/novo` descarta tudo isso. Hook que barrar o prompt (ex.: aviso de cache vencido do hook-longrun) faz o bot repetir uma vez em sessêÂ£o nova; se barrar de novo, o job falha com o motivo (3.11.6).

Especialistas em paralelo (padrêÂ£o grokky): quando o roteador indica `consultar`, atêÂ© 2 agentes **sêÂ³ leitura** (ex.: `research`) rodam antes e o `lead` recebe as saêÂ­das deles no prompt. SêÂ³ o lead escreve.

---

## 4. Comandos no chat

| Comando | Faz |
|---|---|
| `/status [id]` | fila por lane (rodando/pendente) ou detalhe de um job com resultado/erro |
| `/cancelar <id>` êÂ· `/prioridade <id> <n>` | opera a fila |
| `/usage` | custo hoje/semana/mêÂªs, por tier e por agente, orêÂ§amento |
| `/health` | Ollama (modelos carregados, latêÂªncia), RAM/swap, RSS do processo, fila, heartbeat, canais |
| `/ollama status\|preflight <m>\|descarregar <m>` | gestor do Ollama (descarregar recusa modelo que nêÂ£o êÂ© do v3) |
| `/memoria lista\|buscar <t>\|salvar <t>\|esquecer <id>\|propostas\|aprovar <id>\|descartar <id>` | cêÂ©rebro e vault |
| `/tarefa add [quando] <texto>` êÂ· `/tarefa lista` êÂ· `/tarefa feita <id>` | suas tarefas; `quando` = `em 2h`, `amanhêÂ£ 9h`, `sex 10h`, `15/09 14:30` |
| `/daily` | resumo: tarefas, feitas nas êÂºltimas 24 h, custo do dia, fila, Ollama, MEMORY.md |
| `/cron lista\|on <nome>\|off <nome>` | tarefas agendadas |
| `/fontes` êÂ· `/fontes ingerir [gmail|agenda]` | chats observados e o que jêÂ¡ virou memêÂ³ria ([docs/CONECTORES.md](docs/CONECTORES.md)) |
| `/agentes` êÂ· `/skills` | o que estêÂ¡ instalado |
| `@<agente> texto` | manda direto para um agente (ex.: `@mostratec`); palavras em `gatilhos:` do `agent.yaml` fazem o mesmo |
| `/novo` | limpa sessêÂ£o do CLI e histêÂ³rico do chat êÂ· `/compress` sêÂ³ a sessêÂ£o |
| `/consolidar` | roda a consolidaêÂ§êÂ£o de memêÂ³ria agora |
| `/parar [tudo\|agentes\|<agente>] [motivo]` êÂ· `/retomar [alvo]` | interruptores persistentes; `/parar` sozinho lista |
| `/fila [collect\|followup\|steer\|interrupt]` | como tratar mensagem que chega com outra em curso (por chat) |
| `/personality [nome\|off]` | persona deste chat (`personalidades/*.md`, somada a `IDENTIDADE.md`) |
| `/context [detail] [texto]` | tokens por camada do prompt, direto e agente |
| `/jev [observar\|off]` | ativa/desativa a comparaêÂ§êÂ£o neste chat; sem argumento, mostra o estado e a êÂºltima sugestêÂ£o com custo |
| `/jev historico [n]` | êÂºltimas n comparaêÂ§êÂµes (padrêÂ£o 10, mêÂ¡x. 50) com concordêÂ¢ncia acumulada |
| `/jev relatorio dia\|semana` | resumo das êÂºltimas 24 h ou 7 dias: concordêÂ¢ncia, confianêÂ§a, divergêÂªncias, custo |
| `/ajuda jev` | explica a observaêÂ§êÂ£o Jev, os dados enviados e seus limites |
| `/chatid` êÂ· `/versao` êÂ· `/ajuda` êÂ· `/help` | identificaêÂ§êÂ£o do chat, versêÂ£o e lista de comandos |

---

## 5. Fila (`src/fila/`, portada do ARCKHÉccbot)

SQLite com claim atêÂ´mico (`UPDATE ... RETURNING`), lease com heartbeat a cada 30 s, backoff exponencial, idempotêÂªncia por `idem_key`, cancelamento sem corrida, drain gracioso no `SIGTERM` (renova lease enquanto espera, aborta apêÂ³s 110 s). Jobs nunca sêÂ£o apagados: sêÂ£o o histêÂ³rico.

Lanes e concorrêÂªncia (`src/fila/filas.ts`):

| lane | conc. | uso |
|---|---|---|
| `chat` | 2 | resposta direta que chegou durante outra em curso |
| `agente` | 1 | `claude -p` (cada um ~500 MB de RAM) |
| `ollama` | 1 | consolidaêÂ§êÂ£o, embeddings |
| `cron` | 1 | tarefas agendadas |
| `io` | 4 | rede/arquivo, junêÂ§êÂ£o de especialistas |

Todo job com `chat_id` avisa o chat ao terminar (sucesso ou falha). Se o envio falhar, uma varredura a cada 20 s reentrega.

---

## 6. CêÂ©rebro (`src/cerebro/`)

**MemêÂ³rias** (tabela `memories`, igual êÂ  do v2): cada mensagem sua com mais de 20 caracteres vira uma memêÂ³ria, classificada por regex PT-BR + inglêÂªs em `semantic` (durêÂ¡vel: "meu", "prefiro", "sempre", "nunca", "lembra", "moro em", "meu nome"...) ou `episodic`. Pergunta nunca vira fato. Dedupe por hash da frase normalizada.

**Salience**: comeêÂ§a em 1.0, +0.1 a cada uso; decai por dia sem uso (semêÂ¢ntica 0,5 %, episêÂ³dica 2 %); abaixo de 0.05 e sem acesso hêÂ¡ 30 dias, êÂ© apagada.

**Busca**: FTS5 (palavra-chave) + vetor `bge-m3` (BLOB de 1024 floats, cosseno em JS). Vetores sêÂ£o indexados pelo cron `indexar-memoria` a cada 15 min.

**Contexto no prompt** (3 camadas, teto 600 tokens): 3 por palavra-chave, 3 por vetor, 3 mais importantes, 3 mais recentes, sem repetir, mais 3 insights.

**ConsolidaêÂ§êÂ£o noturna** (cron 4h, no Ollama, custo zero): funde duplicatas (fica a mais recente), detecta contradiêÂ§êÂµes por data (a antiga recebe `superseded_by`, nunca êÂ© apagada) e gera atêÂ© 3 insights por chat.

**Vault curado** (`~/vault/MEMORY.md` e `USER.md`): o bot propêÂµe, vocêÂª aprova (`/memoria aprovar <id>`). Nada êÂ© escrito sem aprovaêÂ§êÂ£o. `USER.md` entra no prompt de toda conversa.

**ImportaêÂ§êÂ£o do v2**: `VACUUM INTO` faz um snapshot consistente do banco do v2 (que continua em uso) e insere com `origem='v2'`. Idempotente.

**Loop de aprendizado de skills**: rascunhos vêÂ£o para `skills/_rascunhos/`; nunca sêÂ£o promovidos sozinhos.

---

## 7. Gestor do Ollama (`src/ollama/`)

SêÂ³ HTTP com o serviêÂ§o systemd (nunca `ollama serve`). `config/ollama.yaml`:

| papel | modelo | por quêÂª |
|---|---|---|
| `roteador` | `llama3.2` | classificaêÂ§êÂ£o em JSON, 2 s, 4 GB |
| `geral` | `qwen3.8:27b`, residente | **mesma tag do v2**: um êÂºnico modelo serve os dois bots |
| `embed` | `bge-m3` | vetores da memêÂ³ria, 0,7 GB |
| `pesado` | `llama3.1:70b`, **desligado** | 42 GB; sêÂ³ depois do corte |

**Preflight** antes de qualquer chamada local: modelo jêÂ¡ residente passa; pequeno precisa de tamanho + 4 GB livres; grande nêÂ£o residente precisa de `PISO_RAM_GB` (40) e de **nenhum outro grande carregado**. Se falhar, cai para o tier barato e alerta. O v3 **nunca descarrega** modelo que nêÂ£o carregou (pode ser do v2).

**Probe** a cada 60 s: `/api/ps`, latêÂªncia de um "ok" no roteador, RAM. Alerta se Ollama fora, latêÂªncia > 5 s, RAM < 10 GB, dois modelos grandes residentes.

---

## 8. Custo (`src/custo/`)

`gateway.ts` êÂ© o **êÂºnico** ponto por onde uma chamada de LLM passa (inclusive embeddings). Ordem: orêÂ§amento ê¢â â escolhe provedor pelo tier ê¢â â preflight de RAM (se local) ê¢â â chama ê¢â â mede latêÂªncia ê¢â â calcula custo ê¢â â grava em `chamadas_llm`.

| tier | provedor | modelo | quando |
|---|---|---|---|
| `local` | Ollama | qwen3.8:27b | padrêÂ£o; custo 0 |
| `barato` | OpenRouter | claude-haiku-4.5 | raciocêÂ­nio longo em resposta direta, ou Ollama sem RAM |
| `premium` | `claude -p` (CLI) | sonnet/opus por agente | rota agente; custo real vem do prêÂ³prio CLI |

OrêÂ§amento (`config/orcamento.yaml`, `ORCAMENTO_MENSAL_USD`): aviso a 70 %, **trava a 100 %** (sêÂ³ Ollama passa). Subir de tier registra o motivo.

---

## 9. Tarefas, cron e heartbeat (`src/tarefas/`)

- **Cron** vira job na fila com `idem_key = nome@ocorrêÂªncia` (nunca dispara duas vezes). SessêÂ£o `isolada` (contexto limpo) ou `principal`. PadrêÂ£o: `lembretes` (1 min), `resumo-sessoes` (1 min, seêÂ§êÂ£o 3), `indexar-memoria` (15 min), `decaimento` (3h30), `consolidacao-noturna` (4h), `backup-noturno` (4h15), `daily-8h`.
- **Heartbeat** a cada 30 min: recupera leases vencidos, cancela zumbi (rodando > 2êâ o timeout de 20 min), alerta 3 falhas da mesma tarefa em 1 h.
- **Suas tarefas** (`tarefas_usuario`): lembrete por data, resumo no `/daily`.

---

## 9b. Controle da conversa (fase 9: interruptores, modos de fila, persona, contexto)

Tudo desta seêÂ§êÂ£o fica na tabela `prefs` (KV por chat; `'*'` êÂ© global) e sobrevive a restart.

### Interruptores (`/parar`, `/retomar`)

| Alvo | O que bloqueia | O que continua |
|---|---|---|
| `tudo` | qualquer resposta (Telegram, CLI, HTTP, cronê¢â âresponder) e qualquer agente | comandos de barra; manutenêÂ§êÂ£o na lane `ollama` (consolidaêÂ§êÂ£o, ingestêÂ£o, indexaêÂ§êÂ£o, backup) |
| `agentes` | despacho de `claude -p` (lead e especialistas) | resposta direta no Ollama |
| `agente:<id>` | sêÂ³ aquele agente (`/parar ops quebrou`) | o resto |

- `/parar` sozinho lista o que estêÂ¡ ligado, com motivo. `/retomar` sem alvo desliga todos.
- Ligar cancela o que estêÂ¡ em voo nas lanes `chat`, `agente` e `io` que bate com o alvo. Um `claude -p` em execuêÂ§êÂ£o morre na batida seguinte do worker (atêÂ© 30 s).
- Job enfileirado **antes** do `/parar` falha ao ser pego, com o motivo, sem gastar token.

### Modos de fila (`/fila`)

O que fazer com uma mensagem que chega enquanto outra estêÂ¡ em curso. Por chat; padrêÂ£o `collect`.

| Modo | Comportamento | DiferenêÂ§a para o openclaw |
|---|---|---|
| `collect` | junta mensagens seguidas por 2 s e responde uma vez | igual |
| `followup` | sem janela; se ocupado, entra na fila e responde depois | igual |
| `steer` | se ocupado, **substitui** o que estava na fila deste chat pela nova, prioridade alta | o openclaw injeta no agente em execuêÂ§êÂ£o; com `claude -p` em subprocesso nêÂ£o dêÂ¡, entêÂ£o a mensagem sêÂ³ entra quando o agente atual terminar |
| `interrupt` | cancela fila e agentes deste chat (por `flow_ref = canal:chat`) e responde êÂ  nova agora | resposta direta jêÂ¡ em voo no Ollama nêÂ£o êÂ© abortêÂ¡vel: ela termina e êÂ© descartada (contador de geraêÂ§êÂ£o por chat) |

### Persona (`/personality`, `SOUL.md`)

TrêÂªs camadas, sempre somadas, nesta ordem no prompt:

1. `IDENTIDADE.md` (raiz): a base, nunca sai.
2. `agents/<id>/SOUL.md`: persona fixa daquele agente (opcional; precisa de restart para o registry reler).
3. `personalidades/<nome>.md`: escolhida por chat com `/personality <nome>`; `/personality off` volta ao padrêÂ£o. Vale para resposta direta e agentes.

Trocar a personalidade apaga as sessêÂµes `--resume` do chat, senêÂ£o o agente retomaria com a voz antiga por atêÂ© 55 min. Exemplos que jêÂ¡ vêÂªm: `curto`, `professor`. Criar uma = um `.md` novo na pasta.

### `/context [detail] [texto]`

Mede, sem chamar modelo de chat, quanto do prompt êÂ© cada camada (identidade, persona, `USER.md`, memêÂ³ria e insights, histêÂ³rico, skills, regras, mensagem), para a resposta direta e para o agente. `detail` lista os itens de memêÂ³ria e histêÂ³rico. Sem `texto`, usa a êÂºltima mensagem sua do chat como consulta. O retrieval roda em modo somente leitura: `/context` nêÂ£o infla saliêÂªncia.

### `doctor --deep`

`npm run doctor -- --deep` acrescenta quatro probes que **exercitam** o sistema, marcados como probe: `GET /health` do serviêÂ§o; `sendMessage` no Telegram para o `ALLOWED_CHAT_ID` (nunca `getUpdates`); uma chamada ao modelo `roteador` pelo gateway de custo em banco de memêÂ³ria (nêÂ£o entra em `chamadas_llm`); e um job `doctor-probe` na lane `io` que o worker do serviêÂ§o precisa pegar e concluir em 30 s (falha com "serviêÂ§o antigo" se o binêÂ¡rio no ar nêÂ£o tiver a tarefa: reinstale).

### MCP por agente (`mcp_config`)

No `agents/<id>/agent.yaml`, `mcp_config: mcp.json` (caminho relativo êÂ  pasta) faz o `claude -p` subir com `--mcp-config <arquivo> --strict-mcp-config`: o agente vêÂª **sêÂ³** esses servidores. Sem a chave, herda os MCP do `~/.claude` como sempre. Modelo em `agents/_template/mcp.json.example`. Um cliente MCP nativo no caminho Ollama estêÂ¡ anotado como fase 10 em [docs/INCORPORAR-V3.md](docs/INCORPORAR-V3.md), sem ordem de inêÂ­cio.

---

## 10. Canais (`src/canais/`)

- **Telegram** (grammy): sêÂ³ o `ALLOWED_CHAT_ID`; markdown simples vira HTML; mensagens longas fatiadas; 409 vira log, nêÂ£o loop.
- **CLI**: stdin/stdout quando hêÂ¡ TTY ou `--cli`.
- **HTTP**: `127.0.0.1` por padrêÂ£o (`POST /mensagem` dispara agente com permissêÂµes). Expor na LAN sêÂ³ com `HTTP_BIND_V3=0.0.0.0` **e** `DASHBOARD_TOKEN_V3`. Rotas do painel em `src/painel/http-painel.ts` (`/painel`, `/api/painel[/<grupo>]`, `/api/painel/falha`, `POST /api/vagas`).
- **Slack**: Web API via fetch, probe de OAuth no doctor; desligado atêÂ© o corte (token êÂ© do v2).
- **WhatsApp** (3.35.17, Evolution API v2 em Docker ê¢â¬â `evolution/`): o nêÂºmero pessoal do Nei entra como aparelho conectado. **Fase 1: sêÂ³ a conversa "eu comigo" vira comando**, e sêÂ³ ela recebe resposta (prefixo `ê°Å¸Â¤â`). Contatos, grupos, status e o que o Nei manda a outras pessoas sêÂ£o descartados no filtro (`whatsapp-filtro.ts`) sem log de texto nem nome; a Evolution nêÂ£o grava mensagens (`DATABASE_SAVE_*=false`) e ignora grupos (`groupsIgnore`). Entrada por webhook num ouvinte prêÂ³prio (`10.95.31.1:3144`, sêÂ³ `POST /webhook/evolution/<segredo>`, sêÂ³ da rede docker); a 3142 continua no loopback. Recusa ligar se o v2 tiver `WHATSAPP_ENABLED` ligado.
  - O processo, do inêÂ­cio ao fim:
    1. ê¢Å¡â¢ê¯Â¸Â `cd evolution && docker compose -p evolution-v3 up -d` (Evolution em `127.0.0.1:18095`, segredos em `evolution/.env`).
    2. ê¢Å¡â¢ê¯Â¸Â `python3 evolution/evo.py criar` (instêÂ¢ncia `pessoal`, grupos ignorados, sem histêÂ³rico).
    3. ê°Å¸Â§Â  `python3 evolution/evo.py qr` ê¢â â o Nei lêÂª o QR no celular (Aparelhos conectados).
    4. ê¢Å¡â¢ê¯Â¸Â `WHATSAPP_ENABLED=1` no `.env` do v3 + `bash scripts/instalar-servico.sh`.
    5. ê°Å¸Â§Â  O Nei escreve na conversa com ele mesmo; o bot responde ali. `evo.py estado` confere; `evo.py sair` desconecta.

---

## 11. Telemetria e alertas

Logs pino JSON no journal. `GET /health` devolve `ok` (Ollama online, RAM ê¢â°Â¥ 10 GB, heartbeat < 90 min) mais fila, modelos, RAM, orêÂ§amento. Alertas com dedupe de 30 min por chave, entregues no chat permitido do Telegram: Ollama fora, RAM baixa, lease morto, zumbi, 3 falhas, orêÂ§amento 70 %/100 %.

Dashboard antigo (`/dashboard`): health, Ollama/RAM, fila por lane, custo 14 dias (sparkline) e por tier/agente, memêÂ³ria, jobs recentes. Atualiza a cada 10 s.

### Painel de monitoramento (3.13.6, `src/painel/`)

Tela para ficar aberta numa TV (1920êâ1080 sem rolagem) ou no celular (uma coluna). Nove grupos: Esperando vocêÂª êÂ· MêÂ¡quina êÂ· Bots êÂ· ProduêÂ§êÂ£o êÂ· PublicaêÂ§êÂ£o êÂ· CrêÂ©ditos e logins êÂ· Sites êÂ· Vagas êÂ· Terminais. Clique abre o detalhe. ProduêÂ§êÂ£o, PublicaêÂ§êÂ£o e Terminais têÂªm trêÂªs modos (Lista, êÂcones, Imagens), guardados no navegador. Faixa de alerta no topo; "Voz" (pt-BR, desligada por padrêÂ£o) fala sêÂ³ alerta novo.

NêÂ£o gasta token nem modelo: sêÂ³ lêÂª `/proc`, `statfs`, o banco do v3, o `ARCKHÉccbot.db` (somente leitura), o fim dos JSONL, `journalctl`/`systemctl --user` e os comandos `fila-vaga`/`terminais` do hub, tudo com cache (painel 5 s, timers 60 s, GPU 5 min, boots 10 min). Medido: ~10 ms e ~20 ms de CPU por leitura quente; a primeira leitura fria ~250 ms.

**O processo do painel, do inêÂ­cio ao fim**

1. ê¢Å¡â¢ê¯Â¸Â O navegador pede `GET /api/painel` a cada 15 s (troca sêÂ³ o cartêÂ£o que mudou).
2. ê¢Å¡â¢ê¯Â¸Â `agregador.ts` coleta cada grupo isolado; fonte ausente vira "sem dados" no cartêÂ£o, nunca erro 500.
3. ê¢Å¡â¢ê¯Â¸Â `alertas.ts` aplica as regras (lista êÂºnica): disco > 90 %, memêÂ³ria < 10 GB, GPU sem memêÂ³ria na êÂºltima hora, reinêÂ­cio < 6 h, job/rodada falhou (24 h), rodada presa > 90 min, fila com erro recente (48 h), site fora, limite > 80 %, serviêÂ§o parado, terminal interrompido, aviso manual a ê¢â°Â¤ 2 dias.
4. ê¢Å¡â¢ê¯Â¸Â Sites: um GET por site a cada 5 min, sêÂ³ enquanto alguêÂ©m olha o painel (`PAINEL_SITES=0` desliga). Lista em `~/.config/ARCKHÉ/painel-sites.json`.
5. ê°Å¸Â§Â  Avisos manuais (ex.: "OAuth YouTube: conferir") em `~/.config/ARCKHÉ/painel-avisos.json` (`[{titulo, ate, nivel}]`).
6. ê°Å¸Â§Â  Vagas: o Nei muda no detalhe de Vagas (ê¢Ëâ/+) ou no terminal com `vagas <classe> <n>`. O painel chama o mesmo comando (`execFile`, sem shell); exige `DASHBOARD_TOKEN_V3` e o token no cabeêÂ§alho Bearer. Sem token, a tela fica sêÂ³ leitura.
7. ê¢Å¡â¢ê¯Â¸Â Alerta no Telegram: pronto e DESLIGADO (`PAINEL_ALERTA_TELEGRAM=1` liga; nunca repete a mesma chave, estado em `store/painel-avisados.json`).

**VersêÂ£o JARVIS (3.14.7):** `/jarvis` mostra os mesmos dados no visual HUD do kit jarvis-painel (nêÂºcleo com anêÂ©is, bom dia falado, teclas 1ê¢â¬â4). Mesmo login; botêÂ£o "VersêÂ£o Jarvis" no painel e "Painel clêÂ¡ssico" para voltar. SêÂ³ lêÂª.

**Terminais (3.15.7):** cada sessêÂ£o mostra quem abriu (ê°Å¸âÂ¤ vocêÂª no terminal êâ ê°Å¸Â¤â agente: timer, bot, outra sessêÂ£o), modelo, contexto, custo e êÂºltimo pedido, lidos do retrato que a statusline grava em `~/.local/share/ARCKHÉ/terminais/estado/` e do transcript. A conversa abre sêÂ³ para leitura (`/api/painel/terminal`, segredos mascarados).

**Painel pela rede local / têÂºnel, com senha (3.13.7)**

A porta **3142 nunca sai do loopback**: ela tem o `POST /mensagem`, que chega a um agente com permissêÂ£o total. Para a LAN ou para o têÂºnel (ccc.ARCKHÉ.pro) existe a **porta prêÂ³pria do painel, 3143**, que sêÂ³ serve login, painel e vagas (qualquer outra rota ê¢â â 404).

1. ê°Å¸Â§Â  Definir a senha (uma vez): `npm run painel-senha` (pede duas vezes, sem mostrar) ou `npm run painel-senha -- --gerar` (cria uma forte e a escreve UMA vez em `~/.config/ARCKHÉ/painel-senha-inicial.txt`; leia, guarde e apague). SêÂ³ o hash scrypt fica em `~/.config/ARCKHÉ/painel-senha.json` (600). Trocar a senha derruba todas as sessêÂµes.
2. ê¢Å¡â¢ê¯Â¸Â Para a rede local, no `.env` do v3: `PAINEL_BIND=0.0.0.0` (porta `PAINEL_PORT=3143`). Sem senha definida o painel recusa sair do loopback. Depois: `bash scripts/instalar-servico.sh`.
3. ê°Å¸Â§Â  Abrir `http://<IP-da-mêÂ¡quina>:3143/` ê¢â â tela de login. O aparelho fica lembrado por 365 dias, renovados a cada uso; o navegador pode guardar a senha. "Sair deste aparelho" e "Sair de todos" no topo do painel.
4. ê°Å¸Â§Â  Com sessêÂ£o, as vagas mudam pelo detalhe de Vagas (sem token Bearer; CSRF por `X-Painel` + Origin).
5. ê¢Å¡â¢ê¯Â¸Â TêÂºnel (depois): cloudflared aponta `ccc.ARCKHÉ.pro` para `http://127.0.0.1:3143`. O cookie ganha `Secure` com `X-Forwarded-Proto: https`; o limite de tentativas usa `CF-Connecting-IP`.
6. ê°Å¸Â§Â  Google (depois): criar a aplicaêÂ§êÂ£o no Cloudflare Access e definir `PAINEL_CF_ACCESS_AUD`, `PAINEL_CF_ACCESS_TEAM` e `PAINEL_EMAILS` (lista de e-mails aceitos). Sem essas trêÂªs, o caminho Google fica desligado.

| variêÂ¡vel | padrêÂ£o | |
|---|---|---|
| `PAINEL_PORT` | 3143 | `0` desliga o servidor do painel |
| `PAINEL_BIND` | 127.0.0.1 | `0.0.0.0` para a LAN (exige senha) |
| `PAINEL_SENHA_ARQ` | `~/.config/ARCKHÉ/painel-senha.json` | |
| `PAINEL_CF_ACCESS_AUD` / `PAINEL_CF_ACCESS_TEAM` / `PAINEL_EMAILS` | | login Google via Cloudflare Access |

Backup noturno: `VACUUM INTO` + `age` (se `AGE_RECIPIENT`) ou gzip, retenêÂ§êÂ£o 14, em `store/backups/`.

---

## 12. Garantias de memêÂ³ria na coexistêÂªncia com o v2

- **Mesmas tags do v2**: um modelo residente para os dois bots. Mudar a tag do `geral` sem mudar no v2 = dois modelêÂµes = OOM.
- **Preflight de RAM** e polêÂ­tica de 1 grande residente; nunca descarrega modelo alheio; 70b desligado.
- **Unit com `MemoryHigh=1.5G` / `MemoryMax=2G`** (cgroup v2 delegado, verificado) e `--max-old-space-size=1024`. Pico observado: ~1 GB com um `claude -p`.
- Lane `agente` com concorrêÂªncia 1. WhatsApp/Slack desligados.
- O `keep_alive: -1` do modelo geral fixa 17 GB na RAM (a mêÂ¡quina foi de 57 para 35 GB livres). êâ° o desenho do plano; para soltar, troque para `10m` em `config/ollama.yaml`.

---

## 13. ConfiguraêÂ§êÂ£o

`.env` do v3 (sêÂ³ o especêÂ­fico; keys compartilhadas vêÂªm em runtime do `.env` do v2):

| variêÂ¡vel | default | |
|---|---|---|
| `TELEGRAM_BOT_TOKEN_V3` | | token prêÂ³prio; o do v2 êÂ© recusado |
| `PORT_V3` | 3142 | |
| `HTTP_BIND_V3` | 127.0.0.1 | |
| `DASHBOARD_TOKEN_V3` | | protege `/` e `/api/*`; sem ele o `POST /api/vagas` responde 403 |
| `PAINEL_SITES` | 1 | `0` desliga a checagem dos sites |
| `PAINEL_ALERTA_TELEGRAM` | 0 | `1` liga o aviso de alerta novo no Telegram (aguarda OK do Nei) |
| `VAGAS_ARQ` | `~/.config/ARCKHÉ/vagas.json` | mesmo override do comando `vagas` |
| `PISO_RAM_GB` | 40 | GB livres para carregar modelo grande |
| `ORCAMENTO_MENSAL_USD` | 50 | |
| `SLACK_ENABLED` / `WHATSAPP_ENABLED` | 0 | |
| `AGE_RECIPIENT` | | backup cifrado |
| (tabela `prefs`) | | interruptores, modo de fila e personalidade por chat; `/parar`, `/fila`, `/personality` gravam aqui |
| `CLAUDE_BIN` / `CODEX_BIN` | claude / codex | |

YAML em `config/`: `ollama.yaml` (papêÂ©is, piso, probe), `precos.yaml` (USD/1M tokens, tiers), `orcamento.yaml`.

---

## 14. Layout

```
src/
  bus/           barramento de eventos tipado
  canais/        telegram êÂ· cli êÂ· http(+dashboard) êÂ· slack êÂ· whatsapp(stub) êÂ· guarda de exfiltraêÂ§êÂ£o
  painel/        painel de monitoramento: fontes/ (mêÂ¡quina, bots, produêÂ§êÂ£o, publicaêÂ§êÂ£o, crêÂ©ditos, sites, vagas, terminais) êÂ· alertas êÂ· tela/
  fila/          store/worker/runner portados do ARCKHÉccbot (lanes: chat, agente, ollama, cron, io)
  orquestrador/  orquestrador êÂ· roteador êÂ· comandos êÂ· agente-cli êÂ· skills êÂ· agentes êÂ· tarefas-fila
  ollama/        gestor (registry, preflight, probe) êÂ· cliente HTTP êÂ· ram
  custo/         gateway (êÂºnico ponto de LLM) êÂ· registro êÂ· orêÂ§amento êÂ· preêÂ§os
  provedores/    ollama êÂ· openrouter êÂ· anthropic
  cerebro/       memoria (FTS5+vetor) êÂ· contexto (3 camadas) êÂ· consolidacao êÂ· vault êÂ· importar-v2
  tarefas/       cron êÂ· heartbeat êÂ· usuario êÂ· padrao
  telemetria/    logger pino êÂ· alertas com dedupe
  dashboard/     html
  cli/           doctor êÂ· importar êÂ· chat
  db/            abrir êÂ· migrations (com checksum) êÂ· backup
config/          ollama.yaml êÂ· precos.yaml êÂ· orcamento.yaml
systemd/         openpcbotv3.service
skills/, agents/ copiados do v2 como estêÂ£o (skills/_rascunhos = loop de aprendizado)
IDENTIDADE.md    persona e limites do bot (entra em todo prompt)
```

Regras: nenhum mêÂ³dulo acima de 500 linhas; toda chamada de LLM passa por `custo/gateway.ts`; Ollama sêÂ³ por HTTP; falha real vira linha em `FALHAS.md`.

## 15. O que ainda nêÂ£o estêÂ¡

- **Fase 8 (corte)**: trocar o token de produêÂ§êÂ£o, v2 sêÂ³ leitura por 30 dias, arquivar. SêÂ³ com ordem explêÂ­cita.
- **Fase 10 (anotada)**: cliente MCP nativo no caminho Ollama, servidor MCP do ARCKHÉvox, voz no Telegram ([docs/VOZ-TELEGRAM.md](docs/VOZ-TELEGRAM.md) ê¢â¬â hoje sêÂ³ o v2 tem), `/retry` `/undo`, rodapêÂ© de uso, saêÂºde de skills ([docs/INCORPORAR-V3.md](docs/INCORPORAR-V3.md)).
- WhatsApp fase 2+ (resumo de grupos escolhidos, listas de contatos, envio com confirmaêÂ§êÂ£o), Slack ligado.
- `steer` nêÂ£o injeta no agente em execuêÂ§êÂ£o (ver 9b).
- RetenêÂ§êÂ£o da tabela `jobs` (hoje nunca purga; ~1,5 k linhas/dia com o cron de lembretes).
- MemêÂ³ria guarda a frase inteira, nêÂ£o um fato extraêÂ­do.

---

Projeto  - ARCKHÉe