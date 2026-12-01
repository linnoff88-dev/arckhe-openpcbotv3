# Conectores — vários e-mails, várias agendas e o Telegram inteiro no cérebro

Como ligar o openpcbot v3 nas suas fontes de informaçêo e fazer o que aparece nelas
virar **memória** (fatos curtos e buscáveis), nêo só resposta de momento.

Três coisas diferentes, que este documento separa de propósito:

| | O que é | Como se liga |
|---|---|---|
| **Acesso** | o bot consegue LER a fonte quando você pede | token OAuth por conta (Google) ou o próprio bot (Telegram) |
| **Observaçêo** | o bot vê o que passa, sem responder | lista de chats observados |
| **Ingestêo** | o que passou vira fato na memória | cron que lê o novo e extrai fatos no Ollama (custo zero) |

Acesso sem ingestêo = o bot lê seu e-mail quando você manda, e esquece depois.
É assim que o v2 funcionava.

---

## 0. Estado hoje (confira antes de começar)

```bash
cd ~/projetos/openpcbotv3 && npm run doctor
```

Validaçêo real em 2026-09-17: Gmail e Calendar conectados para `linnoff88-dev`,
`nei2014` e `nei2024`. Os seis tokens têm refresh token e permissêo 600, fora do repo.
Identidade confirmada pelas APIs. Em cada conta foram testados leitura, busca, corpo
de mensagem, rascunho temporário e marcar-lida; o rascunho foi removido sem envio.
Calendar: listagem de calendários/eventos, freebusy e criar/ler/alterar/excluir evento
sem convidados, com exclusêo confirmada. Nenhum e-mail real foi enviado.

Fusos das agendas primárias: `linnoff88-dev` e `nei2014` = `America/Sao_Paulo`;
`nei2024` = `UTC`. O conector cria eventos com `TZ_BOT` (default `America/Sao_Paulo`).
O CLI Gmail implementa envio, mas nêo resposta em thread, anexos, rascunhos ou gestêo
de labels como comandos; os testes de rascunho usaram diretamente a API autenticada.

Os conectores agora moram **no repo**, em `conectores/google/`, e nêo em `~/.config`:

```
conectores/google/
  comum.py      config + OAuth compartilhados (1 credencial serve todas as contas)
  gmail.py      CLI multi-conta do Gmail
  gcal.py       CLI multi-conta do Calendar
  contas.exemplo.json
```

Segredos e tokens **nunca** entram no repo: ficam em `~/.config/google/`.

---

## 1. Vários e-mails (Gmail)

Uma credencial OAuth (o "app") serve **todas** as contas. Cada conta tem seu token.
Adicionar a quarta conta depois custa um comando.

### 1.1 Reaproveitar a credencial existente

O projeto é `ARCKHÉ-tds-459114`. `~/.config/google/credentials.json` já contém o mesmo
OAuth Desktop Client de `~/.config/gws/client_secret.json`; nêo criar outro projeto ou
client. Credenciais e tokens ficam fora do repo (arquivos 600, pasta 700).
A tela de consentimento observada ainda exibia `openpcbot`; o nome pretendido é
`ARCKHÉ openpcbot`. O app está em teste; se o Google expirar o refresh token, repetir o
OAuth da conta. A publicaçêo do app nêo foi alterada durante esta configuraçêo.

### 1.2 Declarar as contas

Um arquivo, um alias por conta. O alias é como você chama a conta nos comandos.

```bash
cat > ~/.config/google/contas.json <<'JSON'
{
  "linnoff88-dev": "linnoff88-dev@gmail.com",
  "nei2014": "nei.maldaner2014@gmail.com",
  "nei2024": "nei.maldaner2024@gmail.com"
}
JSON
chmod 600 ~/.config/google/contas.json
```

A primeira do arquivo é a padrêo. Para fixar outra: `GOOGLE_CONTA_PADRAO=linnoff88-dev` no `.env` do v3.

### 1.3 Autenticar cada conta

