'use client';

import React, { forwardRef, HTMLAttributes } from 'react';
import Link from 'next/link';

/**
 * Sidebar Component
 * 
 * A desktop sidebar navigation component that provides consistent navigation
 * with configurable items, active state highlighting, collapsed mode, and badge support.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 8.6 - Hide bottom navigation on desktop and show sidebar instead
 */

/**
 * Sidebar navigation item configuration
 */
export interface SidebarItem {
  /** Unique identifier for the navigation item */
  id: string;
  /** Icon component to display */
  icon: React.ComponentType<{ className?: string }>;
  /** Label text to display next to the icon */
  label: string;
  /** Navigation href/path */
  href: string;
  /** Optional badge number for notifications/counts */
  badge?: number;
}

export interface SidebarProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** 
   * Array of navigation items to display
   * Each item should have id, icon, label, href, and optional badge
   */
  items: SidebarItem[];
  
  /** 
   * ID of the currently active navigation item
   * Used to highlight the active item
   */
  activeId: string;
  
  /** 
   * Whether the sidebar is in collapsed mode (icons only)
   * @default false
   */
  collapsed?: boolean;
  
  /** 
   * Optional callback when a navigation item is clicked
   * Receives the item id as parameter
   */
  onItemClick?: (id: string) => void;
  
  /** 
   * Optional callback when collapse state changes
   * Receives the new collapsed state
   */
  onCollapseChange?: (collapsed: boolean) => void;
  
  /** Additional CSS classes */
  className?: string;
}

/**
 * Sidebar component with support for items configuration, active state highlighting,
 * collapsed mode, and badge numbers.
 * Provides consistent desktop sidebar navigation for the platform.
 * 
 * @example
 * // Basic sidebar navigation
 * const items = [
 *   { id: 'dashboard', icon: HomeIcon, label: '仪表盘', href: '/teacher/dashboard' },
 *   { id: 'analytics', icon: ChartIcon, label: '学情分析', href: '/teacher/analytics', badge: 3 },
 *   { id: 'courses', icon: BookIcon, label: '课程管理', href: '/teacher/courses' },
 *   { id: 'students', icon: UsersIcon, label: '学生管理', href: '/teacher/students' },
 * ];
 * <Sidebar items={items} activeId="dashboard" />
 * 
 * @example
 * // Collapsed sidebar (icons only)
 * <Sidebar items={items} activeId="dashboard" collapsed />
 * 
 * @example
 * // With click handler
 * <Sidebar 
 *   items={items} 
 *   activeId={currentTab}
 *   onItemClick={(id) => setCurrentTab(id)}
 * />
 */
export const Sidebar = forwardRef<HTMLElement, SidebarProps>(
  (
    {
      items,
      activeId,
      collapsed = false,
      onItemClick,
      onCollapseChange,
      className = '',
      ...rest
    },
    ref
  ) => {
    // Build sidebar classes based on props
    const sidebarClasses = [
      // Base positioning and layout
      'sidebar',
      'fixed top-0 left-0 h-full z-40',
      'flex flex-col',
      // Background and border
      'bg-white border-r border-gray-100',
      // Width based on collapsed state with smooth transition
      collapsed ? 'w-16' : 'w-60',
      // Transition for smooth collapse/expand
      'transition-all duration-200 ease-out',
      // Hide on mobile, show on desktop
      'hidden lg:flex',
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

    // Handle collapse toggle
    const handleCollapseToggle = () => {
      if (onCollapseChange) {
        onCollapseChange(!collapsed);
      }
    };

    return (
      <nav
        ref={ref}
        className={sidebarClasses}
        role="navigation"
        aria-label="Sidebar navigation"
        {...rest}
      >
        {/* Sidebar Header */}
        <div className={`
          flex items-center h-14 px-4 border-b border-gray-100
          ${collapsed ? 'justify-center' : 'justify-between'}
        `}>
          {!collapsed && (
            <span className="font-semibold text-gray-900 truncate">
              羽智课堂
            </span>
          )}
          <button
            type="button"
            onClick={handleCollapseToggle}
            className="flex items-center justify-center w-8 h-8 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary-500"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            <CollapseIcon className="w-4 h-4" collapsed={collapsed} />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 py-4 overflow-y-auto scrollbar-thin">
          <ul className="space-y-1 px-2" role="list">
            {items.map((item) => {
              const isActive = item.id === activeId;
              const Icon = item.icon;
              
              const itemClasses = [
                'sidebar-item',
                'group flex items-center gap-3',
                'w-full rounded-lg',
                'text-sm font-medium',
                'transition-all duration-150 ease-out',
                // Padding based on collapsed state
                collapsed ? 'px-0 py-3 justify-center' : 'px-3 py-2.5',
                // Active state
                isActive
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                // Focus styles
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500',
              ]
                .filter(Boolean)
                .join(' ');

              const iconClasses = [
                'sidebar-icon',
                'flex-shrink-0',
                collapsed ? 'w-6 h-6' : 'w-5 h-5',
                isActive ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-600',
                'transition-colors duration-150',
              ].join(' ');

              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className={itemClasses}
                    onClick={() => handleItemClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    aria-label={collapsed ? item.label : undefined}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className={iconClasses} aria-hidden="true" />
                    
                    {!collapsed && (
                      <span className="sidebar-label flex-1 truncate">
                        {item.label}
                      </span>
                    )}
                    
                    {/* Badge */}
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`
                          sidebar-badge
                          inline-flex items-center justify-center
                          min-w-[20px] h-5 px-1.5
                          text-xs font-medium
                          rounded-full
                          ${isActive 
                            ? 'bg-primary-500 text-white' 
                            : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
                          }
                          transition-colors duration-150
                          ${collapsed ? 'absolute top-1 right-1' : ''}
                        `}
                        aria-label={`${item.badge} notifications`}
                      >
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Sidebar Footer (optional collapse indicator) */}
        <div className="border-t border-gray-100 p-2">
          <div className={`
            flex items-center justify-center
            text-xs text-gray-400
            ${collapsed ? 'px-0' : 'px-2'}
          `}>
            {!collapsed && (
              <span className="truncate">© 2024 羽智课堂</span>
            )}
          </div>
        </div>
      </nav>
    );
  }
);

Sidebar.displayName = 'Sidebar';

/**
 * Collapse Icon Component
 * Animated chevron icon that rotates based on collapsed state
 */
const CollapseIcon: React.FC<{ className?: string; collapsed?: boolean }> = ({ 
  className = '', 
  collapsed = false 
}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`${className} transition-transform duration-200 ${collapsed ? 'rotate-180' : ''}`}
    aria-hidden="true"
  >
    <path d="M15 18l-6-6 6-6" />
  </svg>
);

export default Sidebar;
