"use client";

import React, { useEffect, useRef, useState } from "react";

export interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "fade" | "scale" | "left" | "right";
  threshold?: number;
  once?: boolean;
}

export default function ScrollReveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
  threshold = 0,
  once = true,
}: ScrollRevealProps) {
  // Default visible for SSR, crawlers, and zero-flash initial render
  const [isVisible, setIsVisible] = useState(true);
  const [isJsFallbackActive, setIsJsFallbackActive] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (
      typeof CSS !== "undefined" &&
      CSS.supports &&
      CSS.supports("(animation-timeline: view()) and (animation-range: entry)")
    ) {
      return;
    }

    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      return;
    }

    setIsVisible(false);
    setIsJsFallbackActive(true);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            if (once) {
              observer.unobserve(entry.target);
            }
          } else if (!once) {
            setIsVisible(false);
          }
        });
      },
      {
        threshold,
        rootMargin: "0px 0px 60px 0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
    };
  }, [threshold, once]);

  const getDirectionClass = () => {
    switch (direction) {
      case "scale":
        return "reveal-scroll-scale";
      case "left":
        return "reveal-scroll-left";
      case "right":
        return "reveal-scroll-right";
      case "fade":
        return "";
      case "up":
      default:
        return "reveal-scroll-up";
    }
  };

  const getFallbackTransform = () => {
    if (!isJsFallbackActive || isVisible) return "none";
    switch (direction) {
      case "scale":
        return "scale(0.98) translateY(10px)";
      case "left":
        return "translateX(-16px)";
      case "right":
        return "translateX(16px)";
      case "up":
      default:
        return "translateY(16px)";
    }
  };

  // Cap delay to avoid sluggish staggered walls
  const cappedDelay = Math.min(Math.max(delay, 0), 220);

  return (
    <div
      ref={ref}
      style={{
        transitionDelay: cappedDelay > 0 ? `${cappedDelay}ms` : undefined,
        transform: getFallbackTransform(),
        opacity: isJsFallbackActive && !isVisible ? 0 : 1,
      }}
      className={`${getDirectionClass()} transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${className}`}
    >
      {children}
    </div>
  );
}
