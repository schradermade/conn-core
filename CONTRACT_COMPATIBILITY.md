# Contract Compatibility

`conn-core` currently targets `conn-contracts` `v1`.

## Runtime
- `POST /sync` payload shape: `sync_request.v1`
- queue message payload shape: `sync_request.v1`

## Orchestrator
- trigger builder output shape: `sync_request.v1`

## Change Management
1. Additive fields in `v1` may be adopted as optional.
2. Breaking contract changes require a new major schema line.
3. Core should support old and new lines in parallel only during migration windows.
