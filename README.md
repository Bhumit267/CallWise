<p align="center">
  <img src="docs/assets/banner.svg" alt="Callwise — AI voice receptionist" width="100%">
</p>

<h1 align="center">Callwise</h1>

<p align="center">
  <strong>An AI voice receptionist for businesses that cannot afford to miss a customer conversation.</strong>
</p>

<p align="center">
  <a href="https://call-wise.vercel.app"><strong>🌐 Live Frontend</strong></a>
  ·
  <a href="https://callwise-1.onrender.com/api/docs"><strong>⚡ Backend API Docs</strong></a>
  ·
  <a href="#getting-started"><strong>Get Started</strong></a>
  ·
  <a href="docs/README.md"><strong>Documentation</strong></a>
</p>

<p align="center">
  <a href="https://fastapi.tiangolo.com/"><img src="https://img.shields.io/badge/API-FastAPI-009688?style=flat-square&logo=fastapi" alt="FastAPI"></a>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Web-Next.js_14-000000?style=flat-square&logo=next.js" alt="Next.js"></a>
  <a href="https://livekit.io/"><img src="https://img.shields.io/badge/Voice-LiveKit-002CF2?style=flat-square" alt="LiveKit"></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/Data-PostgreSQL_16_%2B_pgvector-336791?style=flat-square&logo=postgresql" alt="PostgreSQL"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="MIT License"></a>
</p>

---

## At a glance

Callwise is a multi-tenant AI receptionist platform for service businesses. It combines a real-time voice agent with a web dashboard so teams can handle customer calls, answer questions from approved business information, manage appointments, and follow up on conversations.

The project is designed around a simple principle: **the AI can converse, but critical business actions must be validated by application code.** Availability checks, booking conflicts, tenant boundaries, and safety controls are not left to the language model to invent.

