import { ImageResponse } from "next/og"

/**
 * Shared renderer for `/opengraph-image` and `/twitter-image`.
 *
 * Both conventions want the same 1200×630 card, so the drawing lives here and
 * the two route files stay three exports and a function call. `ImageResponse`
 * renders without a browser and cannot read CSS variables, so the palette from
 * `app/globals.css` is repeated as hex literals; these must be changed together.
 */
const palette = {
  background: "#faf9f6",
  card: "#ffffff",
  foreground: "#141c24",
  muted: "#525e6b",
  primary: "#065f46",
  border: "#e5e2dc",
  gold: "#c6922c",
} as const

/** The size every network expects for a large link preview. */
export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 } as const

export const SOCIAL_IMAGE_CONTENT_TYPE = "image/png"

/**
 * Used for `og:image:alt` and `twitter:image:alt`. It says the same thing as
 * the card, so a screen reader or a text-only preview loses no information.
 */
export const SOCIAL_IMAGE_ALT =
  "Railway — search trains, compare fares, and book Bangladesh Railway tickets with server-verified fares and digital tickets"

/**
 * Only the default bundled Geist face is available, so the hierarchy is carried
 * by size, colour, and spacing rather than by loading a font file.
 */
const label = {
  display: "flex",
  fontSize: 14,
  letterSpacing: 2,
  textTransform: "uppercase",
  color: palette.muted,
} as const

export function renderSocialImage() {
  return new ImageResponse(
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        backgroundColor: palette.background,
        padding: "64px 72px",
      }}
    >
      {/* A single green rule along the top edge, like a rail. */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 10,
          backgroundColor: palette.primary,
        }}
      />

      {/* Wordmark on the left, what the site is on the right. */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 4,
              width: 46,
              height: 46,
              borderRadius: 12,
              backgroundColor: palette.primary,
            }}
          >
            <div
              style={{
                width: 22,
                height: 4,
                borderRadius: 2,
                backgroundColor: "#ffffff",
              }}
            />
            <div
              style={{
                width: 22,
                height: 4,
                borderRadius: 2,
                backgroundColor: "#ffffff",
              }}
            />
            <div
              style={{
                width: 12,
                height: 4,
                borderRadius: 2,
                backgroundColor: "#ffffff",
              }}
            />
          </div>
          <div
            style={{
              fontSize: 32,
              lineHeight: 1,
              letterSpacing: -0.6,
              fontWeight: 600,
              color: palette.foreground,
            }}
          >
            Railway
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 18,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: palette.muted,
          }}
        >
          Bangladesh Railway tickets
        </div>
      </div>

      {/* Headline: the two facts the service exists for. */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div
          style={{
            fontSize: 68,
            lineHeight: 1.06,
            letterSpacing: -2.2,
            fontWeight: 600,
            color: palette.foreground,
          }}
        >
          Bangladesh Railway
        </div>
        <div
          style={{
            fontSize: 68,
            lineHeight: 1.06,
            letterSpacing: -2.2,
            fontWeight: 600,
            color: palette.primary,
          }}
        >
          tickets, booked here.
        </div>
        <div
          style={{
            display: "flex",
            maxWidth: 820,
            marginTop: 10,
            fontSize: 28,
            lineHeight: 1.45,
            color: palette.muted,
          }}
        >
          Search trains, compare fares, and book with server-verified fares and
          digital tickets.
        </div>
      </div>

      {/* A ticket stub: the one illustration, built from rectangles only. */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 28,
          width: "100%",
          padding: "24px 32px",
          backgroundColor: palette.card,
          border: `2px solid ${palette.border}`,
          borderRadius: 20,
        }}
      >
        <div
          style={{
            width: 6,
            height: 60,
            borderRadius: 3,
            backgroundColor: palette.gold,
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            flexGrow: 1,
          }}
        >
          <div style={label}>Route</div>
          {/* No station names: the catalogue is not approved data yet. */}
          <div style={{ fontSize: 30, color: palette.foreground }}>
            Station to station
          </div>
        </div>

        {/* Perforation: four short segments instead of a dashed border. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: 8,
            height: 60,
          }}
        >
          {[0, 1, 2, 3].map((segment) => (
            <div
              key={segment}
              style={{
                width: 2,
                height: 8,
                backgroundColor: palette.border,
              }}
            />
          ))}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 6,
            width: 300,
          }}
        >
          <div style={label}>Payment</div>
          <div style={{ fontSize: 26, color: palette.foreground }}>
            Verified before ticketing
          </div>
        </div>
      </div>
    </div>,
    { ...SOCIAL_IMAGE_SIZE }
  )
}
