import {
  BookingProcess,
  FaqSection,
  HeroSection,
  HowItWorks,
  PassengerReviews,
  PopularRoutes,
  ResumeBanner,
  SearchCard,
  SupportCta,
  TravelClasses,
  TravelInformation,
  WhyBookWithUs,
} from "@/components/home"
import { MobileTabBar } from "@/components/layout/MobileTabBar"
import { SiteFooter } from "@/components/layout/SiteFooter"
import { SiteHeader } from "@/components/layout/SiteHeader"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />

      <main className="flex-1">
        <HeroSection />
        <SearchCard />
        <ResumeBanner />
        <PopularRoutes />
        <HowItWorks />
        <WhyBookWithUs />
        <BookingProcess />
        <TravelClasses />
        <TravelInformation />
        <PassengerReviews />
        <FaqSection />
        <SupportCta />
      </main>

      <SiteFooter />
      <MobileTabBar />
    </div>
  )
}
