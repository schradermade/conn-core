PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS connector_checkpoint (
  tenant_id TEXT NOT NULL,
  source TEXT NOT NULL,
  start_page_token TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (tenant_id, source)
);

CREATE TABLE IF NOT EXISTS sync_runs (
  run_id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL,
  source TEXT NOT NULL,
  run_type TEXT NOT NULL CHECK (run_type IN ('full', 'incremental')),
  status TEXT NOT NULL CHECK (status IN ('started', 'completed', 'failed')),
  emitted_count INTEGER NOT NULL DEFAULT 0,
  deleted_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  started_at TEXT NOT NULL,
  ended_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_sync_runs_tenant_source_started
  ON sync_runs (tenant_id, source, started_at DESC);

CREATE TABLE IF NOT EXISTS sync_errors (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  source TEXT NOT NULL,
  object_id TEXT,
  stage TEXT NOT NULL,
  error_code TEXT,
  error_message TEXT NOT NULL,
  payload_ref TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (run_id) REFERENCES sync_runs(run_id)
);

CREATE INDEX IF NOT EXISTS idx_sync_errors_run_id
  ON sync_errors (run_id);
