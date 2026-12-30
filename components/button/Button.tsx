"use client";

import React, { forwardRef } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "destructive";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

function ButtonSpinner({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin shrink-0 ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

/**
 * Button: Komponen tombol terpadu Jovique Official Store.
 * - Radius seragam (rounded-xl), feedback tekan presisi, kontras AA/AAA.
 * - Tanpa neon slop atau efek berlebihan; fokus pada kejernihan aksi & tactile feel.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = "primary",
      size = "md",
      isLoading = false,
      fullWidth = false,
      leftIcon,
      rightIcon,
      disabled,
      className = "",
      type = "button",
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "group relative inline-flex items-center justify-center rounded-xl font-semibold tracking-[0.01em] whitespace-nowrap overflow-hidden select-none cursor-pointer transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1474ED] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45 disabled:pointer-events-none active:scale-[0.985]";

    const variantStyles: Record<ButtonVariant, string> = {
      // Primary: Electric Cobalt — authoritative CTA with restrained depth
      primary:
        "bg-[#1474ED] text-white border border-[#1474ED] shadow-[0_1px_2px_rgba(11,37,69,0.12)] hover:bg-[#0F5EC4] hover:border-[#0F5EC4] hover:shadow-[0_8px_20px_-6px_rgba(20,116,237,0.45)]",

      // Secondary: Clean Porcelain & Cobalt Ink — legible on both light & dark surfaces
      secondary:
        "bg-[#EFF6FF] text-[#0B2545] border border-[#BFDBFE] hover:bg-[#DBEAFE] hover:border-[#93C5FD] hover:text-[#0B2545]",

      // Outline: Pure White with Crisp Slate Border
      outline:
        "bg-white text-[#0B1324] border border-[#CBD5E1] shadow-[0_1px_2px_rgba(11,19,36,0.03)] hover:border-[#0B2545] hover:bg-[#F8FAFC] hover:text-[#0B2545]",

      // Ghost: Clean transparent surface
      ghost:
        "bg-transparent text-[#0B1324] border border-transparent hover:bg-[#F1F5F9] hover:text-[#0B2545]",

      // Destructive: Refined Crimson
      destructive:
        "bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] hover:bg-[#E11D48] hover:text-white hover:border-[#E11D48] hover:shadow-[0_6px_16px_-4px_rgba(225,29,72,0.35)] focus-visible:ring-[#E11D48]",
    };

    const sizeStyles: Record<ButtonSize, string> = {
      sm: "h-9 px-3.5 text-xs gap-1.5",
      md: "h-11 px-5 text-sm gap-2",
      lg: "h-12 px-6 text-sm gap-2.5",
      icon: "h-11 w-11 p-0 text-sm",
    };

    const isButtonDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isButtonDisabled}
        className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${
          fullWidth ? "w-full" : ""
        } ${className}`}
        {...props}
      >
        {variant === "primary" && (
          <span
            className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
            aria-hidden="true"
          />
        )}

        {isLoading && (
          <ButtonSpinner
            className={size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4"}
          />
        )}

        {!isLoading && leftIcon && (
          <span className="relative z-10 inline-flex shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105">
            {leftIcon}
          </span>
        )}

        {children && <span className="relative z-10">{children}</span>}

        {!isLoading && rightIcon && (
          <span className="relative z-10 inline-flex shrink-0 items-center justify-center transition-transform duration-200 group-hover:translate-x-0.5">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
