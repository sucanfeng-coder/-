'use client';

import React, { forwardRef, HTMLAttributes } from 'react';

/**
 * PageContainer Component
 * 
 * A responsive page container component that provides consistent layout structure
 * with configurable max-width and padding options.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 5.7 - Teacher Portal uses wider content container (max-width: 1200px) for desktop
 * @requirements 8.1 - Responsive breakpoints at 640px (sm), 768px (md), 1024px (lg), 1280px (xl)
 */

/**
 * Max width presets based on design system
 * - sm: 640px (mobile)
 * - md: 768px (tablet)
 * - lg: 1024px (desktop)
 * - xl: 1200px (wide desktop - teacher portal)
 * - full: 100% width
 */
export type MaxWidthPreset = 'sm' | 'md' | 'lg' | 'xl' | 'full';

/**
 * Padding presets based on design system spacing
 * - none: 0px
 * - sm: 16px (mobile)
 * - md: 20px (default mobile gutter)
 * - lg: 32px (tablet gutter)
 */
export type PaddingPreset = 'none' | 'sm' | 'md' | 'lg';

export interface PageContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** 
   * Maximum width of the container
   * Can be a preset ('sm' | 'md' | 'lg' | 'xl' | 'full') or a custom CSS value
   * @default 'lg'
   */
  maxWidth?: MaxWidthPreset | string;
  
  /** 
   * Horizontal padding of the container
   * Can be a preset ('none' | 'sm' | 'md' | 'lg') or a custom CSS value
   * @default 'md'
   */
  padding?: PaddingPreset | string;
  
  /** Container content */
  children: React.ReactNode;
  
  /** Additional CSS classes */
  className?: string;
  
  /** Whether to center the container horizontally */
  centered?: boolean;
  
  /** HTML element to render as */
  as?: 'div' | 'main' | 'section' | 'article';
}

/**
 * Max width values mapping to Tailwind classes
 */
const maxWidthClasses: Record<MaxWidthPreset, string> = {
  sm: 'max-w-sm',      // 640px
  md: 'max-w-md',      // 768px
  lg: 'max-w-5xl',     // 1024px
  xl: 'max-w-6xl',     // 1200px (teacher portal)
  full: 'max-w-full',  // 100%
};

/**
 * Padding values mapping to Tailwind classes
 * Based on design system pageGutter values
 */
const paddingClasses: Record<PaddingPreset, string> = {
  none: 'px-0',
  sm: 'px-4',          // 16px
  md: 'px-5',          // 20px (mobile gutter)
  lg: 'px-8',          // 32px (tablet gutter)
};

/**
 * Check if a value is a preset
 */
const isMaxWidthPreset = (value: string): value is MaxWidthPreset => {
  return ['sm', 'md', 'lg', 'xl', 'full'].includes(value);
};

const isPaddingPreset = (value: string): value is PaddingPreset => {
  return ['none', 'sm', 'md', 'lg'].includes(value);
};

/**
 * PageContainer component with support for max-width and padding configuration.
 * Centers content horizontally and provides consistent page layout structure.
 * 
 * @example
 * // Default container (lg max-width, md padding)
 * <PageContainer>
 *   <p>Page content</p>
 * </PageContainer>
 * 
 * @example
 * // Wide container for teacher portal
 * <PageContainer maxWidth="xl" padding="lg">
 *   <p>Teacher dashboard content</p>
 * </PageContainer>
 * 
 * @example
 * // Full width container with custom padding
 * <PageContainer maxWidth="full" padding="none">
 *   <p>Full width content</p>
 * </PageContainer>
 * 
 * @example
 * // Custom max-width value
 * <PageContainer maxWidth="1400px" padding="md">
 *   <p>Custom width content</p>
 * </PageContainer>
 * 
 * @example
 * // As main element with semantic HTML
 * <PageContainer as="main" maxWidth="lg" padding="md">
 *   <p>Main content</p>
 * </PageContainer>
 */
export const PageContainer = forwardRef<HTMLDivElement, PageContainerProps>(
  (
    {
      maxWidth = 'lg',
      padding = 'md',
      children,
      className = '',
      centered = true,
      as: Component = 'div',
      style,
      ...rest
    },
    ref
  ) => {
    // Determine max-width class or custom style
    const maxWidthClass = isMaxWidthPreset(maxWidth) ? maxWidthClasses[maxWidth] : '';
    const customMaxWidth = !isMaxWidthPreset(maxWidth) ? maxWidth : undefined;

    // Determine padding class or custom style
    const paddingClass = isPaddingPreset(padding) ? paddingClasses[padding] : '';
    const customPadding = !isPaddingPreset(padding) ? padding : undefined;

    // Build custom styles if needed
    const customStyles: React.CSSProperties = {
      ...style,
      ...(customMaxWidth && { maxWidth: customMaxWidth }),
      ...(customPadding && { paddingLeft: customPadding, paddingRight: customPadding }),
    };

    // Combine all classes
    const containerClasses = [
      'page-container',
      'w-full',
      maxWidthClass,
      paddingClass,
      centered && 'mx-auto',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <Component
        ref={ref}
        className={containerClasses}
        style={Object.keys(customStyles).length > 0 ? customStyles : undefined}
        {...rest}
      >
        {children}
      </Component>
    );
  }
);

PageContainer.displayName = 'PageContainer';

export default PageContainer;
