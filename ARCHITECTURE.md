# Project Sentinel – Architecture & Design Notes

## 1. Problem
Traditional monitoring identifies symptoms but leaves investigation, remediation and recovery verification to human operators. Sentinel demonstrates an observe → detect → diagnose → approve → recover → verify loop.

## 2. Component responsibilities
- **Dashboard:** displays service state, metrics, incidents, RCA and audit events.
- **FastAPI service:** REST interface and orchestration.
- **Metrics simulator:** provides deterministic healthy and failure states for repeatable demonstrations.
- **Anomaly detector:** compares metrics against configurable thresholds.
- **RCA adapter:** creates a cautious evidence-based explanation; optionally calls a generative model.
- **Approval gate:** requires an explicit operator action before remediation.
- **Recovery simulator:** performs a non-destructive in-memory state reset.
- **Verifier:** checks post-action metrics against thresholds.
- **SQLite:** stores incident lifecycle and audit history.
- **Prometheus endpoint:** exposes four metrics in text exposition format.

## 3. Incident lifecycle
`detected → awaiting_approval → approved → recovering → resolved`

A failed verification returns the incident to `awaiting_approval` so an operator can investigate. This prototype does not automatically retry destructive actions.

## 4. Trust and safety controls
1. Recovery is approval-gated.
2. The recovery action is confined to an in-memory simulator.
3. The AI prompt is constrained to provided evidence and non-destructive recommendations.
4. LLM failure falls back to a deterministic analysis.
5. Every significant workflow transition is written to an audit table.
6. Production deployment requires identity, authorization, secret management, network restrictions, rollback and operational review.

## 5. Evaluation plan
| Test | Input | Expected outcome |
|---|---|---|
| Healthy scan | CPU 18%, memory 34%, latency 120 ms, errors 0.2% | No incident |
| Failure scan | CPU 97%, memory 91%, latency 2840 ms, errors 18% | Critical incident |
| Approval | Operator approves active incident | Simulated recovery executed |
| Verification | Healthy post-recovery metrics | Incident resolved |
| Audit | Complete lifecycle | Detection, approval, execution and verification entries |

## 6. Success measures
- Detection precision/recall on a labelled test set
- Mean time to detect (MTTD)
- Mean time to recover (MTTR)
- Recovery verification success rate
- False-positive rate
- Percentage of actions requiring human approval
- Cost per monitored service

## 7. Mapping to the TRIVORA 2026 brief
| Brief requirement | Sentinel implementation |
|---|---|
| Infrastructure monitoring | Dashboard metrics and health API (simulated) |
| Intelligent anomaly detection | CPU, memory, latency and error thresholds |
| Root cause analysis | Evidence list and cautious diagnosis |
| Autonomous incident response | Approval-gated simulated recovery |
| Recovery verification | Post-recovery threshold check |
| User experience | Web dashboard, incident queue and audit |
| Generative AI | Optional LLM adapter with deterministic fallback |
| Cloud computing | Docker image and cloud deployment instructions |
| Reproducible demo | Failure injection and repeatable recovery workflow |

## 8. Scope statement
This is a functional prototype, not a production AIOps platform. The source brief asks for a cloud-deployed component; a deployment must still be completed and demonstrated by the team.
