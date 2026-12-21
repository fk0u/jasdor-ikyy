"use client";

import { useEffect, useRef, useState } from "react";
import { FALLBACK_COFFEE_IMAGE } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  priority?: boolean;
  draggable?: boolean;
  fallbackSrc?: string;
}

/**
 * Reusable lazy-loading image component:
 * - Uses IntersectionObserver to defer fetching off-screen images
 * - Displays smooth shimmer skeleton until fully decoded
 * - Fades in cleanly & falls back automatically on network/URL errors
 */
export function LazyImage({
  src,
  alt,
  className,
  wrapperClassName,
  priority = false,
  draggable = true,
  fallbackSrc = FALLBACK_COFFEE_IMAGE,
}: LazyImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(priority);
  const [currentSrc, setCurrentSrc] = useState(src);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setIsLoaded(false);
  }, [src]);

  useEffect(() => {
    if (priority || shouldLoad) return;
    const node = containerRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "220px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [priority, shouldLoad]);

  return (
    <div
      ref={containerRef}
      className={cn("relative h-full w-full overflow-hidden", wrapperClassName)}
    >
      {/* Shimmer placeholder while image loads */}
      {!isLoaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 shimmer-bg transition-opacity duration-300"
        />
      )}

      {shouldLoad && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={currentSrc}
          alt={alt}
          draggable={draggable}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          onError={() => {
            if (currentSrc !== fallbackSrc) {
              setCurrentSrc(fallbackSrc);
            } else {
              setIsLoaded(true);
            }
          }}
          className={cn(
            "h-full w-full object-cover object-center transition-all duration-500 ease-out",
            isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-[1.03]",
            className
          )}
        />
      )}
    </div>
  );
}
