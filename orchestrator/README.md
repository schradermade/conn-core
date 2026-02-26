# Orchestrator

Source-agnostic sync orchestration module.

## Responsibilities
- Decide when to run full vs incremental sync
- Build trigger payloads that match `sync_request.v1`
- Publish trigger payloads through an abstract publisher interface

## Contract Dependency
- Emits `sync_request.v1` payloads defined in `conn-contracts`
