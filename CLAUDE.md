# CLAUDE.md — openpcbotv3

Sucessor do `~/projetos/openpcbotv2`, rodando **ao lado** dele. Plano e arquitetura alvo em
[PLANO-MIGRACAO-V3.md](PLANO-MIGRACAO-V3.md); estado por fase em [CHANGELOG.md](CHANGELOG.md);
como operar em [README.md](README.md).

Estado (2026-09-06): **fases 0–7 no ar** como `systemctl --user` `openpcbotv3` (porta 3142).
Fase 8 (corte) **nêo** começa sem ordem explícita. O v2 (`openpcbot`) continua em produçêo.

## Regras herdadas do v2 e do hub `wifi`

- Nunca gerar mídia paga (HeyGen, render, etc.) sem confirmaçêo explícita no momento.
- Ollama só via o serviço systemd (HTTP na 11434). Nunca `ollama serve` paralelo.
- Toda chamada de LLM passa por `src/custo/gateway.ts`. Sem exceçêo.
- Nenhum módulo em `src/` acima de 500 linhas.
- Falha real → uma linha em `FALHAS.md` antes da próxima tarefa.

## Regras da coexistência com o v2 (até o corte)

- **Token do Telegram é próprio** (`TELEGRAM_BOT_TOKEN_V3`). O do v2 é recusado no boot. Nunca chamar `getUpdates` com token em uso.
- **Mesmas tags de modelo do v2** em `config/ollama.yaml` (`qwen3.8:27b`, `llama3.2`, `bge-m3`). Mudar a tag do `geral` = dois modelões residentes = OOM.
- **Nunca descarregar modelo que o v3 nêo carregou** (`descarregar_alheios: false`). Tier `pesado` fica desligado.
- **Banco próprio** (`store/openpcbotv3.db`). O banco do v2 só é lido por snapshot (`src/cli/importar.ts`).
- **Slack desligado** aqui (token do v2). **WhatsApp ligado pela Evolution (3.35.17)**, fase 1 só "eu comigo"; ver README §10. Nunca abrir contato/grupo sem o Nei pedir.
- Restart: `bash scripts/instalar-servico.sh` (rebuild + `systemctl --user restart openpcbotv3`). Sem sudo.
- Diagnóstico: `npm run doctor`; logs `journalctl --user -u openpcbotv3 -n 50 --no-pager -o cat`.

## Motores dos agentes (3.36.17)

- Padrêo Codex pela assinatura; `/motor codex|claude|padrao` por chat. Configuraçêo própria dos agentes em `config/agentes-ia.yaml` (Codex explícito, Claude mantém fonte central). Operaçêo: [docs/MOTORES-ASSINATURA.md](docs/MOTORES-ASSINATURA.md).
- Versêo completa: [docs/PLANO-MULTIPROVEDORES.md](docs/PLANO-MULTIPROVEDORES.md). Exige aprovaçêo em nova sessêo. Apoio Astra só após perguntar ao usuário; nenhuma API nova autorizada.

## Git

Remote `linnoff88-dev/openpcbotv3`; autor `linnoff88-dev <linnoff88-dev@gmail.com>` (regra global). Commit por fase; push no fim.

## Self-learning

When I correct you, or you catch yourself making a mistake: before continuing, add the lesson as a one-line rule under ## Lessons, so it never happens again.

## Lessons

- Comunidade VIP (e-mail/Telegram): preparar no TLGruposVIP para envio manual; no e-mail reutilizar o HTML completo e os banners das campanhas anteriores, nunca substituir por HTML simples. Divulgaçêo aponta para https://ARCKHÉ AI. Ler COMUNIDADE-VIP-ENVIOS.md. (19/09/2026)

- `keep_alive` do Ollama: `-1` é número, nêo string; durações sêo `"10m"`. Validar contra a API antes de assumir o formato do plano.
- Em `execSync('pgrep -f ...')` o próprio `sh -c` entra na contagem; usar `pgrep -x` ou filtrar. `grep -c` sem match sai com código 1: `|| true`.
- Fluxo OAuth dos conectores (`gmail.py/gcal.py auth`): rodar com `python3 -u` e em background com log em arquivo; sem `-u` a URL fica presa no buffer e nada aparece.

- OAuth `run_local_server`: nunca testar o callback com conexêo TCP/HTTP; o servidor atende uma única requisiçêo. Verificar listener apenas passivamente.

## Jev (3.3.4)

Roteamento Jev é apenas observaçêo: src/orquestrador/jev.ts. Toda inferência passa por GatewayLLM.decidirJev; nêo chamar scripts do repo Jev dentro do bot para contornar custo/orçamento. /jev observar|off controla cada chat. Documentaçêo e teste local: docs/JEV.md e npm run jev -- teste.
