from __future__ import annotations

from datetime import datetime, timezone
from typing import Literal


def build_sync_request(*, source: str, tenant_id: str, run_type: Literal["full_sync", "incremental_sync"]) -> dict[str, str]:
    return {
        "source": source,
        "type": run_type,
        "tenant_id": tenant_id,
        "requested_at": datetime.now(timezone.utc).isoformat(),
    }
