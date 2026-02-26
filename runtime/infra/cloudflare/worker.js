import { z } from 'zod';
import { createSyncRun, completeSyncRun, logSyncError } from './state.js';

/**
 * Cloudflare Worker runtime entrypoint for connector sync execution.
 */

const routes = new Map([
  ['GET /healthz', healthz],
  ['POST /sync', withAuth(enqueueSync)],
]);

// Contract-aligned shape for sync trigger messages (sync_request.v1).
const SyncRequestSchema = z.object({
  source: z.string().min(1),
  type: z.enum(['full_sync', 'incremental_sync']),
  tenant_id: z.string().min(1),
  requested_at: z.string().datetime().optional(),
});

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const key = `${request.method.toUpperCase()} ${url.pathname}`;
    const handler = routes.get(key);

    if (!handler) return json({ ok: false, error: 'not_found' }, 404);

    try {
      return await handler({ request, env, ctx, url });
    } catch (err) {
      console.error('unhandled_error', err);
      return json({ ok: false, error: 'internal_error' }, 500);
    }
  },

  async queue(batch, env, ctx) {
    for (const msg of batch.messages) {
      const parsed = SyncRequestSchema.safeParse(msg.body);
      if (!parsed.success) {
        console.error('invalid_queue_message', parsed.error.flatten(), {
          message: msg.body,
        });
        msg.ack();
        continue;
      }

      const body = parsed.data;
      const runId = crypto.randomUUID();
      const now = new Date().toISOString();
      const runType = body.type === 'full_sync' ? 'full' : 'incremental';

      try {
        await createSyncRun(env, {
          runId,
          tenantId: body.tenant_id,
          source: body.source,
          runType,
          startedAt: now,
        });

        // Placeholder for adapter execution dispatch.
        console.log('queue_message', JSON.stringify(body));

        await completeSyncRun(env, {
          runId,
          status: 'completed',
          emittedCount: 0,
          deletedCount: 0,
          failedCount: 0,
          endedAt: new Date().toISOString(),
        });

        msg.ack();
      } catch (err) {
        try {
          await logSyncError(env, {
            runId,
            tenantId: body.tenant_id,
            source: body.source,
            objectId: null,
            stage: 'queue_consumer',
            errorCode: 'UNHANDLED',
            errorMessage: err instanceof Error ? err.message : String(err),
            payloadRef: null,
            createdAt: new Date().toISOString(),
          });
        } catch (logErr) {
          console.error('log_sync_error_failed', logErr);
        }

        try {
          await completeSyncRun(env, {
            runId,
            status: 'failed',
            emittedCount: 0,
            deletedCount: 0,
            failedCount: 1,
            endedAt: new Date().toISOString(),
          });
        } catch (completeErr) {
          console.error('complete_sync_run_failed', completeErr);
        }

        console.error('queue_processing_error', err);
        msg.retry();
      }
    }
  },
};

async function healthz({ env }) {
  return json(
    {
      ok: true,
      service: 'connector-runtime',
      env: env.ENV ?? 'unknown',
      ts: new Date().toISOString(),
    },
    200,
  );
}

async function enqueueSync({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch (error) {
    return json({ ok: false, error: 'invalid_json', details: toErrorLog(error) }, 400);
  }

  const parsed = SyncRequestSchema.safeParse(body);
  if (!parsed.success) {
    return json(
      {
        ok: false,
        error: 'invalid_request',
        details: parsed.error.flatten(),
      },
      400,
    );
  }

  const payload = {
    ...parsed.data,
    requested_at: parsed.data.requested_at ?? new Date().toISOString(),
  };

  await env.SYNC_QUEUE.send(payload);

  return json(
    {
      ok: true,
      enqueued: payload.type,
      source: payload.source,
      tenant_id: payload.tenant_id,
    },
    202,
  );
}

function withAuth(handler) {
  return async (args) => {
    if (!isAuthorized(args.request, args.env)) {
      return json({ ok: false, error: 'unauthorized' }, 401);
    }
    return handler(args);
  };
}

function isAuthorized(request, env) {
  const auth = request.headers.get('authorization') ?? '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  return Boolean(env.ADMIN_TOKEN) && token === env.ADMIN_TOKEN;
}

function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}

function toErrorLog(err) {
  if (err instanceof Error) {
    return { name: err.name, message: err.message, stack: err.stack };
  }
  return { message: String(err) };
}
