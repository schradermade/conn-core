from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from typing import Literal

SyncType = Literal["full_sync", "incremental_sync"]


@dataclass(frozen=True)
class SyncDecision:
    should_run: bool
    run_type: SyncType
    reason: str


def decide_sync_type(*, last_full_sync_at: datetime | None, now: datetime | None = None) -> SyncDecision:
    """Simple baseline policy:
    - run full sync if none has ever run, or last full sync is older than 7 days
    - otherwise run incremental sync
    """
    now = now or datetime.now(timezone.utc)

    if last_full_sync_at is None:
        return SyncDecision(True, "full_sync", "no_full_sync_record")

    if now - last_full_sync_at > timedelta(days=7):
        return SyncDecision(True, "full_sync", "full_sync_stale")

    return SyncDecision(True, "incremental_sync", "routine_incremental")