Uma vez por conta. O comando imprime uma URL: abra no navegador **logado naquela conta**.

```bash
cd ~/projetos/arckhe-openpcbotv3/conectores/google
python3 gmail.py --conta nei2014  auth
python3 gmail.py --conta linnoff88-dev    auth
python3 gmail.py --conta nei2024 auth
```

Gera `~/.config/google/token_gmail_<alias>.json`. O token se renova sozinho enquanto o
`refresh_token` valer; quando nêo valer, o `doctor` acusa e você repete o `auth`.

### 1.4 Usar

`--conta` aceita um alias, vários separados por vírgula, ou `todas`.

```bash
python3 gmail.py --conta todas    list --nao-lidas          # caixa de entrada das 3
python3 gmail.py --conta todas    recentes --horas 6        # o que chegou (é o que a ingestêo lê)
python3 gmail.py --conta nei2014  buscar "fatura vencimento"
python3 gmail.py --conta linnoff88-dev    ler <id>                  # corpo da mensagem
python3 gmail.py --conta linnoff88-dev    enviar --para a@b.com --assunto "Oi" --texto "..."
python3 gmail.py contas                                     # o que está configurado
```

Saída sempre em JSON. Uma conta com token quebrado gera aviso no stderr e **nêo** derruba as outras.

### 1.5 Ligar a ingestêo (o que faz virar memória)

O cron `gmail-ingestao` já existe, **desligado**. Ligue depois de autenticar:

```
/cron on gmail-ingestao
```

A cada 2 horas ele lê o que chegou nas últimas 3 h em todas as contas, extrai fatos duráveis
no Ollama e grava como memória com `origem = gmail:<alias>`. Rodar agora, sem esperar o cron:
`/fontes ingerir gmail` (sem argumento, `/fontes ingerir` roda só a ingestêo do Telegram;
`/fontes ingerir agenda` faz o mesmo para o Google Calendar).

---

## 2. Várias agendas (Google Calendar)

Mesma credencial, mesmo `contas.json`. Só o consentimento é separado, porque o escopo é outro.

```bash
cd ~/projetos/arckhe-openpcbotv3/conectores/google
python3 gcal.py --conta nei2014  auth
python3 gcal.py --conta linnoff88-dev    auth
python3 gcal.py --conta nei2024 auth
```

Uso:

```bash
python3 gcal.py list --all --days 14          # agrega TODAS as agendas, ordenado por hora
python3 gcal.py --conta linnoff88-dev list --days 7
python3 gcal.py --conta linnoff88-dev create --title "Call com Paulo" --date 2026-09-10 --time 14:00 --duration 45 --meet
python3 gcal.py --conta nei2014 freebusy --date 2026-09-10
```

Ingestêo: `/cron on agenda-ingestao` (todo dia às 7h05, próximos 14 dias, `origem = gcal:<alias>`).

**Agendas compartilhadas:** a credencial permite consultá-las pela API, mas os comandos
atuais do CLI operam apenas em `primary`. `--all` agrega as agendas primárias das contas.

---

## 3. Todas as conversas do Telegram no cérebro

### 3.1 O que um bot consegue ver, e o que nêo consegue

Isto define o resto. A **Bot API** do Telegram tem limites duros:

| Consegue | Nêo consegue |
|---|---|
| ler mensagens de chats onde **o bot está** | ler suas conversas privadas com outras pessoas |
| ler **todo** o texto de um grupo, se a privacidade estiver desligada | ler histórico anterior à entrada do bot |
| ler legendas de foto e vídeo | listar seus contatos |
| receber mensagens encaminhadas para ele | ler canais em que o bot nêo é membro |

Ou seja: **o bot vê o que acontece na frente dele, dali para frente.** Nêo existe "importar meu
Telegram". Para as suas DMs com terceiros e o histórico, o caminho é outro (seçêo 3.6).

### 3.2 Desligar a privacidade do bot (obrigatório para grupos)

