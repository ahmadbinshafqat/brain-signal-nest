# Signal Nest

A tiny NestJS web app that listens to live data from webhook or API polling sources and turns matching payloads into a simple alert board.

## Core MVP

- Create monitored feeds with a name, source type, endpoint, and rule expression.
- For `webhook` feeds, Signal Nest gives you a local ingest URL: `POST /webhooks/:projectId`.
- For `poll` feeds, Signal Nest polls the configured URL on a timer.
- Incoming JSON payloads are stored as events, evaluated against the rule, and matching events create alerts.
- The alert board updates live using Server-Sent Events (SSE).

## Architecture

```mermaid
flowchart LR
  Browser[Web UI / Alert Board] -->|Create project, list data| API[NestJS Controllers]
  Browser -->|SSE subscribe| Stream[Alert Stream SSE]
  ExternalWebhook[External webhook sender] -->|POST JSON| Webhook[/POST /webhooks/:id/]
  Poller[Scheduled Poller] -->|GET source URL| APIEndpoint[External API]
  Webhook --> Service[Signal Service]
  Poller --> Service
  API --> Service
  Service --> Rule[Rule Evaluator]
  Rule --> DB[(SQLite via TypeORM)]
  Service --> Stream
```

## Rule expression syntax

Rules are intentionally small and operator-friendly:

```txt
field.path == "value"
field.path != "value"
field.path > 10
field.path >= 10
field.path < 10
field.path <= 10
field.path contains "text"
```

Examples:

- `status == "down"`
- `severity contains "critical"`
- `metrics.cpu > 80`

The matched field path is stored with the event and displayed on the alert board.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
cp .env.example .env
npm install
npm run start:dev
```

Open <http://localhost:3000>.

## Try the webhook flow

1. Start the app.
2. Open the UI and use the seeded **Example Webhook** project or create a new webhook project with rule `status == "down"`.
3. Send a matching payload:

```bash
curl -X POST http://localhost:3000/webhooks/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"down","service":"checkout"}'
```

A live alert should appear without refreshing.

## Try the polling flow

Create a project with:

- Source Type: `poll`
- Endpoint: a URL returning JSON, for example `https://api.github.com/repos/nestjs/nest`
- Rule: `stargazers_count > 1`

The poller runs every `POLL_INTERVAL_SECONDS` and creates alerts when the latest response matches.

## Environment variables

See `.env.example`.

| Variable | Description | Default |
| --- | --- | --- |
| `PORT` | HTTP port for the NestJS server | `3000` |
| `DATABASE_PATH` | SQLite database file path | `signal-nest.sqlite` |
| `POLL_INTERVAL_SECONDS` | Interval for polling projects with `sourceType=poll` | `30` |

## Smoke test

```bash
npm test
```
