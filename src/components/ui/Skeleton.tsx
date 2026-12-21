import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("rounded-[16px] shimmer-bg", className)} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-[24px] bg-white border border-ink/[0.06] p-3 space-y-3 shadow-soft">
      <Skeleton className="w-full aspect-square rounded-[18px]" />
      <div className="space-y-2 px-1">
        <Skeleton className="h-3 w-16 rounded-full" />
        <Skeleton className="h-4 w-4/5" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-9 w-9 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}
