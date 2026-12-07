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

export default function Page() {
  return (
    <main>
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
  )
}