> **Live deployments:**
> - **Frontend (Vercel):** [https://call-wise.vercel.app](https://call-wise.vercel.app)
> - **Backend API (Render):** [https://callwise-1.onrender.com](https://callwise-1.onrender.com) ([API Docs](https://callwise-1.onrender.com/api/docs) · [Health Check](https://callwise-1.onrender.com/health))
>
> *Note: Render's free tier sleeps after inactivity (the first API request may take ~30–50s to wake up), and real-time voice calls also require a running LiveKit voice worker (`voice_agent`).*

## Product preview

| Workspace | Calls & conversations | Scheduling |
|:---:|:---:|:---:|
| ![Callwise dashboard inbox](docs/screenshots/02-dashboard-inbox-aarav.png) | ![Call detail and AI summary](docs/screenshots/03-call-detail-drawer.png) | ![Appointments calendar](docs/screenshots/04-appointments-aarav.png) |
| **Business inbox** — caller details, tags and triage | **Call detail** — transcripts, summaries and tool activity | **Appointments** — service slots and booking management |

| Knowledge & testing | Follow-ups | Mobile |
|:---:|:---:|:---:|
| ![Knowledge base](docs/screenshots/07-knowledge-base-aarav.png) | ![Follow-up workspace](docs/screenshots/06-follow-ups-aarav.png) | ![Mobile inbox](docs/screenshots/15-inbox-mobile.png) |
| **Knowledge base** — business documents and retrieval | **Follow-up workflow** — callback messages and status | **Responsive view** — inbox on smaller screens |

See the complete [screenshot guide](SCREENSHOTS.md).

## What it can do

- **AI voice conversations:** Real-time audio sessions powered by LiveKit Agents, with configurable speech-to-text, language-model, and text-to-speech providers.
- **Business-grounded answers:** Retrieve information from tenant-managed documents using embeddings and PostgreSQL pgvector.
- **Appointment workflows:** Check availability, book, reschedule, and cancel appointments with deterministic server-side validation.
- **Conversation workspace:** Review calls, transcripts, summaries, caller details, and follow-up messages.
- **Multi-tenant operations:** Keep business data scoped to the active tenant and route inbound sessions using trusted call or session metadata.
- **Website chat widget:** Embed a customer-facing chat experience on a business website.
- **Operational safeguards:** Usage limits, caller abuse controls, emergency kill switch, audit events, and health/metrics endpoints.
- **Provider flexibility:** Configure supported LLM, speech, calendar, telephony, and notification integrations.

## Architecture

```mermaid
flowchart LR
    Caller[Phone caller / Website visitor] --> Ingress[LiveKit SIP / WebRTC / Widget]
    Ingress --> Agent[Callwise voice & chat agent]
    Agent --> Tools[Validated application tools]
    Tools --> API[FastAPI backend]
    API --> DB[(PostgreSQL + pgvector)]
    Dashboard[Next.js dashboard] <--> API
    Agent --> Providers[STT / LLM / TTS providers]
    Providers --> Agent
```

**Core stack**

| Layer | Technology |
|---|---|
| Dashboard & widget | Next.js 14, React, TypeScript, Tailwind CSS |
| API | Python, FastAPI, Pydantic |
| Voice runtime | LiveKit Agents, WebRTC and SIP integration |
| Database | PostgreSQL 16, SQLAlchemy, Alembic, pgvector |
| AI & speech | Groq, Gemini, Ollama, Deepgram, Cartesia |
| Operations | Docker Compose, Caddy, Prometheus-compatible metrics |
| Tests | pytest, Playwright, Node.js unit tests |

More detail: [System architecture](docs/ARCHITECTURE.md).

## Getting started

### Prerequisites

- Python 3.11 or newer
- [uv](https://docs.astral.sh/uv/)
- Node.js 20 or newer and npm
- Docker Desktop / Docker Engine with Compose

### 1. Clone and configure

```bash
git clone https://github.com/Bhumit267/CallWise.git
cd CallWise
cp .env.example .env
```

Review the values in `.env`. The example file contains development defaults and placeholders; replace credentials before connecting real services. Never commit your real `.env` file.

### 2. Start PostgreSQL

```bash
docker compose up -d postgres
```

The local database is exposed on port `5433`.

### 3. Install backend dependencies and initialize the database

```bash
uv sync --all-extras
uv run alembic upgrade head
uv run python -m callwise.cli seed
```

### 4. Run the API

In a terminal from the repository root:

```bash
uv run uvicorn callwise.api.main:app --reload --port 8000
```

API documentation is available at `http://localhost:8000/docs` when the server is running.

### 5. Run the dashboard

In a second terminal:

```bash
cd web
npm ci
```

Create `web/.env.local` with:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Then start the frontend:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo data

The seed command creates local demonstration tenants and accounts. Current demo credentials are documented in [DEMO.md](DEMO.md). Use them only with a local demo database; never reuse demo passwords for real accounts.

## Testing

Backend tests:

```bash
uv run pytest tests/ -q
```

Frontend unit tests:

```bash
cd web
npm ci
npm run test:unit
```

The Playwright signup test is an integration test: it expects the frontend, API, and a dedicated test database to be running. Follow the [testing guide](docs/testing/README.md) before running it.

GitHub Actions runs backend tests and a production frontend build on pushes and pull requests to `main`. See [CI workflow](.github/workflows/ci.yml).

## Deployment

The frontend is deployed at **[call-wise.vercel.app](https://call-wise.vercel.app/login)**.

For a production frontend deployment, configure `NEXT_PUBLIC_API_URL` in the Vercel project to the public HTTPS base URL of your deployed FastAPI backend. Configure the backend's `CORS_ORIGINS` and `APP_URL` to match the deployed frontend origin. Keep all provider secrets on the backend; do not expose private API keys through `NEXT_PUBLIC_*` variables.

For a self-hosted full stack deployment, review [production deployment](docs/DEPLOYMENT.md) and the supplied `docker-compose.prod.yml` / `Caddyfile`.

## Security & trust boundaries

- Tenant ownership is checked by backend application logic; do not treat client-supplied tenant IDs as authorization.
- Booking availability and mutations are validated server-side.
- LiveKit and provider credentials belong in backend environment variables or a secret manager.
- Use a unique, high-entropy `SECRET_KEY` in production and enable secure cookies behind HTTPS.
- Review [SECURITY.md](SECURITY.md) before exposing an instance publicly.

## Documentation

| Guide | What it covers |
|---|---|
| [Documentation index](docs/README.md) | Entry point to project guides |
| [Architecture](docs/ARCHITECTURE.md) | Components, request flow and trust boundaries |
| [Deployment](docs/DEPLOYMENT.md) | Vercel frontend and self-hosted stack configuration |
| [Demo walkthrough](DEMO.md) | Dashboard tour and local demo scenarios |
| [Screenshots](SCREENSHOTS.md) | Product UI gallery and screen inventory |
| [Testing](docs/testing/README.md) | Test setup, accounts, routes and findings |
| [Benchmarks](docs/benchmarks/README.md) | Evaluation methodology and measured results |
| [Google Calendar](docs/google-calendar-setup.md) | Optional calendar provider setup |
| [Security policy](SECURITY.md) | Security assumptions and reporting |

## Current limitations

- Live PSTN calling requires a configured SIP provider/trunk and LiveKit project.
- Real-time voice requires valid credentials for the selected speech and LLM providers.
- The benchmark reports measure the text-agent path; they are not end-to-end PSTN voice latency measurements.
- Some integrations support local/mock modes for development and evaluation. A successful local test does not imply a third-party production account is connected.

## Roadmap

- Two-way Google Calendar synchronization and improved conflict handling.
- Interactive WhatsApp confirmations and cancellations.
- Outbound follow-up and triage campaigns.
- More deployment automation and operational observability.

## Contributing

Issues, bug reports, and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a change.

## License

Callwise is released under the [MIT License](LICENSE).
