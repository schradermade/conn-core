export async function createSyncRun(
  env,
  { runId, tenantId, runType, startedAt, source },
) {
  const stmt = env.STATE_DB.prepare(
    `INSERT INTO sync_runs (
      run_id, tenant_id, source, run_type, status,
      emitted_count, deleted_count, failed_count, started_at
    ) VALUES (?, ?, ?, ?, 'started', 0, 0, 0, ?)`,
  );
  await stmt.bind(runId, tenantId, source, runType, startedAt).run();
}

export async function completeSyncRun(
  env,
  { runId, status, emittedCount, deletedCount, failedCount, endedAt },
) {
  const stmt = env.STATE_DB.prepare(
    `UPDATE sync_runs
     SET status = ?, emitted_count = ?, deleted_count = ?, failed_count = ?, ended_at = ?
     WHERE run_id = ?`,
  );
  await stmt
    .bind(status, emittedCount, deletedCount, failedCount, endedAt, runId)
    .run();
}

export async function logSyncError(
  env,
  {
    runId,
    tenantId,
    objectId,
    stage,
    source,
    errorCode,
    errorMessage,
    payloadRef,
    createdAt,
  },
) {
  const stmt = env.STATE_DB.prepare(
    `INSERT INTO sync_errors (
      run_id, tenant_id, source, object_id, stage, error_code, error_message, payload_ref, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  await stmt
    .bind(
      runId,
      tenantId,
      source,
      objectId ?? null,
      stage,
      errorCode ?? null,
      errorMessage,
      payloadRef ?? null,
      createdAt,
    )
    .run();
}

export async function getCheckpoint(env, { tenantId, source }) {
  const stmt = env.STATE_DB.prepare(
    `SELECT start_page_token, updated_at
     FROM connector_checkpoint
     WHERE tenant_id = ? AND source = ?`,
  );
  const row = await stmt.bind(tenantId, source).first();
  return row
    ? { startPageToken: row.start_page_token, updatedAt: row.updated_at }
    : null;
}

export async function upsertCheckpoint(
  env,
  { tenantId, startPageToken, updatedAt, source },
) {
  const stmt = env.STATE_DB.prepare(
    `INSERT INTO connector_checkpoint (tenant_id, source, start_page_token, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(tenant_id, source)
     DO UPDATE SET start_page_token = excluded.start_page_token, updated_at = excluded.updated_at`,
  );
  await stmt.bind(tenantId, source, startPageToken, updatedAt).run();
}
