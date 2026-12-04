import { ObjectId, type Document, type Filter } from "mongodb";

import { db } from "../../config/db.ts";
import { writeAuditEntry } from "../../lib/audit.ts";
import {
  users,
  userRoles,
  userStatuses,
  type AssignableUserStatus,
  type UserRole,
  type UserStatus,
} from "./users.model.ts";

const usersCollection = users;
const sessionsCollection = () => db.collection("sessions");

const cursorPattern = /^[A-Za-z0-9_-]+$/;
const objectIdPattern = /^[a-f0-9]{24}$/i;

/** Position of the last row on a page, encoded as an opaque cursor. */
export type UserCursor = {
  createdAt: Date;
  id: ObjectId;
};

export type ListUsersInput = {
  q?: string;
  role?: UserRole;
  status?: UserStatus;
  limit: number;
  cursor?: UserCursor;
};

/** Public user projection: never contains a password hash or raw ObjectId. */
export type ListedUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  createdAt: string | null;
  lastLoginAt: string | null;
};

/** The signed-in Admin performing a role or status change. */
export type UserMutationActor = {
  id: string;
  role: string;
};

export type UpdatedUser = {
  id: string;
  role: UserRole;
  status: UserStatus;
};

export type UserMutationResult =
  | { ok: true; user: UpdatedUser }
  | { ok: false; code: "not_found" | "last_admin" };

type UserAccess = {
  id: ObjectId;
  role: UserRole;
  status: UserStatus;
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function isRole(value: unknown): value is UserRole {
  return typeof value === "string" && userRoles.includes(value as UserRole);
}

function isStatus(value: unknown): value is UserStatus {
  return (
    typeof value === "string" && userStatuses.includes(value as UserStatus)
  );
}

function toIsoString(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString();
  }
  return null;
}

function toObjectId(value: string): ObjectId | null {
  return objectIdPattern.test(value) ? new ObjectId(value) : null;
}

function toAuditActor(actor: UserMutationActor) {
  return {
    type: "user" as const,
    id: objectIdPattern.test(actor.id) ? new ObjectId(actor.id) : actor.id,
    role: actor.role,
  };
}

function toUpdatedUser(
  id: ObjectId,
  role: UserRole,
  status: UserStatus,
): UpdatedUser {
  return { id: id.toHexString(), role, status };
}

function toListedUser(document: Document): ListedUser {
  const id =
    document._id instanceof ObjectId
      ? document._id.toHexString()
      : String(document._id ?? "");

  return {
    id,
    name: typeof document.name === "string" ? document.name : "",
    email: typeof document.email === "string" ? document.email : "",
    phone: typeof document.phone === "string" ? document.phone : null,
    role: isRole(document.role) ? document.role : "Passenger",
    status: isStatus(document.status)
      ? document.status
      : "pendingVerification",
    emailVerified: document.emailVerified === true,
    createdAt: toIsoString(document.createdAt),
    lastLoginAt: toIsoString(document.lastLoginAt),
  };
}

async function findUserAccess(userId: string): Promise<UserAccess | null> {
  const objectId = toObjectId(userId);
  if (!objectId) return null;

  const document = await usersCollection().findOne(
    { _id: objectId },
    { projection: { role: 1, status: 1 } },
  );
  if (!document) return null;

  return {
    id: objectId,
    role: isRole(document.role) ? document.role : "Passenger",
    status: isStatus(document.status)
      ? document.status
      : "pendingVerification",
  };
}

/**
 * The last usable Admin must never be demoted or deactivated, otherwise no
 * account can grant roles or manage users (screen P-39 guardrail). A locked
 * or disabled Admin cannot sign in, so they do not count as cover.
 */
async function hasAnotherUsableAdmin(excludeId: ObjectId): Promise<boolean> {
  const count = await usersCollection().countDocuments({
    _id: { $ne: excludeId },
    role: "Admin",
    status: { $nin: ["locked", "disabled"] },
  });
  return count > 0;
}

export function encodeUserCursor(createdAt: Date, id: ObjectId): string {
  return Buffer.from(
    JSON.stringify({ createdAt: createdAt.toISOString(), id: id.toHexString() }),
    "utf8",
  ).toString("base64url");
}

/**
 * Decodes a cursor produced by `encodeUserCursor`. Returns null for anything
 * malformed so the controller can answer a field-level `validation_failed`
 * instead of throwing a 500.
 */
