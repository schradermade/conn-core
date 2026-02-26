# conn-core

Reusable connector core template.

This repository is intentionally source-agnostic and should be reused across field projects.

## Components
- `runtime/`: control-plane API, queue consumer, and state tracking
- `orchestrator/`: sync planning policy and trigger construction

## Boundaries
- Keep source-specific API/auth/fetch logic in `conn-adapters`
- Keep shared schema contracts/versioning in `conn-contracts`
- Keep infra modules and overlays in `conn-infra`

## Contract Line
- Current contract baseline: `v1` from `conn-contracts`
- Runtime and orchestrator must validate payloads at boundaries against `v1`

## Use This Template For New Connectors
1. Copy this repo (or use as the org-standard baseline).
2. Configure runtime bindings in `runtime/wrangler.toml`.
3. Implement source adapter in `conn-adapters`.
4. Wire orchestrator trigger cadence/policy for the source/tenant tier.
5. Validate all ingress/egress payloads against `conn-contracts` schemas.

See `TEMPLATE_BOOTSTRAP.md` for the step-by-step checklist.
