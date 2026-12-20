import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("rounded-[12px] shimmer-bg", className)} />;
}

export function ProductCardSkeleton() {
  return (
    <div className="rounded-[18px] bg-obsidian-800/80 border border-white/[0.06] overflow-hidden p-3 space-y-3">
      <Skeleton className="w-full aspect-square rounded-[14px]" />
      <div className="space-y-2 px-0.5">
        <Skeleton className="h-3 w-16 rounded-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-full" />
        <div className="flex items-center justify-between pt-2">
          <div className="space-y-1.5">
            <Skeleton className="h-2.5 w-12" />
            <Skeleton className="h-4 w-20" />
          </div>
          <Skeleton className="h-9 w-9 rounded-[12px]" />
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
