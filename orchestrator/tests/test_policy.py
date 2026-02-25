from datetime import datetime, timedelta, timezone

from src.policy import decide_sync_type


def test_decide_full_when_none() -> None:
    decision = decide_sync_type(last_full_sync_at=None)
    assert decision.should_run is True
    assert decision.run_type == "full_sync"


def test_decide_incremental_when_recent_full() -> None:
    now = datetime.now(timezone.utc)
    decision = decide_sync_type(last_full_sync_at=now - timedelta(days=1), now=now)
    assert decision.should_run is True
    assert decision.run_type == "incremental_sync"
