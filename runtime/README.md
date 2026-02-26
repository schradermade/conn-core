# Runtime

Reusable execution runtime for connector sync jobs.

## Responsibilities
- Receive sync trigger requests (`POST /sync`)
- Validate request shape
- Publish trigger messages to queue
- Consume queue messages
- Persist sync run and error state in D1

## Contract Dependency
Runtime request and queue payloads should conform to:
- `sync_request.v1` from `conn-contracts`

## Local Development
1. `npm ci`
2. `npx wrangler d1 migrations apply connector_runtime_state_dev --local`
3. `npx wrangler dev --local`
4. `curl -i http://127.0.0.1:8787/healthz`

## Required Bindings
- `SYNC_QUEUE`
- `STATE_DB`
- `RAW_PAYLOADS`
- `ADMIN_TOKEN`
