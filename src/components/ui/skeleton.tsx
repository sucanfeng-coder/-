'use client';

import React, { forwardRef, HTMLAttributes } from 'react';

/**
 * Skeleton Component
 * 
 * A loading placeholder component that displays a shimmer animation.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.7 - Loading states: spinner, skeleton, and shimmer effects
 */

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Skeleton shape variant */
  variant?: 'text' | 'circular' | 'rectangular';
  /** Custom width (string like '100px' or '50%', or number in pixels) */
  width?: string | number;
  /** Custom height (string like '100px' or '50%', or number in pixels) */
  height?: string | number;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Convert width/height value to CSS string.
 * Numbers are treated as pixels, strings are used as-is.
 * 
 * @param value - The width or height value
 * @returns CSS-compatible string value
 */
const toCssValue = (value: string | number | undefined): string | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value === 'number') {
    return `${value}px`;
  }
  return value;
};

/**
 * Skeleton component with support for variants and custom dimensions.
 * Uses the shimmer animation from globals.css for a polished loading effect.
 * 
 * @example
 * // Text skeleton (default)
 * <Skeleton variant="text" width="100%" height={16} />
 * 
 * @example
 * // Circular skeleton (for avatars)
 * <Skeleton variant="circular" width={48} height={48} />
 * 
 * @example
 * // Rectangular skeleton (for images/cards)
 * <Skeleton variant="rectangular" width="100%" height={200} />
 * 
 * @example
 * // Simple usage with className
 * <Skeleton className="w-full h-4" />
 */
export const Skeleton = forwardRef<HTMLDivElement, SkeletonProps>(
  (
    {
      variant = 'text',
      width,
      height,
      className = '',
      style,
      ...rest
    },
    ref
  ) => {
    // Variant classes for different shapes
    const variantClasses: Record<NonNullable<SkeletonProps['variant']>, string> = {
      text: 'rounded',           // Slight rounded corners for text
      circular: 'rounded-full',  // Full rounded for circular shapes
      rectangular: 'rounded-lg', // Medium rounded for rectangular shapes
    };

    // Base skeleton class from globals.css (includes shimmer animation)
    const baseClasses = 'skeleton';

    // Combine all classes
    const skeletonClasses = [
      baseClasses,
      variantClasses[variant],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Build inline styles for custom dimensions
    const customStyle: React.CSSProperties = {
      ...style,
      width: toCssValue(width),
      height: toCssValue(height),
    };

    return (
      <div
        ref={ref}
        className={skeletonClasses}
        style={customStyle}
        role="presentation"
        aria-hidden="true"
        {...rest}
      />
    );
  }
);

Skeleton.displayName = 'Skeleton';

// ============================================
// Preset Skeleton Components
// These provide common skeleton patterns for quick use
// ============================================

/**
 * Card skeleton - A loading placeholder for card components
 */
export function CardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center space-x-4">
        <Skeleton variant="rectangular" width={48} height={48} className="rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" width="75%" height={16} />
          <Skeleton variant="text" width="50%" height={12} />
        </div>
      </div>
    </div>
  );
}

CardSkeleton.displayName = 'CardSkeleton';

/**
 * Video card skeleton - A loading placeholder for video card components
 */
export function VideoCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
      <Skeleton variant="rectangular" width="100%" className="aspect-video" />
      <div className="p-4 space-y-3">
        <Skeleton variant="text" width="80%" height={20} />
        <Skeleton variant="text" width="100%" height={12} />
        <div className="flex justify-between">
          <Skeleton variant="text" width={64} height={12} />
          <Skeleton variant="text" width={48} height={12} />
        </div>
      </div>
    </div>
  );
}

VideoCardSkeleton.displayName = 'VideoCardSkeleton';

/**
 * List item skeleton - A loading placeholder for list items
 */
export function ListItemSkeleton() {
  return (
    <div className="flex items-center p-4 bg-gray-50 rounded-xl">
      <Skeleton variant="rectangular" width={48} height={48} className="rounded-xl mr-4" />
      <div className="flex-1 space-y-2">
        <Skeleton variant="text" width="66%" height={16} />
        <Skeleton variant="text" width="33%" height={12} />
      </div>
      <Skeleton variant="rectangular" width={32} height={32} className="rounded-lg" />
    </div>
  );
}

ListItemSkeleton.displayName = 'ListItemSkeleton';

/**
 * Leaderboard skeleton - A loading placeholder for leaderboard lists
 */
export function LeaderboardSkeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="flex items-center p-4 bg-white rounded-xl border border-gray-100">
          <Skeleton variant="circular" width={32} height={32} className="mr-3" />
          <Skeleton variant="rectangular" width={40} height={40} className="rounded-xl mr-3" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width={96} height={16} />
            <Skeleton variant="text" width={64} height={12} />
          </div>
          <Skeleton variant="text" width={64} height={24} />
        </div>
      ))}
    </div>
  );
}

LeaderboardSkeleton.displayName = 'LeaderboardSkeleton';

/**
 * Stat card skeleton - A loading placeholder for statistic cards
 */
export function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton variant="text" width={64} height={12} />
          <Skeleton variant="text" width={80} height={32} />
        </div>
        <Skeleton variant="rectangular" width={40} height={40} className="rounded-xl" />
      </div>
    </div>
  );
}

StatCardSkeleton.displayName = 'StatCardSkeleton';

/**
 * Stats cards skeleton - A loading placeholder for multiple statistic cards
 */
export function StatsCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <Skeleton variant="text" width={80} height={16} />
              <Skeleton variant="text" width={96} height={32} />
            </div>
            <Skeleton variant="rectangular" width={48} height={48} className="rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

StatsCardsSkeleton.displayName = 'StatsCardsSkeleton';

/**
 * Student list skeleton - A loading placeholder for student lists
 */
export function StudentListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
          <div className="flex items-center space-x-4">
            <Skeleton variant="circular" width={40} height={40} />
            <div className="space-y-2">
              <Skeleton variant="text" width={96} height={16} />
              <Skeleton variant="text" width={128} height={12} />
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Skeleton variant="text" width={48} height={24} className="rounded-full" />
            <Skeleton variant="rectangular" width={32} height={32} className="rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

StudentListSkeleton.displayName = 'StudentListSkeleton';

export default Skeleton;
