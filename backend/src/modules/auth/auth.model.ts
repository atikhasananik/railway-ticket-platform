import { z } from "zod";

/** Body accepted by `POST /api/v1/auth/register` (docs/api/09 §2.1). */
export const registerSchema = z
  .strictObject({
    email: z.email().transform((value) => value.trim().toLowerCase()),
    password: z.string().min(8).max(128),
    fullName: z.string().trim().min(2).max(120).optional(),
    phone: z.string().trim().min(6).max(32).optional(),
    language: z.enum(["en", "bn"]).optional(),
  });
