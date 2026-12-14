import { TrainLoading } from "@/components/shared/TrainLoading"

/**
 * Root loading state.
 *
 * Next renders this inside the root layout while a route segment is prepared,
 * so it deliberately has no header or footer of its own. The animation is the
 * shared `TrainLoading` scene; it fills the viewport height so the page does not
 * jump when the real content arrives.
 */
export default function Loading() {
  return <TrainLoading fullScreen />
}
