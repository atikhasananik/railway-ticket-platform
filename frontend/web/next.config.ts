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

const nextConfig: NextConfig = {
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
