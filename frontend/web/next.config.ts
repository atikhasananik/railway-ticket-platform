import type { NextConfig } from "next"

/** Old passenger paths, kept working with temporary redirects. */
const passengerRedirects = [
  { source: "/account", destination: "/dashboard/passenger" },
  { source: "/account/:path*", destination: "/dashboard/passenger/:path*" },
  {
    source: "/dashboard/bookings",
    destination: "/dashboard/passenger/bookings",
  },
  { source: "/dashboard/tickets", destination: "/dashboard/passenger/tickets" },
  {
    source: "/dashboard/payments",
    destination: "/dashboard/passenger/payments",
  },
]

const isDev = process.env.NODE_ENV === "development"

/**
 * The browser calls the Express API directly (`lib/auth-client.ts`,
 * `lib/*\/api.ts`), so `connect-src` has to name that origin. Once the API is
 * called through a same-origin Next route instead, this becomes `'self'`.
 */
function apiOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_BACKEND_URL

  if (!isDev && !configured) {
    console.warn(
      "[config] NEXT_PUBLIC_BACKEND_URL is not set; the CSP will only allow the localhost API origin."
    )
  }

  try {
    return new URL(configured ?? "http://localhost:5000").origin
  } catch {
    return "http://localhost:5000"
  }
}

/**
 * Content Security Policy for an App Router application.
 *
 * `script-src 'unsafe-inline'` is required because React streams the RSC
 * payload as inline scripts. Removing it means nonce-based CSP, which forces
 * every page to be dynamically rendered (Next's CSP guide), so that is a
 * separate decision rather than a silent change. What this policy still
 * blocks: scripts and styles from other origins, framing, form hijacking,
 * `<base>` rewriting, plugins, and any connection to an origin other than this
 * app and the API.
 */
function contentSecurityPolicy(): string {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self' data:",
    // `ws:`/`wss:` are the dev-server HMR socket.
    `connect-src 'self' ${apiOrigin()}${isDev ? " ws: wss:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    // Never upgrade in development: the local API is plain http.
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ")
}

const nextConfig: NextConfig = {
  /** The framework version is not information a client needs. */
  poweredByHeader: false,

  /**
   * Response hardening for every route. The API sends the same set for its own
   * responses; this covers the HTML surface, which is where they matter most.
   */
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy() },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Legacy clients that ignore `frame-ancestors`.
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=()",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          // Only meaningful over TLS, so it is a production-only header.
          ...(isDev
            ? []
            : [
                {
                  key: "Strict-Transport-Security",
                  value: "max-age=31536000; includeSubDomains",
                },
              ]),
        ],
      },
    ]
  },

  /**
   * The passenger dashboard moved under its own route root. Keep old links and
   * bookmarks working while clients catch up.
   */
  async redirects() {
    return passengerRedirects.map((redirect) => ({
      ...redirect,
      permanent: false,
    }))
  },
}

export default nextConfig
