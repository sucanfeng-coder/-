'use client';

import React, { forwardRef, HTMLAttributes } from 'react';

/**
 * Card Component
 * 
 * A versatile card component supporting multiple variants and padding options.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.2 - Card components with variants: default, interactive, highlight, outline
 * @requirements 2.11 - Visible focus ring for accessibility
 * @requirements 2.12 - Reduced opacity and prevent interaction when disabled
 */

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onClick'> {
  /** Card style variant */
  variant: 'default' | 'interactive' | 'highlight' | 'outline';
  /** Card padding size */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Card content */
  children: React.ReactNode;
  /** Click handler (primarily for interactive variant) */
  onClick?: () => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Card component with support for variants and padding options.
 * 
 * @example
 * // Default card
 * <Card variant="default" padding="md">
 *   <p>Card content</p>
 * </Card>
 * 
 * @example
 * // Interactive card with click handler
 * <Card variant="interactive" padding="lg" onClick={() => console.log('clicked')}>
 *   <p>Click me!</p>
 * </Card>
 * 
 * @example
 * // Highlight card
 * <Card variant="highlight" padding="md">
 *   <p>Important content</p>
 * </Card>
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant,
      padding = 'md',
      children,
      onClick,
      className = '',
      ...rest
    },
    ref
  ) => {
    // Variant classes mapping to globals.css
    const variantClasses: Record<CardProps['variant'], string> = {
      default: 'card',
      interactive: 'card-interactive',
      highlight: 'card-highlight',
      outline: 'card-outline',
    };

    // Padding classes mapping to globals.css
    const paddingClasses: Record<NonNullable<CardProps['padding']>, string> = {
      none: 'card-p-none',
      sm: 'card-p-sm',
      md: 'card-p-md',
      lg: 'card-p-lg',
    };

    // Combine all classes
    const cardClasses = [
      variantClasses[variant],
      paddingClasses[padding],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Handle click for interactive variant
    const handleClick = () => {
      if (onClick) {
        onClick();
      }
    };

    // Handle keyboard interaction for interactive variant
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (onClick && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        onClick();
      }
    };

    // Determine if the card should be interactive (clickable)
    const isClickable = variant === 'interactive' && onClick;

    // Interactive props for accessibility
    const interactiveProps = isClickable
      ? {
          role: 'button' as const,
          tabIndex: 0,
          onClick: handleClick,
          onKeyDown: handleKeyDown,
          'aria-pressed': undefined,
        }
      : {};

    return (
      <div
        ref={ref}
        className={cardClasses}
        {...interactiveProps}
        {...rest}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';

export default Card;
