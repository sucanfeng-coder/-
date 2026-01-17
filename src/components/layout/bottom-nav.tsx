'use client';

import React, { forwardRef, HTMLAttributes } from 'react';
import Link from 'next/link';

/**
 * BottomNav Component
 * 
 * A bottom tab navigation component that provides consistent mobile navigation
 * with configurable items and active state highlighting.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.5 - Navigation components for bottom tab bar
 * @requirements 4.2 - Student portal bottom tab navigation with 4 tabs
 */

/**
 * Navigation item configuration
 */
export interface BottomNavItem {
  /** Unique identifier for the navigation item */
  id: string;
  /** Icon component to display */
  icon: React.ComponentType<{ className?: string }>;
  /** Label text to display below the icon */
  label: string;
  /** Navigation href/path */
  href: string;
}

export interface BottomNavProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** 
   * Array of navigation items to display
   * Each item should have id, icon, label, and href
   */
  items: BottomNavItem[];
  
  /** 
   * ID of the currently active navigation item
   * Used to highlight the active tab
   */
  activeId: string;
  
  /** 
   * Optional callback when a navigation item is clicked
   * Receives the item id as parameter
   */
  onItemClick?: (id: string) => void;
  
  /** 
   * Whether to hide on desktop (show only on mobile)
   * @default false
   */
  mobileOnly?: boolean;
  
  /** Additional CSS classes */
  className?: string;
}

/**
 * BottomNav component with support for items configuration and active state highlighting.
 * Provides consistent bottom tab navigation for mobile devices.
 * 
 * @example
 * // Basic bottom navigation
 * const items = [
 *   { id: 'learn', icon: BookIcon, label: '学习', href: '/student/learn' },
 *   { id: 'train', icon: DumbbellIcon, label: '训练', href: '/student/train' },
 *   { id: 'discover', icon: CompassIcon, label: '发现', href: '/student/discover' },
 *   { id: 'profile', icon: UserIcon, label: '我的', href: '/student/profile' },
 * ];
 * <BottomNav items={items} activeId="learn" />
 * 
 * @example
 * // With click handler
 * <BottomNav 
 *   items={items} 
 *   activeId={currentTab}
 *   onItemClick={(id) => setCurrentTab(id)}
 * />
 * 
 * @example
 * // Mobile only (hidden on desktop)
 * <BottomNav items={items} activeId="learn" mobileOnly />
 */
export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(
  (
    {
      items,
      activeId,
      onItemClick,
      mobileOnly = false,
      className = '',
      ...rest
    },
    ref
  ) => {
    // Build navbar classes based on props
    const navClasses = [
      'bottom-nav',
      mobileOnly && 'bottom-nav-mobile-only',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Handle item click
    const handleItemClick = (id: string) => {
      if (onItemClick) {
        onItemClick(id);
      }
    };

    return (
      <nav
        ref={ref}
        className={navClasses}
        role="navigation"
        aria-label="Bottom navigation"
        {...rest}
      >
        <div className="bottom-nav-content">
          {items.map((item) => {
            const isActive = item.id === activeId;
            const Icon = item.icon;
            
            const itemClasses = [
              'bottom-nav-item',
              isActive && 'active',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <Link
                key={item.id}
                href={item.href}
                className={itemClasses}
                onClick={() => handleItemClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={item.label}
              >
                <Icon className="bottom-nav-icon" aria-hidden="true" />
                <span className="bottom-nav-label">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    );
  }
);

BottomNav.displayName = 'BottomNav';

export default BottomNav;
