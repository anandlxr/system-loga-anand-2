"""Manual/API smoke-test guide. Start server before running these requests."""
# This file documents the expected workflow; it is intentionally not an isolated unit test.
# 1. GET  /api/health
# 2. POST /api/simulate/normal
# 3. POST /api/scan                  -> detected false
# 4. POST /api/simulate/failure
# 5. POST /api/scan                  -> incident status awaiting_approval
# 6. POST /api/incidents/{id}/approve
# 7. POST /api/incidents/{id}/verify -> success true, status resolved
# 8. GET  /api/audit                 -> lifecycle events present
