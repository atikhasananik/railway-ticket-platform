import {
  connectToMongoDB,
  disconnectFromMongoDB,
} from "../config/db.ts";
import {
  ensureCoachIndexes,
  seedCompositionForTrain,
} from "../modules/coach/coach.service.ts";
import { trains } from "../modules/train/train.model.ts";

/**
 * One-off provisioning for trains created before coach composition existed.
 * A train that already has coaches is left untouched, so running this again is
 * safe and never overwrites Admin edits.
 */
async function main(): Promise<void> {
  const client = await connectToMongoDB();
  if (!client) {
    throw new Error("Could not connect to MongoDB");
  }

  await ensureCoachIndexes();

  const documents = await trains().find().sort({ number: 1 }).toArray();
  let provisioned = 0;
  let skipped = 0;

  for (const train of documents) {
    const created = await seedCompositionForTrain(train);
    if (created === 0) {
      skipped += 1;
      continue;
    }

    provisioned += 1;
    console.log(
      `[seed] ${train.number} ${train.name}: ${created} coach(es), capacity ${train.capacity ?? 0}`,
    );
  }

  console.log(
    `[seed] done: ${provisioned} train(s) provisioned, ${skipped} skipped`,
  );

  await disconnectFromMongoDB();
}

main().catch(async (error) => {
  console.error("[seed] failed", error);
  await disconnectFromMongoDB().catch(() => undefined);
  process.exitCode = 1;
});
