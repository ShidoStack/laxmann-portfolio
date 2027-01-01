"use client";

import { cn } from "@/lib/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

export interface PendulumBadgeProps {
  className?: string;
  detail?: string;
  firstName: string;
  lastName: string;
  serial?: string;
  url: string;
  fallback: React.ReactNode;
}

export default function PendulumBadge({
  className,
  url, fallback,
  firstName,
  lastName,
  detail = "Studio pass",
  serial = "Studio 01",
}: PendulumBadgeProps) {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const control = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (reduced || !url || !stage.current) {
      return;
    }
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const start = async () => {
      const [{ mountBadge }, { loadPhysics }] = await Promise.all([
        import("./scene"),
        import("./rig"),
      ]);
      if (cancelled) return;
      const portraits = ["front", "back", "qr"].map(side => {
        const img = new Image();
        img.src = side === "qr" ? "/badge/portfolio-qr.png" : "/badge/badge-"+side+".webp";
        return img;
      });
      await Promise.all([
        loadPhysics(), ...portraits.map(img=>img.decode()),
        document.fonts.load('76px "Bebas Neue"'),
        document.fonts.load('550 22px "DM Sans Variable"')
      ]);
      if (cancelled || !(stage.current && canvas.current && control.current)) {
        return;
      }
      dispose = mountBadge(
        stage.current,
        canvas.current,
        control.current,
        { detail, firstName, lastName, serial, portraits, url },
        () => {
          dispose?.();
          dispose = undefined;
          setReady(false);
        },
      );
      setReady(true);
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      start().catch(() => {
        if (!cancelled) setReady(false);
      });
    }, {rootMargin:"400px"});
    observer.observe(stage.current);
    return () => {
      observer.disconnect();
      cancelled = true;
      setReady(false);
      dispose?.();
    };
  }, [detail, firstName, lastName, reduced, serial, url]);
  return (
    <div
      className={cn(
        "group relative h-[clamp(23rem,54vh,35rem)] w-full overflow-hidden",
        className,
      )}
      data-pendulum-stage=""
      data-renderer={ready && !reduced ? "rapier-webgl" : "static"}
      ref={stage}
    >
      {(!ready || reduced) && <div className="static-pass">{fallback}</div>}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        hidden={!ready || Boolean(reduced)}
      >
        <canvas className="block size-full" ref={canvas} />
      </div>
      <button
        aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown"
        aria-label={`Flip ${firstName} ${lastName}’s identity card. Drag or use arrow keys to swing`}
        className="focus-ring absolute top-0 left-0 cursor-grab touch-none rounded-lg outline-none active:cursor-grabbing"
        data-pendulum-card=""
        hidden={!ready || Boolean(reduced)}
        ref={control}
        type="button"
      />
    </div>
  );
}