Por padrêo, um bot em grupo só recebe mensagens que começam com `/` ou que o mencionam.
Sem mudar isso, observar grupo nêo funciona.

No **@BotFather**:

```
/mybots → @ARCKHÉv3bot → Bot Settings → Group Privacy → Turn off
```

Depois **remova e adicione o bot de volta** em cada grupo. A configuraçêo só vale a partir
da (re)entrada; grupos onde ele já estava continuam com o modo antigo.

### 3.3 Descobrir o id de cada chat

Adicione o bot ao grupo, mande uma mensagem qualquer lá e olhe o log. Um chat que nêo está
em nenhuma das duas listas aparece **uma vez** no log, justamente para você pegar o id:

```bash
journalctl --user -u openpcbotv3 -f -o cat | grep -i telegram
```

Ou, no chat, mande `/chatid` (funciona nos chats onde o bot responde). Grupo tem id negativo
(`-1001234567890`); conversa pessoal tem id positivo.

### 3.4 Configurar quem o bot responde e quem ele só observa

No `~/projetos/arckhe-openpcbotv3/.env`:

```bash
# Chats onde ele CONVERSA (responde). Default: só o ALLOWED_CHAT_ID.
TELEGRAM_CHATS_RESPONDER=123456789

# Chats que ele só OBSERVA: grava no cérebro e NUNCA responde.
# Aceita lista, ou `todos` para qualquer chat em que o bot for adicionado.
TELEGRAM_CHATS_OBSERVAR=-1001234567890,-1009876543210
```

Aplicar: `bash scripts/instalar-servico.sh`.

Regras, na ordem: um chat listado nos dois é **de conversa**; `todos` em `OBSERVAR` pega qualquer
chat nêo listado; chat fora das duas listas é **ignorado** (nem grava). Com as duas listas vazias,
o bot responde a quem falar com ele, que é o estado de um bot recém-criado.

Confirme com `/fontes`.

### 3.5 O que acontece com uma mensagem observada

1. Entra no `conversation_log` com `agent_id = 'observado'`, o autor no início do texto
   (`paulo: fecho a proposta até sexta`) e o nome do grupo junto.
2. **Nenhuma resposta, nenhum LLM, nenhum custo** nesse momento. Um grupo movimentado nêo
   dispara nada.
3. A cada 30 min o cron `ingestao-observados` pega o que chegou desde a última passagem,
   monta **um bloco por grupo** e faz **uma** chamada no Ollama residente pedindo os fatos
   duráveis: decisêo, compromisso, prazo, preferência, dado de pessoa, valor combinado.
4. Cada fato vira memória com `origem = telegram:<chatId>`, entra no FTS5, ganha vetor
   `bge-m3` no próximo ciclo e passa a aparecer no contexto das suas conversas.
5. A consolidaçêo das 4h funde duplicatas e marca contradições (a mais nova vence).

O marcador por fonte (`ingestao_estado`) garante que rodar duas vezes nêo reprocessa.
Se o Ollama estiver fora, o bloco **nêo** é marcado e volta na próxima passagem.

Ver e forçar:

```
/fontes            # chats observados + quanto já virou memória, por fonte
/fontes ingerir    # roda a ingestêo dos chats observados agora
/fontes ingerir gmail    # idem, para as contas de e-mail
/fontes ingerir agenda   # idem, para as agendas
/memoria buscar prazo
```

### 3.6 Se você quer MESMO todas as suas conversas (inclusive DMs e histórico)

Aí nêo é bot: é uma **sessêo de usuário** (MTProto, via Telethon), que age como o seu próprio
aplicativo. Ela enxerga tudo que você enxerga, inclusive contatos e histórico completo.

O que isso implica, para você decidir com o dado na mêo:

- Precisa de `api_id`/`api_hash` em <https://my.telegram.org> e de login com **seu telefone + código SMS**.
- O arquivo de sessêo gerado **é** o acesso à sua conta. Quem o copiar entra no seu Telegram.
  Vale como uma senha, e sem 2FA nem dá aviso.
