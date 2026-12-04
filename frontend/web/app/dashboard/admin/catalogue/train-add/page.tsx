import type { Metadata } from "next"

import { TrainAddForm } from "@/components/dashboard/trains/TrainAddForm"

export const metadata: Metadata = {
  title: "Add train — Railway",
  description:
    "Register a new train in the operator catalogue with its journey and fare.",
}

/**
 * P-46 add-train page. The form submits to the Express API as an Admin and
 * navigates back to the train catalogue after a successful insert.
 */
export default function TrainAddPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <TrainAddForm />
    </div>
  )
}
