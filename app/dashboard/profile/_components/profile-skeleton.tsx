import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <Card className="gap-0 py-0">
        <Skeleton className="h-44 w-full rounded-none sm:h-60 md:h-80" />
        <div className="flex flex-col items-center gap-3 px-4 pb-6 md:flex-row md:items-end md:gap-5 md:px-8">
          <Skeleton className="relative -mt-16 size-32 shrink-0 rounded-full border-4 border-card md:-mt-12 md:size-40" />
          <div className="flex flex-col items-center gap-2 md:items-start md:pb-4">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-64" />
          </div>
        </div>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}
