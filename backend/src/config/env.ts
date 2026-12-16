import "dotenv/config";

import { z } from "zod";

/**
 * Configuration is validated once, at startup (10 §7: "Zod-validated at
 * startup; process refuses to start when required values are missing").
 *
 * A missing secret used to surface much later as a broken feature — a session
 * secret that is `undefined`, a rate limiter keyed on the proxy's address, a
 * payment call that throws per request — so the process exits here instead.
 */
const rawEnv = process.env;

/** Accepts an absolute http(s) URL; anything else is a configuration bug. */
const httpUrl = z
  .string()
  .trim()
  .refine(
    (value) => /^https?:\/\/[^\s]+$/i.test(value),
    "must be an absolute http:// or https:// URL",
  );

/**
 * Scoped wildcard for this frontend project's Vercel preview deployments.
 * Each preview gets a unique host (`<project>-<hash>-<team>.vercel.app`), so
 * the single exact `FRONTEND_ORIGIN` can never match them and Better Auth
 * would 403 sign-in/sign-out (origin check) on every preview. The pattern is
 * pinned to this project and team slug — never broaden it to `*.vercel.app`.
 */
const DEFAULT_FRONTEND_PREVIEW_ORIGIN_PATTERN =
  "https://railway-ticket-system-*-atik-hasan-anik.vercel.app";

/**
 * `trust proxy` tells Express which `X-Forwarded-For` hops to believe.
 *
 * A bare `true` is rejected on purpose: it would let any client pick its own
 * `req.ip`, which would walk around the per-IP rate limits and poison the
 * hashed IPs written to the audit log. Give the hop count instead (usually 1),
 * `loopback`, or the proxy addresses.
 */
const PROXY_ENTRY =
  /^(loopback|linklocal|uniquelocal|[0-9]{1,3}(\.[0-9]{1,3}){3}(\/[0-9]{1,2})?|[0-9a-f]{0,4}(:[0-9a-f]{0,4}){2,7}(\/[0-9]{1,3})?)$/i;

/** Converts the validated `TRUST_PROXY` string into an Express value. */
export function parseTrustProxy(value: string): boolean | number | string {
  const normalised = value.trim().toLowerCase();
  if (normalised === "" || normalised === "false" || normalised === "0") {
    return false;
  }
  if (/^[1-9][0-9]?$/.test(normalised)) return Number(normalised);
  return normalised.split(",").map((entry) => entry.trim()).join(",");
}

