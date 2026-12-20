import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from 'cn';

/**
 * Semantic tone of a status pill, backed by the shared tint and status tokens
 * in globals.css. Features map their own statuses to a variant; this
 * primitive knows no domain values.
 */
export type StatusBadgeVariant =
  'neutral' | 'primary' | 'positive' | 'warning' | 'negative' | 'info';

const statusBadgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-colors',
  {
    variants: {
      variant: {
        neutral: 'border-border bg-secondary text-secondary-foreground',
        primary: 'border-primary/30 bg-primary/10 text-primary',
        positive: 'border-positive/30 bg-tint-1 text-tint-1-foreground',
        warning: 'border-warning/30 bg-tint-2 text-tint-2-foreground',
        negative: 'border-negative/30 bg-tint-4 text-tint-4-foreground',
        info: 'border-tint-3-foreground/25 bg-tint-3 text-tint-3-foreground',
      },
    },
    defaultVariants: {
      variant: 'neutral',
    },
  },
);

const DOT_CLASSES: Record<StatusBadgeVariant, string> = {
  neutral: 'bg-muted-foreground',
  primary: 'bg-primary',
  positive: 'bg-positive',
  warning: 'bg-warning',
  negative: 'bg-negative',
  info: 'bg-tint-3-foreground',
};

export interface StatusBadgeProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  'children'
> {
  variant: StatusBadgeVariant;
  label: React.ReactNode;
  showDot?: boolean;
  /** Pulses the dot, for a state that is still in progress. */
  pulse?: boolean;
}

export function StatusBadge({
  variant,
  label,
  showDot = true,
  pulse = false,
  className,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      role="status"
      data-slot="status-badge"
      data-variant={variant}
      className={cn(statusBadgeVariants({ variant }), className)}
      {...props}
    >
      {showDot && (
        <span
          className={cn(
            'size-1.5 rounded-full',
            DOT_CLASSES[variant],
            pulse && 'animate-pulse',
          )}
          aria-hidden="true"
        />
      )}
      {label}
    </span>
  );
}
