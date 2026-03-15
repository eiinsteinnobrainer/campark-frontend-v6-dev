/**
 * push-console/ui.tsx
 * Minimal UI primitives — self-contained, no Radix/shadcn deps.
 * Button · Input · Label · cn
 */

import * as React from "react";

// ─── cn utility ───────────────────────────────────────────────────────────────

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(" ");
}

// ─── Button ───────────────────────────────────────────────────────────────────

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
}

const variantClass: Record<NonNullable<ButtonProps["variant"]>, string> = {
  default:  "bg-primary text-primary-foreground hover:bg-primary/90",
  outline:  "border border-[#2a2f36] bg-transparent text-[#9da7b3] hover:text-[#e6edf3] hover:border-[#444c56]",
  ghost:    "bg-transparent text-[#9da7b3] hover:text-[#e6edf3] hover:bg-[#2a2f36]/40",
};

const sizeClass: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "h-9 px-4 py-2 text-sm",
  sm:      "h-8 px-3 py-1 text-xs rounded-md gap-1.5",
  lg:      "h-10 px-6 py-2 text-sm",
  icon:    "h-9 w-9",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-all",
        "disabled:pointer-events-none disabled:opacity-50 outline-none",
        variantClass[variant],
        sizeClass[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";

// ─── Input ────────────────────────────────────────────────────────────────────

export const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-9 w-full min-w-0 rounded-md border border-[#2a2f36] bg-[#0f1115] px-3 py-1",
        "text-sm text-[#e6edf3] placeholder:text-[#6e7681] outline-none transition-colors",
        "focus:border-[#3fb950]/50 focus:ring-2 focus:ring-[#3fb950]/20",
        "disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = "Input";

// ─── Label ────────────────────────────────────────────────────────────────────

export const Label = React.forwardRef<HTMLLabelElement, React.ComponentProps<"label">>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn(
        "flex items-center gap-2 text-sm font-medium leading-none select-none",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
Label.displayName = "Label";
