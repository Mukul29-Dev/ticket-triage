# Ticket Triage

A local support inbox that helps you decide what to work on next. You enter tickets; Qwen suggests a priority, category, and next step. You decide whether the issue is resolved.

## Run the inbox

From the project directory, using Node.js 24 or newer:

```sh
node server.mjs
```

Open [the inbox](http://127.0.0.1:3000/). There is no package installation or build step. SQLite creates a local database on first use. You can create, search, resolve, and reopen tickets without AI.

## Enable AI triage

1. Start Ollama locally. If it is not already running, run `ollama serve` in a separate terminal.
2. Download the model with `ollama pull qwen3.5:9b`.
3. Click **New ticket** and describe the symptoms and who is affected. For example: “Since 10:05, every customer gets a 503 at checkout; browsing still works.”
4. Click **Triage queue**. Keep the page open while it processes open tickets without an existing recommendation. The queue updates after each result.
5. Click a ticket subject to read its category and suggested next step. The model does not check logs, contact customers, or resolve tickets.

If the queue pauses, check that Ollama is running and that `ollama list` includes the configured model. Click **Triage queue** again after fixing the issue; completed reviews are skipped.

## Configuration

Set these environment variables before starting the server if you want to override the defaults.

| Variable | Default | Purpose |
| --- | --- | --- |
| PORT | 3000 | Port for the local inbox |
| OLLAMA_MODEL | qwen3.5:9b | Installed Ollama model tag |
| TICKET_DB | tickets.sqlite | Database path, relative to the directory where you start Node unless absolute |

For the code layout and request flow, see [Architecture](ARCHITECTURE.md).
