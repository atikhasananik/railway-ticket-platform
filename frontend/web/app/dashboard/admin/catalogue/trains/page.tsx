import type { Metadata } from "next"

import { TrainsView } from "@/components/dashboard/trains/TrainsView"
import { loadTrains } from "@/lib/trains/server"

export const metadata: Metadata = {
  title: "Trains — Railway",
  description:
    "Admin catalogue for train identity and the default coach composition.",
}

/**
 * P-46 train catalogue. The first page is fetched on the server with the
 * caller's session cookie; inserting a train updates the local list.
 */
export default async function TrainsPage() {
  const { trains, error } = await loadTrains()

  return <TrainsView initialTrains={trains ?? []} initialError={error} />
}
