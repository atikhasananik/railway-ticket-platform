import app from "./app.ts";
import { connectToMongoDB } from "./config/db.ts";
import { ensureBookingIndexes, startHoldSweeper, sweepExpiredHolds } from "./modules/booking/hold.service.ts";
import { ensureCoachIndexes } from "./modules/coach/coach.service.ts";
import { ensurePaymentIndexes } from "./modules/payments/payments.service.ts";
import { ensureRefundIndexes } from "./modules/refunds/refunds.model.ts";

app.listen(5000, () => {
  connectToMongoDB().then(async (client) => {
    if (!client) return;

    try {
      await Promise.all([
        ensureCoachIndexes(),
        ensureBookingIndexes(),
        ensurePaymentIndexes(),
        ensureRefundIndexes(),
      ]);
      // Clear anything that expired while the process was down, then sweep on
      // a timer so holds are released even when no passenger is active.
      await sweepExpiredHolds();
      startHoldSweeper();
    } catch (error) {
      console.error("[startup] could not initialise seat inventory", error);
    }
  });
});
