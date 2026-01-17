/**
 * UI Component Library Index
 * 
 * Barrel export file for all UI components in the 羽智课堂 design system.
 * This file provides a centralized export point for better tree-shaking
 * and cleaner imports throughout the application.
 * 
 * @requirements 2.1-2.10 - Core Component Library
 */

// ============================================
// Button Component
// ============================================
export { Button } from './button';
export type { ButtonProps } from './button';

// ============================================
// Card Component
// ============================================
export { Card } from './card';
export type { CardProps } from './card';

// ============================================
// Input Component
// ============================================
export { Input } from './input';
export type { InputProps } from './input';

// ============================================
// Badge Component
// ============================================
export { Badge } from './badge';
export type { BadgeProps } from './badge';

// ============================================
// Avatar Component
// ============================================
export { Avatar } from './avatar';
export type { AvatarProps } from './avatar';

// ============================================
// Progress Components
// ============================================
export { ProgressBar, StepProgress, CircularProgress } from './progress';
export type { 
  ProgressBarProps, 
  StepProgressProps, 
  StepProgressStep,
  CircularProgressProps 
} from './progress';

// ============================================
// Skeleton Components
// ============================================
export { 
  Skeleton,
  CardSkeleton,
  VideoCardSkeleton,
  ListItemSkeleton,
  LeaderboardSkeleton,
  StatCardSkeleton,
  StatsCardsSkeleton,
  StudentListSkeleton,
} from './skeleton';
export type { SkeletonProps } from './skeleton';

// ============================================
// Modal Component
// ============================================
export { Modal } from './modal';
export type { ModalProps } from './modal';
