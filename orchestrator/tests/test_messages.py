from src.messages import build_sync_request


def test_build_sync_request_shape() -> None:
    payload = build_sync_request(
        source="gdrive",
        tenant_id="default",
        run_type="incremental_sync",
    )

    assert payload["source"] == "gdrive"
    assert payload["tenant_id"] == "default"
    assert payload["type"] == "incremental_sync"
    assert "requested_at" in payload
