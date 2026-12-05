<<<<<<< HEAD
# system-loga-anand-2
=======
# PROJECT SENTINEL
## AI-Powered Autonomous Operations & Self-Healing Prototype

A hackathon-ready, locally runnable prototype aligned to the TRIVORA 2026 Project Sentinel brief.

### What it demonstrates
- Service health and operational metrics dashboard
- Threshold-based anomaly detection for CPU, memory, latency and error rate
- Evidence-based incident diagnosis and recommended remediation
- Optional Generative AI diagnosis through an OpenAI-compatible API
- Human approval before a simulated recovery action
- Post-recovery health verification
- Neon PostgreSQL incident history and audit trail when `DATABASE_URL` is configured; SQLite for local fallback
- Prometheus text metrics at `/metrics`
- Docker-based deployment

> **Safety boundary:** This release operates only on an in-memory demo service. The “restart” is simulated by resetting demo metrics. It does not connect to, restart, scale, or modify real cloud infrastructure. Do not connect remediation endpoints to production systems without authentication, authorization, least-privilege credentials, approvals, rate limits, audit retention, and rollback testing.

## Quick start (Python)
Requires Python 3.10+.

```bash
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn sentinel.main:app --reload
```

Open http://127.0.0.1:8000

## Quick start (Docker)
```bash
docker compose up --build
```
Open http://localhost:8000

## Demonstration walkthrough
1. Open the dashboard; confirm service status is HEALTHY.
2. Click **Simulate failure** to inject high CPU, memory, latency and error rate.
3. Click **Scan & diagnose**. Sentinel creates an incident with evidence and an RCA hypothesis.
4. Review the AI diagnosis and recommendation.
5. Click **Approve recovery**. The isolated simulator performs a safe simulated restart.
6. Click **Verify recovery**. Sentinel checks the metrics and resolves the incident if thresholds pass.
7. Review the audit trail and incident history.

## Database configuration
The app uses SQLite by default. To connect the linked Neon production branch locally, run `neon link` for the project, then pull the branch variables with `neon env pull -s postgres`. The app reads `DATABASE_URL` from `.env`; keep this file private and out of source control. On Vercel, add `DATABASE_URL` as a Production environment variable before deploying.

## Optional Generative AI
Copy `.env.example` to `.env`, add an API key, then configure the environment variables before starting the app.

For Vercel AI Gateway, set `AI_GATEWAY_API_KEY`, optionally set `AI_GATEWAY_BASE_URL=https://ai-gateway.vercel.sh/v1`, and choose a gateway model in `OPENAI_MODEL`. The standard OpenAI-compatible `OPENAI_API_KEY` variable remains supported.

The AI adapter uses a low-temperature JSON response and instructs the model to use only supplied metrics, avoid certainty, and propose non-destructive actions. If the key is absent or the API fails, the application falls back to deterministic, evidence-based diagnosis. Never put API keys in frontend code or source control.

## API overview
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Application health |
| GET | `/api/overview` | Service and incident summary |
| GET | `/api/metrics` | Current demo metrics |
| GET | `/api/incidents` | Incident history |
| GET | `/api/audit` | Audit events |
| POST | `/api/simulate/failure` | Inject demo failure |
| POST | `/api/simulate/normal` | Reset demo metrics |
| POST | `/api/scan` | Detect anomaly and create incident |
| POST | `/api/incidents/{id}/approve` | Approve and execute simulated recovery |
| POST | `/api/incidents/{id}/verify` | Verify recovery |
| GET | `/metrics` | Prometheus exposition format |

Interactive API documentation: `/docs`.

## Architecture
Browser dashboard → FastAPI REST API → metrics/anomaly analysis → optional LLM RCA adapter → Neon PostgreSQL (or local SQLite) incident and audit store. An approval-gated recovery handler changes only the demo service state; verification then checks configured thresholds.

## Detection thresholds (prototype defaults)
- CPU >= 85%
- Memory >= 85%
- Response latency >= 1000 ms
- Error rate >= 5%

These are demonstration thresholds, not universal production SLOs. Tune them to workload baselines and service-level objectives.

## Cloud deployment outline
The Docker image can be deployed to AWS App Runner, ECS/Fargate, Azure Container Apps, or Google Cloud Run. For a first cloud demo:
1. Push this repository to a private Git repository.
2. Build and push the Docker image to a container registry (for AWS, ECR).
3. Create a managed container service and expose port 8000 over HTTPS.
4. Configure `DATABASE_URL` with a managed PostgreSQL connection for deployed environments; serverless local files are not durable.
5. Set secrets through the cloud secret manager; never bake them into the image.
6. Restrict `/docs` and operational endpoints in a real deployment; add authentication and role-based access.
7. Configure monitoring, backups, log retention, health checks and budget alerts.

The hackathon brief requires at least one functional component to be deployed to cloud infrastructure. This source package is deployment-ready as a container, but **cloud deployment is not performed by this generated package**; the team must deploy it to an account they control.

## Limitations and next steps
- Current metrics are simulated, not collected from real hosts or Kubernetes.
- Anomaly detection is threshold-based; add baseline learning or statistical models for advanced detection.
- RCA is an evidence-based hypothesis; add log ingestion, trace correlation and service dependency maps.
- The recovery adapter is intentionally simulated; add provider-specific integrations only in an authorized test account.
- The database uses SQLite when `DATABASE_URL` is absent; use Neon PostgreSQL for persistent deployed data.
- Add user authentication, RBAC, CSRF protection, secrets management, structured logging and automated tests before production use.
- Add incident deduplication windows, alert grouping, SLO burn-rate alerts, notification integrations and recovery rollback.

## Hackathon deliverables checklist
- [x] Working local prototype
- [x] Dashboard and REST API
- [x] Anomaly detection and RCA workflow
- [x] Approval-gated simulated self-healing
- [x] Recovery verification and audit history
- [x] Docker packaging and cloud deployment instructions
- [ ] Actual cloud deployment by team
- [ ] Live demonstration recording
- [ ] Team source repository publication
>>>>>>> da7f8bd (first commit)
