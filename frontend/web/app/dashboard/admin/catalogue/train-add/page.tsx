import type { Metadata } from "next"

import { TrainAddForm } from "@/components/dashboard/trains/TrainAddForm"

export const metadata: Metadata = {
  title: "Add train — Railway",
  description:
    "Register a new train with its coaches and seat inventory in one workflow.",
}

/**
 * P-46 add-train page. The form submits the train, coaches, and generated seat
 * inventory to the Express API as an Admin, then returns to the catalogue.
 */
export default function TrainAddPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <TrainAddForm />
    </div>
  )
}
