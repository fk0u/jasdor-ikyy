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
 * Fast, reliable image component:
 * - Uses native browser lazy loading + async decoding (no JS observer misses)
 * - Syncs `img.complete` on mount/src change so cached images never stick at opacity-0
 * - Compositor-only opacity fade + instant local fallback on network error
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
  const imgRef = useRef<HTMLImageElement>(null);
  const [currentSrc, setCurrentSrc] = useState(src || fallbackSrc);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const nextSrc = src || fallbackSrc;
    setCurrentSrc(nextSrc);

    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setIsLoaded(true);
    } else {
      setIsLoaded(false);
    }
  }, [src, fallbackSrc]);

  return (
    <div
      className={cn("relative h-full w-full overflow-hidden", wrapperClassName)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        draggable={draggable}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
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
          "h-full w-full object-cover object-center transition-opacity duration-200 ease-out",
          isLoaded ? "opacity-100" : "opacity-0",
          className
        )}
      />
    </div>
  );
}
