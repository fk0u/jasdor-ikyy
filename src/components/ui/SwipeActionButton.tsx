"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import { ChevronRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface SwipeActionButtonProps {
  label: string;
  onAction: () => void;
  icon?: React.ReactNode;
  variant?: "espresso" | "white" | "dark";
  disabled?: boolean;
  isLoading?: boolean;
  className?: string;
}

/**
 * Tactile pill CTA inspired by Cuppio/Brewly:
 * Users can drag the circular thumb across OR simply tap/click the pill.
 */
export function SwipeActionButton({
  label,
  onAction,
  icon,
  variant = "dark",
  disabled = false,
  isLoading = false,
  className,
}: SwipeActionButtonProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [triggered, setTriggered] = useState(false);
  const x = useMotionValue(0);
  const labelOpacity = useTransform(x, [0, 120], [1, 0.25]);

  const triggerAction = () => {
    if (disabled || isLoading || triggered) return;
    setTriggered(true);
    onAction();
    setTimeout(() => {
      x.set(0);
      setTriggered(false);
    }, 350);
  };

  const trackStyles = {
    espresso: "bg-espresso text-cream-50 shadow-pill",
    white: "bg-white text-obsidian shadow-float border border-ink/[0.06]",
    dark: "bg-obsidian text-cream-50 shadow-dock",
  }[variant];

  const thumbStyles = {
    espresso: "bg-white text-espresso",
    white: "bg-obsidian text-white",
    dark: "bg-gold text-obsidian",
  }[variant];

  const chevronColor =
    variant === "white" ? "text-obsidian/35" : "text-white/40";

  return (
    <div
      ref={trackRef}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      onClick={() => {
        if (Math.abs(x.get()) < 8) triggerAction();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          triggerAction();
        }
      }}
      className={cn(
        "relative h-[60px] w-full rounded-full p-1.5 flex items-center select-none overflow-hidden cursor-pointer transition-opacity",
        trackStyles,
        disabled && "opacity-45 pointer-events-none",
        className
      )}
    >
      {/* Draggable Circular Thumb */}
      <motion.div
        drag={disabled || isLoading ? false : "x"}
        dragConstraints={{ left: 0, right: 160 }}
        dragElastic={0.08}
        dragSnapToOrigin
        style={{ x }}
        onDragEnd={(_e, info) => {
          const trackWidth = trackRef.current?.offsetWidth ?? 260;
          if (info.offset.x > Math.min(115, trackWidth * 0.36)) {
            triggerAction();
          }
        }}
        whileTap={{ scale: 0.94 }}
        onClick={(e) => {
          e.stopPropagation();
          triggerAction();
        }}
        className={cn(
          "relative z-10 h-12 w-12 rounded-full flex items-center justify-center shrink-0 shadow-md cursor-grab active:cursor-grabbing",
          thumbStyles
        )}
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          icon ?? <ChevronRight className="h-5 w-5" strokeWidth={2.4} />
        )}
      </motion.div>

      {/* Center Label */}
      <motion.span
        style={{ opacity: labelOpacity }}
        className="flex-1 text-center text-[14.5px] font-semibold tracking-tight px-2 truncate"
      >
        {label}
      </motion.span>

      {/* Animated Triple Chevron */}
      <motion.div
        style={{ opacity: labelOpacity }}
        className={cn("pr-3 flex items-center -space-x-2 shrink-0", chevronColor)}
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              delay: i * 0.22,
              ease: "easeInOut",
            }}
          >
            <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}
