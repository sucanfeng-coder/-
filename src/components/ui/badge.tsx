'use client';

import React, { forwardRef, HTMLAttributes } from 'react';

/**
 * Badge Component
 * 
 * A badge component for status indicators and labels.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.4 - Badge components for status indicators and labels
 */

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Badge style variant */
  variant: 'primary' | 'success' | 'warning' | 'error' | 'neutral';
  /** Badge size */
  size: 'sm' | 'md';
  /** Badge content */
  children: React.ReactNode;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Badge component with support for variants and sizes.
 * 
 * @example
 * // Primary badge
 * <Badge variant="primary" size="md">New</Badge>
 * 
 * @example
 * // Success badge
 * <Badge variant="success" size="sm">Completed</Badge>
 * 
 * @example
 * // Error badge
 * <Badge variant="error" size="md">Failed</Badge>
 */
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      variant,
      size,
      children,
      className = '',
      ...rest
    },
    ref
  ) => {
    // Base badge classes from design system
    const baseClasses = 'badge';

    // Variant classes mapping to globals.css
    const variantClasses: Record<BadgeProps['variant'], string> = {
      primary: 'badge-primary',
      success: 'badge-success',
      warning: 'badge-warning',
      error: 'badge-error',
      neutral: 'badge-neutral',
    };

    // Size classes mapping to globals.css
    const sizeClasses: Record<BadgeProps['size'], string> = {
      sm: 'badge-sm',
      md: 'badge-md',
    };

    // Combine all classes
    const badgeClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <span
        ref={ref}
        className={badgeClasses}
        {...rest}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export default Badge;
