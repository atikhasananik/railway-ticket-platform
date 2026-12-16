import app from "../src/app.ts";
import { ensureMongoConnected } from "../src/config/db.ts";
import { sendProblem } from "../src/lib/problem.ts";
import { ensureBookingIndexes } from "../src/modules/booking/hold.service.ts";
import { ensureCoachIndexes } from "../src/modules/coach/coach.service.ts";
import { ensurePaymentIndexes } from "../src/modules/payments/payments.service.ts";
import { ensureRefundIndexes } from "../src/modules/refunds/refunds.model.ts";

/**
 * Vercel serverless entry point. Unlike `src/server.ts` (the local
 * long-running entry, which connects, creates indexes, listens, and starts
 * the hold sweeper), a serverless function must not call `app.listen`, start
 * timers, or exit the process. `@vercel/node` invokes the default-exported
 * handler per request; the handler first awaits a single cached
 * initialization — connect, then create the required indexes — so traffic
 * is gated on initialization, not just connection. This mirrors `server.ts`
 * treating index failure as fatal locally, but fails closed with a 503
 * problem response serverless instead of exiting. After the first
 * successful cold start the cached promise is resolved, so the await is a
 * no-op; on failure it is cleared and the next request retries. The
 * middleware in `src/app.ts` additionally awaits `ensureMongoConnected()`
 * on every request, as a second line of defence.
 */
interface ApiInitCache {
  initPromise: Promise<void> | null;
}

type ApiGlobal = typeof globalThis & {
  __railwayApiInit?: ApiInitCache;
};

const cached: ApiInitCache = ((globalThis as ApiGlobal).__railwayApiInit ??= {
  initPromise: null,
});

function initialize(): Promise<void> {
  if (cached.initPromise) {
    return cached.initPromise;
  }

  const promise = (async (): Promise<void> => {
    try {
      await ensureMongoConnected();
      await Promise.all([
        ensureCoachIndexes(),
        ensureBookingIndexes(),
        ensurePaymentIndexes(),
        ensureRefundIndexes(),
      ]);
    } catch (error) {
      cached.initPromise = null;
      // Short line only: connection failures already logged the raw error in
      // `ensureMongoConnected` (db.ts), so don't log the error object again.
      console.error("[api] initialization failed");
      throw error;
    }
  })();

  cached.initPromise = promise;
  return promise;
}

type AppRequest = Parameters<typeof app>[0];
type AppResponse = Parameters<typeof app>[1];

export default async (
  request: AppRequest,
  response: AppResponse,
): Promise<void> => {
  try {
    await initialize();
  } catch {
    sendProblem(response, 503, "database_unavailable", "Database unavailable", {
      detail: "The database is currently unavailable. Please try again shortly.",
    });
    return;
  }

  app(request, response);
};
