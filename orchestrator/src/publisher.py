from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any


class SyncPublisher(ABC):
    """Abstract publisher used by orchestrator to emit sync trigger messages."""

    @abstractmethod
    def publish_sync_request(self, payload: dict[str, Any]) -> None:
        """Publish a validated sync request payload to runtime transport."""
