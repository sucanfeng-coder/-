'use client';

import React, { forwardRef, ButtonHTMLAttributes } from 'react';

/**
 * Button Component
 * 
 * A versatile button component supporting multiple variants, sizes, and states.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.1 - Button components with variants: primary, secondary, ghost, danger
 * @requirements 2.11 - Visible focus ring for accessibility
 * @requirements 2.12 - Reduced opacity and prevent interaction when disabled
 */

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Button style variant */
  variant: 'primary' | 'secondary' | 'ghost' | 'danger';
  /** Button size */
  size: 'sm' | 'md' | 'lg';
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Whether the button is in loading state */
  loading?: boolean;
  /** Icon element to display */
  icon?: React.ReactNode;
  /** Position of the icon relative to children */
  iconPosition?: 'left' | 'right';
  /** Whether the button should take full width of its container */
  fullWidth?: boolean;
  /** Button content */
  children: React.ReactNode;
  /** Click handler */
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Spinner component for loading state
 */
const Spinner: React.FC<{ size: 'sm' | 'md' | 'lg'; variant: ButtonProps['variant'] }> = ({ 
  size, 
  variant 
}) => {
  const sizeClasses = {
    sm: 'w-3.5 h-3.5 border-[1.5px]',
    md: 'w-4 h-4 border-2',
    lg: 'w-5 h-5 border-2',
  };

  // Use white spinner for primary/danger (dark backgrounds), gray for others
  const colorClass = variant === 'primary' || variant === 'danger' 
    ? 'border-white/30 border-t-white' 
    : 'border-gray-300 border-t-gray-600';

  return (
    <span 
      className={`inline-block rounded-full animate-spin ${sizeClasses[size]} ${colorClass}`}
      role="status"
      aria-label="Loading"
    />
  );
};

/**
 * Button component with support for variants, sizes, loading state, and icons.
 * 
 * @example
 * // Primary button
 * <Button variant="primary" size="md">Click me</Button>
 * 
 * @example
 * // Button with icon
 * <Button variant="secondary" size="md" icon={<IconPlus />} iconPosition="left">
 *   Add Item
 * </Button>
 * 
 * @example
 * // Loading button
 * <Button variant="primary" size="md" loading>
 *   Saving...
 * </Button>
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant,
      size,
      disabled = false,
      loading = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      children,
      onClick,
      className = '',
      type = 'button',
      ...rest
    },
    ref
  ) => {
    // Determine if button should be disabled (either explicitly or due to loading)
    const isDisabled = disabled || loading;

    // Base button classes from design system
    const baseClasses = 'btn';

    // Variant classes mapping to globals.css
    const variantClasses: Record<ButtonProps['variant'], string> = {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      ghost: 'btn-ghost',
      danger: 'btn-danger',
    };

    // Size classes mapping to globals.css
    const sizeClasses: Record<ButtonProps['size'], string> = {
      sm: 'btn-sm',
      md: 'btn-md',
      lg: 'btn-lg',
    };

    // Full width class
    const widthClass = fullWidth ? 'w-full' : '';

    // Loading state class - slightly reduced opacity during loading
    const loadingClass = loading ? 'cursor-wait' : '';

    // Combine all classes
    const buttonClasses = [
      baseClasses,
      variantClasses[variant],
      sizeClasses[size],
      widthClass,
      loadingClass,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Handle click - prevent if disabled or loading
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      if (isDisabled) {
        event.preventDefault();
        return;
      }
      onClick?.(event);
    };

    // Render icon with proper sizing
    const renderIcon = () => {
      if (loading) {
        return <Spinner size={size} variant={variant} />;
      }
      if (icon) {
        return <span className="inline-flex items-center justify-center">{icon}</span>;
      }
      return null;
    };

    // Determine content order based on icon position
    const renderContent = () => {
      const iconElement = renderIcon();
      
      if (iconPosition === 'right') {
        return (
          <>
            <span>{children}</span>
            {iconElement}
          </>
        );
      }
      
      return (
        <>
          {iconElement}
          <span>{children}</span>
        </>
      );
    };

    return (
      <button
        ref={ref}
        type={type}
        className={buttonClasses}
        disabled={isDisabled}
        onClick={handleClick}
        aria-disabled={isDisabled}
        aria-busy={loading}
        {...rest}
      >
        {renderContent()}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