export function decodeUserCursor(raw: string): UserCursor | null {
  if (!cursorPattern.test(raw)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(raw, "base64url").toString("utf8"),
    ) as unknown;

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("createdAt" in parsed) ||
      !("id" in parsed)
    ) {
      return null;
    }

    const { createdAt, id } = parsed as { createdAt: unknown; id: unknown };
    if (typeof createdAt !== "string" || typeof id !== "string") return null;
    if (!ObjectId.isValid(id)) return null;

    const date = new Date(createdAt);
    if (Number.isNaN(date.getTime())) return null;

    return { createdAt: date, id: new ObjectId(id) };
  } catch {
    return null;
  }
}

/**
 * Lists users newest first. Cursor pagination is keyed on `(createdAt, _id)`
 * so rows sharing a timestamp cannot be skipped or repeated between pages.
 */
export async function listUsers(
  input: ListUsersInput,
): Promise<{ users: ListedUser[]; nextCursor: string | null }> {
  const conditions: Filter<Document>[] = [];

  if (input.role) conditions.push({ role: input.role });
  if (input.status) conditions.push({ status: input.status });

  if (input.q) {
    const pattern = new RegExp(escapeRegExp(input.q), "i");
    conditions.push({ $or: [{ name: pattern }, { email: pattern }] });
  }

  if (input.cursor) {
    conditions.push({
      $or: [
        { createdAt: { $lt: input.cursor.createdAt } },
        { createdAt: input.cursor.createdAt, _id: { $lt: input.cursor.id } },
      ],
    });
  }

  const filter: Filter<Document> =
    conditions.length > 0 ? { $and: conditions } : {};

  const documents = await usersCollection()
    .find(filter, {
      projection: {
        name: 1,
        email: 1,
        phone: 1,
        role: 1,
        status: 1,
        emailVerified: 1,
        createdAt: 1,
        lastLoginAt: 1,
      },
    })
    .sort({ createdAt: -1, _id: -1 })
    .limit(input.limit + 1)
    .toArray();

  const hasMore = documents.length > input.limit;
  const page = hasMore ? documents.slice(0, input.limit) : documents;
  const last = page.at(-1);

  const nextCursor =
    hasMore && last?._id instanceof ObjectId && last.createdAt instanceof Date
      ? encodeUserCursor(last.createdAt, last._id)
      : null;

  return { users: page.map(toListedUser), nextCursor };
}

/**
 * Updates a user's role and revokes their sessions so the new role takes
 * effect immediately (FR-76). The change is audited with the acting Admin,
 * the previous role, the new role, and the supplied reason.
 */
export async function updateUserRole(
  userId: string,
  role: UserRole,
  actor: UserMutationActor,
  reason: string,
): Promise<UserMutationResult> {
  const current = await findUserAccess(userId);
  if (!current) return { ok: false, code: "not_found" };

  if (current.role === role) {
    return {
      ok: true,
      user: toUpdatedUser(current.id, current.role, current.status),
    };
  }

  if (
    current.role === "Admin" &&
    role !== "Admin" &&
    !(await hasAnotherUsableAdmin(current.id))
  ) {
    return { ok: false, code: "last_admin" };
  }

  await usersCollection().updateOne(
    { _id: current.id },
    { $set: { role, updatedAt: new Date() } },
  );

  await sessionsCollection().deleteMany({ userId: current.id });

  await writeAuditEntry({
    actor: toAuditActor(actor),
    action: "user.role_change",
    entityType: "user",
    entityId: current.id,
    before: { role: current.role },
    after: { role },
    reason,
  });

  return { ok: true, user: toUpdatedUser(current.id, role, current.status) };
}

/**
 * Updates a user's account status. Locked and disabled accounts are signed
 * out immediately; reactivation leaves existing sessions untouched.
 */
export async function updateUserStatus(
  userId: string,
  status: AssignableUserStatus,
  actor: UserMutationActor,
  reason: string,
): Promise<UserMutationResult> {
  const current = await findUserAccess(userId);
  if (!current) return { ok: false, code: "not_found" };

  if (current.status === status) {
    return {
      ok: true,
      user: toUpdatedUser(current.id, current.role, current.status),
    };
  }

  if (
    current.role === "Admin" &&
    status !== "active" &&
    !(await hasAnotherUsableAdmin(current.id))
  ) {
    return { ok: false, code: "last_admin" };
  }

  await usersCollection().updateOne(
    { _id: current.id },
    { $set: { status, updatedAt: new Date() } },
  );

  if (status !== "active") {
    await sessionsCollection().deleteMany({ userId: current.id });
  }

  await writeAuditEntry({
    actor: toAuditActor(actor),
    action: "user.status_change",
    entityType: "user",
    entityId: current.id,
    before: { status: current.status },
    after: { status },
    reason,
  });

  return { ok: true, user: toUpdatedUser(current.id, current.role, status) };
}

export default {
  decodeUserCursor,
  encodeUserCursor,
  listUsers,
  updateUserRole,
  updateUserStatus,
};
