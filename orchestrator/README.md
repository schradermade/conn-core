# Orchestrator

Responsible for deciding when to run sync jobs and publishing sync trigger messages.

## Scope
- schedule policy
- freshness/retry policy
- dedup and lock coordination (future)
- publish `sync_request.v1` payloads to runtime queue/API
