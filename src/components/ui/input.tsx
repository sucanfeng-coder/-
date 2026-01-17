'use client';

import React, { forwardRef, InputHTMLAttributes, useId } from 'react';

/**
 * Input Component
 * 
 * A versatile input component supporting multiple types, sizes, and states.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.3 - Input components with states: default, focus, error, and disabled
 * @requirements 2.11 - Visible focus ring for accessibility
 * @requirements 2.12 - Reduced opacity and prevent interaction when disabled
 * @requirements 9.5 - Include appropriate ARIA labels for screen readers
 * @requirements 9.6 - Error state SHALL not rely solely on color
 * @requirements 9.8 - Form inputs have associated labels
 */

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'onChange'> {
  /** Input type */
  type?: 'text' | 'email' | 'password' | 'number' | 'search';
  /** Input size */
  size?: 'sm' | 'md' | 'lg';
  /** Placeholder text */
  placeholder?: string;
  /** Input value */
  value?: string;
  /** Whether the input is disabled */
  disabled?: boolean;
  /** Whether the input has an error */
  error?: boolean;
  /** Error message to display */
  errorMessage?: string;
  /** Icon element to display as prefix */
  icon?: React.ReactNode;
  /** Change handler - receives the new value */
  onChange?: (value: string) => void;
  /** Additional CSS classes */
  className?: string;
  /** Input label for accessibility (visually hidden if not provided) */
  'aria-label'?: string;
  /** ID of element that labels this input */
  'aria-labelledby'?: string;
}

/**
 * Error Icon component for error state indication
 * Provides non-color error indication (Requirements 9.6)
 */
const ErrorIcon: React.FC = () => (
  <svg
    className="w-5 h-5 text-error-500"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

/**
 * Input component with support for types, sizes, error state, and icon prefix.
 * 
 * @example
 * // Basic text input
 * <Input type="text" size="md" placeholder="Enter your name" />
 * 
 * @example
 * // Input with error
 * <Input type="email" size="md" error errorMessage="Invalid email address" />
 * 
 * @example
 * // Input with icon prefix
 * <Input type="search" size="md" icon={<SearchIcon />} placeholder="Search..." />
 * 
 * @example
 * // Disabled input
 * <Input type="text" size="md" disabled value="Cannot edit" />
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type = 'text',
      size = 'md',
      placeholder,
      value,
      disabled = false,
      error = false,
      errorMessage,
      icon,
      onChange,
      className = '',
      id: providedId,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      ...rest
    },
    ref
  ) => {
    // Generate unique ID for error message association
    const generatedId = useId();
    const inputId = providedId || generatedId;
    const errorId = `${inputId}-error`;

    // Base input classes from design system
    const baseClasses = 'input';

    // Size classes mapping to globals.css
    const sizeClasses: Record<NonNullable<InputProps['size']>, string> = {
      sm: 'input-sm',
      md: 'input-md',
      lg: 'input-lg',
    };

    // Error state class
    const errorClass = error ? 'input-error' : '';

    // Adjust padding when icon is present
    const iconPaddingClass = icon ? 'pl-10' : '';

    // Combine all classes for the input
    const inputClasses = [
      baseClasses,
      sizeClasses[size],
      errorClass,
      iconPaddingClass,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Handle change event
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(event.target.value);
      }
    };

    // Determine aria-describedby for error message
    const ariaDescribedBy = error && errorMessage ? errorId : undefined;

    // Icon size based on input size
    const iconSizeClasses: Record<NonNullable<InputProps['size']>, string> = {
      sm: 'w-4 h-4',
      md: 'w-5 h-5',
      lg: 'w-6 h-6',
    };

    // Icon position based on input size
    const iconPositionClasses: Record<NonNullable<InputProps['size']>, string> = {
      sm: 'left-3 top-1/2 -translate-y-1/2',
      md: 'left-4 top-1/2 -translate-y-1/2',
      lg: 'left-5 top-1/2 -translate-y-1/2',
    };

    return (
      <div className="w-full">
        {/* Input wrapper for icon positioning */}
        <div className="relative">
          {/* Icon prefix */}
          {icon && (
            <span
              className={`absolute ${iconPositionClasses[size]} text-gray-400 pointer-events-none`}
              aria-hidden="true"
            >
              <span className={`inline-flex items-center justify-center ${iconSizeClasses[size]}`}>
                {icon}
              </span>
            </span>
          )}

          {/* Input element */}
          <input
            ref={ref}
            id={inputId}
            type={type}
            className={inputClasses}
            placeholder={placeholder}
            value={value}
            disabled={disabled}
            onChange={handleChange}
            aria-invalid={error}
            aria-describedby={ariaDescribedBy}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            {...rest}
          />

          {/* Error icon indicator (non-color error indication) */}
          {error && (
            <span
              className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              <ErrorIcon />
            </span>
          )}
        </div>

        {/* Error message */}
        {error && errorMessage && (
          <p
            id={errorId}
            className="mt-1.5 text-sm text-error-500 flex items-center gap-1"
            role="alert"
          >
            <span>{errorMessage}</span>
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
