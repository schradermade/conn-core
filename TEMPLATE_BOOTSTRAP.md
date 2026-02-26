# Template Bootstrap Checklist

Use this checklist when starting a new connector project from `conn-core`.

## 1) Runtime Setup
- Copy and configure `runtime/wrangler.toml` for target environment.
- Provision queue, D1, and R2 resources in `conn-infra`.
- Set `ADMIN_TOKEN` and environment bindings.

## 2) Contract Wiring
- Pull `conn-contracts` schemas for the chosen major version.
- Validate runtime API and queue boundaries against contract schemas.
- Validate orchestrator trigger payload against `sync_request` contract.

## 3) Adapter Integration
- Implement source adapter in `conn-adapters`.
- Keep source-specific auth and fetch logic out of `conn-core`.
- Emit normalized payloads and tombstones using contract-aligned fields.

## 4) Orchestrator Policy
- Define incremental cadence by source tier.
- Define full-sync refresh policy.
- Define retry/backoff and staleness rules.

## 5) Verification
- `make runtime-dev-local`
- `make orchestrator-test`
- `make runtime-smoke`
- Confirm D1 run lifecycle records are written.

## 6) Production Readiness
- Observability dashboards in place (freshness, failures, queue depth).
- Runbook documented for auth errors, rate limits, and stale checkpoints.
- Canary rollout through `conn-infra` overlays.
