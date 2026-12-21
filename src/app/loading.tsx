import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function LoadingPage() {
  return (
    <div className="min-h-[100dvh] bg-cream">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-5 pb-20 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-1.5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-4 w-36" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-10 w-10 rounded-full" />
          </div>
        </div>

        <div className="space-y-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-10 w-64 rounded-[14px]" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>

        <Skeleton className="h-44 w-full rounded-[26px]" />
        <ProductGridSkeleton count={8} />
      </div>
    </div>
  );
}
