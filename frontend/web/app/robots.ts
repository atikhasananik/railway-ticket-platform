import type { MetadataRoute } from "next"

/**
 * `robots.txt`
 *
 * The catalogue (`/`, `/search`, `/trains/*`, `/help`, `/about`) is public and
 * worth indexing. Everything below is per-passenger or per-request, so there is
 * nothing useful for a crawler to index and a real risk in letting it try:
 *
 * - `/api/` is the same-origin API proxy; a crawler that walks it would hit the
 *   upstream service and could cache problem responses.
 * - `/dashboard/` is authenticated. A bot has no session, so it only ever gets
 *   redirects, and no booking or ticket URL should enter an index.
 * - `/payment/result` carries a `booking` reference and is resolved per session;
 *   an indexed result page is another passenger's reference in a search result.
 *
 * There is no sitemap: the catalogue is served from MongoDB and this app has no
 * sitemap route yet, so advertising one would point crawlers at a 404.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard/", "/payment/result"],
    },
  }
}
