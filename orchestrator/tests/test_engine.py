from datetime import datetime, timezone

from src.engine import plan_and_publish_sync
from src.publisher import SyncPublisher


class FakePublisher(SyncPublisher):
    def __init__(self) -> None:
        self.published: list[dict] = []

    def publish_sync_request(self, payload: dict) -> None:
        self.published.append(payload)


def test_plan_and_publish_sync() -> None:
    publisher = FakePublisher()

    payload = plan_and_publish_sync(
        source="gdrive",
        tenant_id="default",
        publisher=publisher,
        last_full_sync_at=datetime.now(timezone.utc),
    )

    assert payload["source"] == "gdrive"
    assert len(publisher.published) == 1
