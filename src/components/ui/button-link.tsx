import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  primary:
    "bg-linear-to-r from-vibrant-purple to-primary-purple text-on-primary transition-opacity duration-150 ease-out hover:opacity-95",
  secondary:
    "border border-outline-dark bg-surface-card-dark text-on-surface-dark transition-colors duration-150 ease-out hover:bg-surface-dark-elevated",
  outline:
    "border border-primary text-primary transition-colors duration-150 ease-out hover:bg-surface-lavender",
} as const;

const sizes = {
  sm: "px-5 py-2.5 text-label-md",
  md: "gap-gutter-sm px-gutter-lg py-3.5 text-label-lg",
  lg: "gap-gutter-sm px-gutter-xl py-4 text-label-lg",
  drawer: "px-5 py-3 text-label-lg",
} as const;

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      {...props}
      className={`inline-flex items-center justify-center rounded-full font-label ${variants[variant]} ${sizes[size]} ${className}`}
    />
  );
}
