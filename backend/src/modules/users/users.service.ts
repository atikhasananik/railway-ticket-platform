import { ObjectId } from "mongodb";

import { db } from "../../config/db.ts";
import type { UserRole } from "./users.model.ts";

const usersCollection = () => db.collection("users");
const sessionsCollection = () => db.collection("sessions");

/**
 * Updates a user's role and revokes their sessions so the new role takes
 * effect immediately (FR-76). Returns false when the user does not exist.
 */
export async function updateUserRole(
  userId: string,
  role: UserRole,
): Promise<boolean> {
  if (!ObjectId.isValid(userId)) return false;

  const objectId = new ObjectId(userId);
  const result = await usersCollection().updateOne(
    { _id: objectId },
    { $set: { role, updatedAt: new Date() } },
  );

  if (result.matchedCount === 0) return false;

  await sessionsCollection().deleteMany({ userId: objectId });
  return true;
}

export default {
  updateUserRole,
};
