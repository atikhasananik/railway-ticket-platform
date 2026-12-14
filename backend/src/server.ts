import app from "./app.ts";
import { connectToMongoDB } from "./config/db.ts";
import { envWarnings } from "./config/env.ts";
import {
  ensureBookingIndexes,
  startHoldSweeper,
  sweepExpiredHolds,
} from "./modules/booking/hold.service.ts";
import { ensureCoachIndexes } from "./modules/coach/coach.service.ts";
import { ensurePaymentIndexes } from "./modules/payments/payments.service.ts";
import { ensureRefundIndexes } from "./modules/refunds/refunds.model.ts";

const PORT = 5000;

/**
 * The database and its indexes come before the listener: the unique indexes
 * are the concurrency guarantee for seat occupancy and payment attempts, so
 * serving traffic without them would risk double-booked seats and duplicate
 * captures. Both failures are fatal.
 */
async function start(): Promise<void> {
  for (const warning of envWarnings) console.warn(`[config] ${warning}`);

  try {
    await connectToMongoDB();
  } catch (error) {
    console.error("[startup] could not connect to MongoDB; refusing to start", error);
    process.exit(1);
  }

  try {
    await Promise.all([
      ensureCoachIndexes(),
      ensureBookingIndexes(),
      ensurePaymentIndexes(),
      ensureRefundIndexes(),
    ]);
  } catch (error) {
    console.error("[startup] could not create the required indexes; refusing to start", error);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`[startup] API listening on http://localhost:${PORT}`);
  });

  // Sweep on a timer so holds are released even when no passenger is active,
  // then clear anything that expired while the process was down.
  startHoldSweeper();

  try {
    await sweepExpiredHolds();
  } catch (error) {
    // The timer retries, so a single failure here is not fatal.
    console.error("[startup] could not sweep expired holds", error);
  }
}

void start();
