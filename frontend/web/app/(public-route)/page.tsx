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
    <div className="flex min-h-svh flex-col">
      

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

      
    </div>
  )
}
