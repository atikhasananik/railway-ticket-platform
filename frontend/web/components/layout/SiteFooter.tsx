import Link from "next/link"

import { Reveal } from "@/components/animations/Reveal"
import { Stagger, StaggerItem } from "@/components/animations/Stagger"
import { BrandMark } from "@/components/shared/BrandMark"
import { footerColumns } from "@/config/home"

export function SiteFooter() {
  return (
    <footer className="border-t border-surface/10 bg-navy text-on-navy">
      <Stagger className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-2xl px-gutter-md py-section-lg sm:grid-cols-2 md:px-gutter-2xl lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <StaggerItem className="flex flex-col gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <BrandMark size="sm" />
            <span className="font-headline text-[20px] font-medium tracking-tight text-on-navy">
              RAILWAY
            </span>
          </div>
          <p className="max-w-xs font-label text-label-md text-on-navy/80">
            Official intercity rail ticketing for Bangladesh. Transparent fares,
            verified seats, and digital boarding.
          </p>
          <div className="flex flex-col gap-1 pt-1 font-label text-label-sm text-on-navy/75">
            <span>Kamalapur Railway Station, Dhaka 1000</span>
            <span>support@railway.gov.bd · +880 2-9564139</span>
          </div>
        </StaggerItem>

        {footerColumns.map(({ title, links }) => (
          <StaggerItem key={title} className="flex flex-col gap-gutter-sm">
            <span className="pb-1 font-label text-label-lg text-on-navy">
              {title}
            </span>
            {links.map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                className="font-label text-label-md text-on-navy/80 transition-colors duration-150 hover:text-on-navy"
              >
                {label}
              </Link>
            ))}
          </StaggerItem>
        ))}

        <StaggerItem className="flex flex-col gap-gutter-md">
          <span className="font-label text-label-lg text-on-navy">
            Schedule &amp; Service Alerts
          </span>
          <p className="font-label text-label-sm text-on-navy/80">
            Receive seasonal timetable releases and Eid special train notices.
          </p>
          <form className="flex gap-2">
            <input
              type="email"
              aria-label="Email for schedule alerts"
              placeholder="you@example.com"
              className="min-h-[44px] min-w-0 flex-1 rounded-md border border-surface/20 bg-surface/10 px-3 font-label text-label-md text-on-navy placeholder:text-on-navy/60 focus:ring-2 focus:ring-amber focus:outline-none"
            />
            <button
              type="button"
              className="min-h-[44px] shrink-0 rounded-md bg-primary px-4 font-label text-label-lg text-on-primary transition-colors duration-150 hover:bg-primary-dark"
            >
              Subscribe
            </button>
          </form>
        </StaggerItem>
      </Stagger>

      <div className="border-t border-surface/15">
        <Reveal className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-gutter-md px-gutter-md py-gutter-lg font-label text-label-sm text-on-navy/75 sm:flex-row md:px-gutter-2xl">
          <span>© 2026 Bangladesh Railway. All rights reserved.</span>
          <div className="flex items-center gap-gutter-xl">
            <Link
              href="/legal/privacy"
              className="transition-colors duration-150 hover:text-on-navy"
            >
              Privacy Policy
            </Link>
            <Link
              href="/legal/terms"
              className="transition-colors duration-150 hover:text-on-navy"
            >
              Terms of Service
            </Link>
            <Link
              href="/legal/accessibility"
              className="transition-colors duration-150 hover:text-on-navy"
            >
              Accessibility
            </Link>
          </div>
        </Reveal>
      </div>
    </footer>
  )
}
