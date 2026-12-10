import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

/** Route-level placeholder while the first authorised page loads. */
export function BookingsPageSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6">
      <div>
        <Skeleton className="h-9 w-48" />
        <Skeleton className="mt-2 h-4 w-full max-w-xl" />
      </div>

      <Card className="gap-0 py-0">
        <CardHeader className="border-b border-border px-5 py-4">
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-9 w-80" />
            <Skeleton className="h-9 w-44" />
            <Skeleton className="h-9 w-[21rem]" />
            <Skeleton className="h-9 w-24" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 p-5">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
