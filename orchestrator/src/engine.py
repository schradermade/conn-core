from __future__ import annotations

from datetime import datetime, timezone

from .messages import build_sync_request
from .policy import decide_sync_type
from .publisher import SyncPublisher


def plan_and_publish_sync(
    *,
    source: str,
    tenant_id: str,
    publisher: SyncPublisher,
    last_full_sync_at: datetime | None,
    now: datetime | None = None,
) -> dict[str, str]:
    """Compute sync type decision and publish a sync request payload."""
    now = now or datetime.now(timezone.utc)
    decision = decide_sync_type(last_full_sync_at=last_full_sync_at, now=now)
    if not decision.should_run:
        return {}

    payload = build_sync_request(
        source=source,
        tenant_id=tenant_id,
        run_type=decision.run_type,
    )
    publisher.publish_sync_request(payload)
    return payload