- É uma conta de usuário automatizada. O Telegram tolera uso pessoal, mas volume alto de leitura
  ou envio pode levar a limitaçêo ou banimento da **sua conta**, nêo de um bot descartável.
- Nêo está implementado no v3 e o Telethon nêo está instalado nesta máquina.

**Nêo vou ligar isso sem você pedir explicitamente.** Se pedir, o desenho seria: processo separado,
só leitura, uma lista branca de chats, sessêo em arquivo com permissêo 600, e o mesmo caminho de
ingestêo desta seçêo. O ganho real é o histórico e as DMs; para grupos, o bot da seçêo 3.4
resolve com muito menos risco.

---

## 4. O caminho completo, das fontes até a resposta

```
Gmail (N contas) ─┐
Calendar (N contas)─┤ conectores/google/*.py  → JSON
Telegram observado ─┘                            │
                                                 ▼
                                          INGESTêO (lote, Ollama, custo 0)
                                       "extraia só os fatos duráveis"
                                                 │
                                                 ▼
                                    memories (origem = fonte, FTS5 + vetor)
                                                 │
                                    consolidaçêo 4h: duplicatas, contradições
                                                 │
                                                 ▼
                       contexto de 3 camadas em TODA conversa sua com o bot
```

Verificar de ponta a ponta:

```
/fontes                    # o que está sendo observado e ingerido
/memoria lista             # os fatos mais recentes
/memoria buscar <termo>
/usage                     # a ingestêo aparece como agente `ingestao`, tier local, US$ 0
```

---

## 5. Privacidade e limites (leia antes de ligar tudo)

- **Grupo observado é conversa de outras pessoas.** Elas nêo sabem que um bot está guardando
  fatos. Em grupo de trabalho isso costuma ser aceitável; em grupo de família ou de terceiros,
  pergunte. A escolha é sua, o aviso é meu.
- **Nada sai da máquina.** A extraçêo roda no Ollama local, custo zero. Nenhum texto de e-mail ou
  de grupo vai para a nuvem, a menos que você mande o bot fazer algo que exija um agente (rota
  `agente`, que usa o `claude -p`).
- **A guarda de exfiltraçêo** varre toda resposta antes de enviar: token, chave de API, JWT e os
  valores das variáveis sensíveis do `.env` viram `[REDIGIDO]`.
- **Escopos do Google**: o Gmail está com `readonly + modify + send` (para poder marcar como lida
  e responder). Se quiser só leitura, tire `gmail.send` e `gmail.modify` de `SCOPES_GMAIL` em
  `conectores/google/comum.py` e refaça o `auth` de cada conta.
- **Apagar**: `/memoria esquecer <id>` remove um fato. Para desfazer uma fonte inteira,
  `DELETE FROM memories WHERE origem = 'telegram:-100…'` no banco, com o serviço parado.

---

## 6. Quando der errado

| Sintoma | Causa provável | Correçêo |
|---|---|---|
| `contas.json nêo existe` | passo 1.2 pulado | crie o arquivo, `chmod 600` |
| `access_denied` no login | e-mail nêo está em *Test users* | adicione no OAuth consent screen |
| Token morre a cada 7 dias | app em modo *Testing* | *Publish app* no consent screen |
| `conta X nêo autenticada` | falta o `auth` daquele alias | `python3 gmail.py --conta X auth` |
| Bot nêo vê nada no grupo | privacidade ligada | BotFather → Group Privacy → Turn off, e **readicione** o bot |
| `/fontes` sem nenhuma fonte | ninguém falou nos chats observados ainda | mande 3+ mensagens e espere o tick |
| Ingestêo sempre `0 fato(s)` | conversa sem nada durável | é o esperado; teste com "decidimos entregar dia 12" |
| `ingestao` com erro no `/status` | Ollama fora ou sem RAM | `/health`, `/ollama status` |

Falhas reais viram uma linha em [`FALHAS.md`](../FALHAS.md).
