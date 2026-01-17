'use client';

import React, { forwardRef, HTMLAttributes } from 'react';

/**
 * Navbar Component
 * 
 * A top navigation bar component that provides consistent navigation structure
 * with configurable title, back button, and right action slot.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.5 - Navigation components for top navbar
 * @requirements 3.1 - Landing page floating navigation bar
 * @requirements 4.1 - Student portal minimal top navigation bar
 */

export interface NavbarProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** 
   * Title text to display in the navbar
   * Can be a string or React node for custom rendering
   */
  title?: React.ReactNode;
  
  /** 
   * Whether to show the back button
   * When true, displays an arrow icon that can be clicked to navigate back
   * @default false
   */
  showBack?: boolean;
  
  /** 
   * Callback function when back button is clicked
   * If not provided, defaults to window.history.back()
   */
  onBack?: () => void;
  
  /** 
   * Custom action element to display on the right side
   * Can be buttons, avatar, or any React node
   */
  rightAction?: React.ReactNode;
  
  /** 
   * Whether the navbar should be transparent
   * Useful for overlay on hero sections
   * @default false
   */
  transparent?: boolean;
  
  /** 
   * Whether the navbar should be sticky/fixed at the top
   * @default true
   */
  sticky?: boolean;
  
  /** Additional CSS classes */
  className?: string;
}

/**
 * Back Arrow Icon Component
 * Simple SVG arrow icon for the back button
 */
const BackArrowIcon: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M19 12H5" />
    <path d="M12 19l-7-7 7-7" />
  </svg>
);

/**
 * Navbar component with support for title, back button, right action, and transparent mode.
 * Provides consistent top navigation across the platform.
 * 
 * @example
 * // Basic navbar with title
 * <Navbar title="Dashboard" />
 * 
 * @example
 * // Navbar with back button
 * <Navbar title="Course Details" showBack onBack={() => router.back()} />
 * 
 * @example
 * // Navbar with right action
 * <Navbar 
 *   title="Profile" 
 *   rightAction={<Avatar src="/avatar.jpg" name="User" size="sm" />} 
 * />
 * 
 * @example
 * // Transparent navbar for hero sections
 * <Navbar 
 *   title="羽智课堂" 
 *   transparent 
 *   rightAction={<Button variant="primary" size="sm">开始使用</Button>} 
 * />
 * 
 * @example
 * // Non-sticky navbar
 * <Navbar title="Settings" sticky={false} />
 */
export const Navbar = forwardRef<HTMLElement, NavbarProps>(
  (
    {
      title,
      showBack = false,
      onBack,
      rightAction,
      transparent = false,
      sticky = true,
      className = '',
      ...rest
    },
    ref
  ) => {
    // Handle back button click
    const handleBack = () => {
      if (onBack) {
        onBack();
      } else if (typeof window !== 'undefined') {
        window.history.back();
      }
    };

    // Build navbar classes based on props
    const navbarClasses = [
      // Base positioning
      sticky ? 'fixed' : 'relative',
      'top-0 left-0 right-0 z-50',
      // Background and border based on transparent mode
      transparent
        ? 'bg-transparent border-b border-transparent'
        : 'bg-white/80 backdrop-blur-md border-b border-gray-100',
      // Transition for smooth state changes
      'transition-all duration-200',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Content container classes
    const contentClasses = [
      'flex items-center justify-between',
      'h-14 px-5',
      'max-w-7xl mx-auto',
    ].join(' ');

    // Left section classes (back button + title)
    const leftSectionClasses = 'flex items-center gap-3 flex-1 min-w-0';

    // Title classes
    const titleClasses = [
      'font-semibold text-gray-900',
      'truncate',
      transparent ? 'text-gray-900' : 'text-gray-900',
    ].join(' ');

    return (
      <nav
        ref={ref}
        className={navbarClasses}
        role="navigation"
        aria-label="Main navigation"
        {...rest}
      >
        <div className={contentClasses}>
          {/* Left Section: Back Button + Title */}
          <div className={leftSectionClasses}>
            {showBack && (
              <button
                type="button"
                onClick={handleBack}
                className="flex items-center justify-center w-10 h-10 -ml-2 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 active:bg-gray-200 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500"
                aria-label="Go back"
              >
                <BackArrowIcon className="w-5 h-5" />
              </button>
            )}
            
            {title && (
              <h1 className={titleClasses}>
                {title}
              </h1>
            )}
          </div>

          {/* Right Section: Custom Action */}
          {rightAction && (
            <div className="flex items-center gap-2 flex-shrink-0">
              {rightAction}
            </div>
          )}
        </div>
      </nav>
    );
  }
);

Navbar.displayName = 'Navbar';

export default Navbar;
