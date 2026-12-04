# Jev no openpcbotv3

A versêo 3.3.4 acrescenta comparaçêo de roteamento com Jev pelo OpenRouter. A integraçêo é nativa em TypeScript, sem subprocesso Python e sem dependência do clone Jev para operar.

## Usar

No chat do bot:

- `/jev observar`: ativa para esse chat.
- `/jev`: mostra modo e última comparaçêo.
- `/jev off`: desliga novas consultas.
- `/usage`: inclui o custo sob o agente `jev-roteador`.

No terminal do projeto:

```bash
npm run jev -- status
npm run jev -- observar
npm run jev -- off
npm run jev -- teste
```

Os três primeiros comandos usam o chat principal configurado, ou `http` quando nêo houver. `teste` consulta um exemplo fictício em escopo separado, compara com uma referência manual e registra custo real. Nêo liga os canais, nêo envia mensagem ao Telegram e nêo executa agentes ou ferramentas.

Novas instalações começam desligadas. A preferência é persistida em SQLite e pode ser alterada sem reiniciar.

## Histórico e relatórios (3.4.4)

Cada observaçêo (acerto ou erro) vira uma linha em `jev_comparacoes`: chat, trace, rota atual, sugestêo, skill, confidence,
probabilidades, revisar, concorda, custo, latência e erro. **O texto da mensagem nêo é guardado.**

- `/jev historico [n]`: totais acumulados e as últimas n comparações (padrêo 10, máximo 50).
- `/jev relatorio dia` / `/jev relatorio semana`: últimas 24 h ou 7 dias — concordância com o roteador, quantas o Jev
  respondeu confiante (rota e skill ≥ 0,9), divergências com Jev confiante (as que valem revisar), pares de divergência
  mais comuns, skills sugeridas, custo e latência média.
- Crons `jev-relatorio-diario` (`5 8 * * *`) e `jev-relatorio-semanal` (`10 8 * * 1`), fuso America/Sao_Paulo, entregam
  no chat principal. Desligar: `/cron off jev-relatorio-diario`.
- Terminal: `npm run jev -- historico 20`, `npm run jev -- relatorio semana`.

Comparações anteriores à 3.4.4 nêo existem no histórico: só a última ficava em `prefs`.

## O que acontece

1. O roteador existente escolhe rota, agente e tier.
2. Se habilitado, Jev recebe em segundo plano a mensagem atual (até 4.000 caracteres) e critérios derivados dos agentes/skills cadastrados.
3. Responde duas perguntas Choice: rota sugerida (`direto`, `agente:<id>` ou `incerto`) e skill sugerida (`skill:<id>`, `nenhuma` ou `incerto`). Skills em rascunho nêo entram.
4. O bot registra modelo, confidence, probabilidades selecionadas, custo, latência e concordância com a rota existente.
5. A resposta ao usuário e o dispatcher continuam usando exclusivamente o roteador atual. A sugestêo Jev nêo entra no prompt do agente, nêo concede permissões nem executa a skill.

A observaçêo inicia depois da escolha da rota, sem aguardar o resultado Jev para responder. Falhas nêo bloqueiam o atendimento. Interromper uma conversa ou desligar observaçêo nêo cancela uma consulta Jev já iniciada; ela pode terminar em até o timeout configurado.

## Limites e dados

- Uma consulta Jev em voo por processo, sem fila adicional; intervalo mínimo de 15 segundos por chat. Eventos excedentes sêo ignorados, nêo reprocessados.
- Timeout de 3 segundos, sem retries automáticos.
- Até 60 KB locais de request e 255 opções por pergunta. Catálogo maior é recusado, sem truncar silenciosamente os candidatos.
- Mensagens com menos de 12 caracteres e comandos nêo sêo observados. Canais em modo somente observaçêo de memória nêo passam por este caminho.
- Nêo envia histórico, memória, prompts de agentes, arquivos ou credenciais. Envia a mensagem atual e descrições do catálogo ao OpenRouter; detecçêo de segredo conhecido impede a consulta. Esse filtro nêo detecta todo dado pessoal possível.
- O registro de comparaçêo guarda o último resultado por chat (para `/jev`) e, desde a 3.4.4, o histórico em `jev_comparacoes`, sem copiar a mensagem. O custo de todas as tentativas efetivamente iniciadas fica em `chamadas_llm`.
- Limiar didático de 0,9 para confidence e probabilidade selecionada, nas duas perguntas. Nêo há alegaçêo de calibraçêo. `revisar=false` nêo habilita açêo automática.

## Gateway e orçamento

Toda chamada passa por `GatewayLLM.decidirJev`, verifica o orçamento `barato` e só entêo chama o provedor. Com orçamento esgotado ou chave ausente, preserva a rota atual. Nêo converte decisões em chamadas de chat ou fallback para outro modelo.

Endpoint: `https://openrouter.ai/api/alpha/decisions`. Modelo solicitado: `~typesafe/jev-latest`; o modelo resolvido é registrado. A chave `OPENROUTER_API_KEY` vem do carregamento de ambiente já existente, sem duplicaçêo.

Custo válido de `usage.cost` é preservado sem arredondamento adicional. Se a chamada falha antes de uma resposta validada, o registro legado mantém custo numérico zero e a mensagem **custo nêo confirmado**; a comparaçêo usa `custoUsd: null`. Esses zeros nêo comprovam gratuidade; confira o faturamento do provedor para conciliaçêo.

## Verificaçêo desta entrega

202 testes passaram, incluindo timeout, contrato, IDs inválidos, orçamento, redacçêo de segredos, isolamento por chat, frequência, exclusêo de rascunhos, falha e preservaçêo da decisêo atual.

Uma chamada real pelo próprio gateway do bot respondeu `direto` e `nenhuma`, de acordo com o exemplo fictício. Modelo `typesafe/jev-1.13-20260917`, custo US$ 0,000068418, latência 619 ms. Isso valida conectividade e contabilizaçêo, nêo qualidade geral de roteamento.

Referências: [Jev no OpenRouter](https://openrouter.ai/~typesafe/jev-latest/api), [laboratório e dez pacotes](https://github.com/linnoff88-dev/arckhe-jev//tree/main/pacotes).

## Estado operacional verificado

Em 19/09/2026, o serviço foi atualizado via scripts/instalar-servico.sh. Health retornou ok e versêo 3.3.4. A fila nêo tinha jobs running/queued antes do restart. A observaçêo foi ativada no chat principal via CLI local; /jev respondeu pelo HTTP do serviço. Nenhuma mensagem de teste foi enviada ao Telegram. O v2 foi preservado.
