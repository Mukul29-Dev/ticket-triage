# How Ticket Triage works

The browser manages the queue workflow. The Node server owns the database and calls Ollama. Ticket text stays on the local machine with the default configuration.

## Follow one ticket

1. **Create:** The browser sends the subject and description to the server, which inserts an open ticket in SQLite.
2. **Review:** Clicking **Triage queue** checks model availability and loads the full queue, regardless of the current search or filter. The browser requests one review at a time for open, untriaged tickets.
3. **Save:** The server sends only the ticket title and description as user content to Ollama's local chat API. It checks the returned priority and the types of the category and next step before saving the analysis.
4. **Prioritize:** The inbox places open tickets first, sorts by Urgent, High, Normal, Low, then Untriaged, and uses newest ID first to break ties. Resolving or reopening a ticket is a separate human action.

The queue is not a background worker: closing the page stops it from requesting subsequent reviews. A failed request pauses the run without undoing saved results.

## Where to make changes

| File | Responsibility |
| --- | --- |
| [index.html](index.html) and [styles.css](styles.css) | Page structure and appearance |
| [app.js](scripts/app.js) | User actions, queue progress, and refreshing data |
| [inbox.js](scripts/inbox.js) | Summary counts, search, filters, and priority sorting |
| [dialogs.js](scripts/dialogs.js) | Ticket detail display and dialog action feedback |
| [api.js](scripts/api.js) and [dom.js](scripts/dom.js) | Browser request and page-element helpers |
| [server.mjs](server.mjs) | HTTP routes, SQLite storage, Ollama prompt, and response validation |

## Local API

| Request | Purpose |
| --- | --- |
| GET /tickets | Return saved tickets |
| POST /tickets | Create a ticket with JSON fields `title` and `details` |
| GET /ai-status | Check Ollama's model list; return an empty JSON string if installed or a warning string otherwise. This does not test inference. |
| POST /tickets/:id/triage | Send an empty JSON object to request and save a recommendation for one ticket |
| POST /tickets/:id/status | Set `status` to `Open` or `Resolved` |

POST requests use the content type `application/json`. See the [README](README.md) for setup and model configuration.