function isValidTrustProxy(value: string): boolean {
  const normalised = value.trim().toLowerCase();
  if (normalised === "" || normalised === "false") return true;
  if (/^[0-9]+$/.test(normalised)) {
    const hops = Number(normalised);
    return hops >= 1 && hops <= 10;
  }
  if (normalised === "true") return false;
  return normalised
    .split(",")
    .map((entry) => entry.trim())
    .every((entry) => PROXY_ENTRY.test(entry));
}

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    MONGODB_URI: z
      .string()
      .trim()
      .refine(
        (value) => /^mongodb(\+srv)?:\/\/\S+$/.test(value),
        "must be a mongodb:// or mongodb+srv:// connection string",
      ),

    // Session cookies are signed with this. A short or missing secret is a
    // broken signature, not a warning.
    BETTER_AUTH_SECRET: z.preprocess(
      (value) => (typeof value === "string" ? value.trim() : value),
      z.string().min(32, "must be at least 32 characters"),
    ),
    BETTER_AUTH_URL: httpUrl.default("http://localhost:5000"),

    FRONTEND_ORIGIN: httpUrl.default("http://localhost:3000"),
    // Origin *pattern* (with a `*` wildcard) for Vercel previews of this
    // project only. Unset -> scoped default above; set to an empty string
    // -> pattern disabled (undefined); any other value must be an https
    // origin pattern containing a `*` wildcard.
    //
    // The inner schema is a union with `undefined`, not `.optional()`: an
    // optional inner schema makes the object parser skip `preprocess` for a
    // missing key, so an unset variable would stay `undefined` and never
    // receive the default. With the union the parser passes `undefined`
    // through `preprocess`, which supplies the default; only a present
    // but empty value maps to `undefined` (pattern disabled).
    FRONTEND_PREVIEW_ORIGIN_PATTERN: z.preprocess(
      (value) => {
        if (value === undefined) {
          return DEFAULT_FRONTEND_PREVIEW_ORIGIN_PATTERN;
        }
        if (typeof value === "string") {
          const trimmed = value.trim();
          return trimmed === "" ? undefined : trimmed;
        }
        return value;
      },
      z.union([
        z.undefined(),
        z
          .string()
          .trim()
          .refine(
            (value) => /^https:\/\/[^\s]+$/.test(value) && value.includes("*"),
            "must be an https origin pattern containing a * wildcard",
          ),
      ]),
    ),
    // The gateway has to call us back, so one of these must be a reachable
    // public origin; production is refused without it (see below).
    BACKEND_ORIGIN: httpUrl.optional(),
    BACKEND_PUBLIC_URL: httpUrl.optional(),

    // The assistant degrades to "not configured" when the key is absent.
    GROK_API_KEY: z.string().trim().optional(),
    GROK_MODEL: z.preprocess((value) => {
      if (value === undefined) {
        return "openai/gpt-oss-120b";
      }
      if (typeof value === "string") {
        const trimmed = value.trim();
        return trimmed === "" ? "openai/gpt-oss-120b" : trimmed;
      }
      return value;
    }, z.string().trim().min(1)),

    SSLCOMMERZ_STORE_ID: z.string().trim().optional(),
    SSLCOMMERZ_STORE_PASSWORD: z.string().trim().optional(),
    // Only the exact string "true" switches to the live gateway, so a typo
    // cannot start charging real money.
    SSLCOMMERZ_STORE_IS_LIVE: z.enum(["true", "false"]).default("false"),
    SSLCOMMERZ_VALIDATION_URL: httpUrl.optional(),

    TRUST_PROXY: z
      .string()
      .trim()
      .default("false")
      .refine(isValidTrustProxy, {
        message:
          'must be false, a hop count from 1 to 10, "loopback", or comma-separated proxy addresses (never "true")',
      }),
  })
  .superRefine((value, context) => {
    // Gateway credentials only work as a pair; one without the other would
    // fail every payment at request time instead of at boot.
    const hasStoreId = Boolean(value.SSLCOMMERZ_STORE_ID);
    const hasStorePassword = Boolean(value.SSLCOMMERZ_STORE_PASSWORD);
    if (hasStoreId !== hasStorePassword) {
      context.addIssue({
        code: "custom",
        path: ["SSLCOMMERZ_STORE_PASSWORD"],
        message:
          "SSLCOMMERZ_STORE_ID and SSLCOMMERZ_STORE_PASSWORD must be set together",
      });
    }

    // The override is a local sandbox helper. A production deploy that sets it
    // must fail loudly rather than have it silently ignored.
    if (value.NODE_ENV === "production" && value.SSLCOMMERZ_VALIDATION_URL) {
      context.addIssue({
        code: "custom",
        path: ["SSLCOMMERZ_VALIDATION_URL"],
        message:
          "is a local sandbox helper and must not be set in production",
      });
    }

    // Falling back to localhost in production would point CORS, the
    // better-auth trusted origin, and every payment redirect at a development
    // machine.
    if (value.NODE_ENV === "production") {
      for (const key of ["FRONTEND_ORIGIN", "BETTER_AUTH_URL"] as const) {
        if (!rawEnv[key]) {
          context.addIssue({
            code: "custom",
            path: [key],
            message: "must be set explicitly in production",
          });
        }
      }

      // Without a public origin the gateway is handed a localhost callback
      // and no payment notification would ever arrive.
      if (!value.BACKEND_PUBLIC_URL && !value.BACKEND_ORIGIN) {
        context.addIssue({
          code: "custom",
          path: ["BACKEND_PUBLIC_URL"],
          message:
            "BACKEND_PUBLIC_URL or BACKEND_ORIGIN must be set in production, so SSLCommerz can reach the IPN endpoint",
        });
      }
    }
  });

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(rawEnv);

  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  - ${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("\n");

    console.error(
      `[config] Refusing to start: invalid environment configuration.\n${problems}`,
    );
    process.exit(1);
  }

  return result.data;
}

export const env: Env = loadEnv();

/** The origin SSLCommerz calls back on; the newer variable wins. */
export const publicBackendOrigin: string = (
  env.BACKEND_PUBLIC_URL ??
  env.BACKEND_ORIGIN ??
  "http://localhost:5000"
).replace(/\/$/, "");

/** Express `trust proxy` value; false means "believe only the socket peer". */
export const trustProxy: boolean | number | string = parseTrustProxy(
  env.TRUST_PROXY,
);

/**
 * Conditions that are not fatal but change the security properties of a
 * deployment. They are logged once at startup so they are never invisible.
 */
export const envWarnings: string[] = [];

if (env.NODE_ENV === "production" && trustProxy === false) {
  envWarnings.push(
    "TRUST_PROXY is not set, so every request looks like it came from the proxy address: per-IP rate limits and audit IP hashes will use that address for all clients.",
  );
}

if (!env.SSLCOMMERZ_STORE_ID) {
  envWarnings.push(
    "SSLCommerz credentials are not configured; payment endpoints will fail closed.",
  );
}
