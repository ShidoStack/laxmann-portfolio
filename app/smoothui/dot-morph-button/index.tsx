"use client";

import SmoothButton from "@/components/smoothui/smooth-button";
import { cn } from "@/lib/utils";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { DURATION_INSTANT, SPRING_SNAPPY } from "@/components/smoothui/lib/animation";

export interface DotMorphButtonProps {
  className?: string;
  label: string;
  type?: "submit" | "button";
  disabled?: boolean;
  onClick?: () => void;
}

export function DotMorphButton({
  label, type = "button", disabled,
  className = "",
  onClick,
}: DotMorphButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <SmoothButton
      className={cn("gap-2", className)}
      onClick={onClick}
      onBlur={() => setIsFocused(false)}
      onFocus={(event:React.FocusEvent<HTMLButtonElement>) =>
        setIsFocused(event.currentTarget.matches(":focus-visible"))
      }
      onPointerEnter={(event:React.PointerEvent<HTMLButtonElement>) => {
        if (
          event.pointerType === "mouse" &&
          window.matchMedia("(hover: hover) and (pointer: fine)").matches
        ) {
          setIsHovered(true);
        }
      }}
      onPointerLeave={() => setIsHovered(false)}
      shape="pill"
      variant="outline"
      type={type} disabled={disabled}
    >
      <motion.span
        animate={
          !shouldReduceMotion && (isHovered || isFocused)
            ? { scaleX: 0.75, scaleY: 1.75 }
            : { scaleX: 1, scaleY: 1 }
        }
        aria-hidden="true"
        className="inline-block size-4 shrink-0 rounded-full bg-brand contact-submit-dot"
        initial={false}
        transition={shouldReduceMotion ? DURATION_INSTANT : SPRING_SNAPPY}
      />
      <span className="select-none">{label}</span>
    </SmoothButton>
  );
}

export default DotMorphButton;
