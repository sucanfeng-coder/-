'use client';

import React, { forwardRef, HTMLAttributes } from 'react';

/**
 * Progress Components
 * 
 * A set of progress indicator components including linear bar, step dots, and circular progress.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.6 - Progress indicators: linear bar, circular, and step dots
 */

// ============================================
// ProgressBar - Linear Progress Bar
// ============================================

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Progress value from 0 to 100 */
  value: number;
  /** Progress bar size */
  size: 'sm' | 'md';
  /** Progress bar color */
  color?: 'primary' | 'success' | 'warning';
  /** Whether to show the percentage label */
  showLabel?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Linear progress bar component.
 * 
 * @example
 * // Basic progress bar
 * <ProgressBar value={50} size="md" />
 * 
 * @example
 * // Progress bar with label
 * <ProgressBar value={75} size="md" color="success" showLabel />
 */
export const ProgressBar = forwardRef<HTMLDivElement, ProgressBarProps>(
  (
    {
      value,
      size,
      color = 'primary',
      showLabel = false,
      className = '',
      ...rest
    },
    ref
  ) => {
    // Clamp value between 0 and 100
    const clampedValue = Math.min(100, Math.max(0, value));

    // Size classes mapping to globals.css
    const sizeClasses: Record<ProgressBarProps['size'], string> = {
      sm: 'progress-sm',
      md: 'progress-md',
    };

    // Color classes mapping to globals.css
    const colorClasses: Record<NonNullable<ProgressBarProps['color']>, string> = {
      primary: 'progress-primary',
      success: 'progress-success',
      warning: 'progress-warning',
    };

    // Combine container classes
    const containerClasses = [
      'progress-bar',
      sizeClasses[size],
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Combine fill classes
    const fillClasses = [
      'progress-fill',
      colorClasses[color],
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={showLabel ? 'flex items-center gap-3' : ''}>
        <div
          ref={ref}
          className={containerClasses}
          role="progressbar"
          aria-valuenow={clampedValue}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progress: ${clampedValue}%`}
          {...rest}
        >
          <div
            className={fillClasses}
            style={{ width: `${clampedValue}%` }}
          />
        </div>
        {showLabel && (
          <span className="text-sm text-gray-600 font-medium tabular-nums min-w-[3ch]">
            {Math.round(clampedValue)}%
          </span>
        )}
      </div>
    );
  }
);

ProgressBar.displayName = 'ProgressBar';

// ============================================
// StepProgress - Step Dots Progress
// ============================================

export interface StepProgressStep {
  /** Unique identifier for the step */
  id: string;
  /** Optional label for the step */
  label?: string;
}

export interface StepProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Array of steps */
  steps: StepProgressStep[];
  /** Current active step index (0-based) */
  currentStep: number;
  /** Array of completed step indices */
  completedSteps: number[];
  /** Additional CSS classes */
  className?: string;
}

/**
 * Step progress component with dots.
 * 
 * @example
 * // Basic step progress
 * <StepProgress
 *   steps={[{ id: '1' }, { id: '2' }, { id: '3' }]}
 *   currentStep={1}
 *   completedSteps={[0]}
 * />
 * 
 * @example
 * // Step progress with labels
 * <StepProgress
 *   steps={[
 *     { id: '1', label: 'Step 1' },
 *     { id: '2', label: 'Step 2' },
 *     { id: '3', label: 'Step 3' },
 *   ]}
 *   currentStep={1}
 *   completedSteps={[0]}
 * />
 */
export const StepProgress = forwardRef<HTMLDivElement, StepProgressProps>(
  (
    {
      steps,
      currentStep,
      completedSteps,
      className = '',
      ...rest
    },
    ref
  ) => {
    // Determine the state of each step
    const getStepState = (index: number): 'completed' | 'current' | 'pending' => {
      if (completedSteps.includes(index)) {
        return 'completed';
      }
      if (index === currentStep) {
        return 'current';
      }
      return 'pending';
    };

    // Get dot class based on state
    const getDotClass = (state: 'completed' | 'current' | 'pending'): string => {
      const stateClasses: Record<typeof state, string> = {
        completed: 'progress-dot progress-dot-completed',
        current: 'progress-dot progress-dot-current',
        pending: 'progress-dot progress-dot-pending',
      };
      return stateClasses[state];
    };

    // Get connector class based on whether the step before it is completed
    const getConnectorClass = (index: number): string => {
      const isCompleted = completedSteps.includes(index);
      return isCompleted ? 'progress-connector progress-connector-completed' : 'progress-connector';
    };

    // Container classes
    const containerClasses = [
      'progress-dots',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Check if any step has a label
    const hasLabels = steps.some(step => step.label);

    return (
      <div
        ref={ref}
        className={containerClasses}
        role="progressbar"
        aria-valuenow={currentStep + 1}
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-label={`Step ${currentStep + 1} of ${steps.length}`}
        {...rest}
      >
        {steps.map((step, index) => {
          const state = getStepState(index);
          const isLast = index === steps.length - 1;

          return (
            <React.Fragment key={step.id}>
              <div className="flex flex-col items-center gap-1">
                <div
                  className={getDotClass(state)}
                  aria-label={`Step ${index + 1}${step.label ? `: ${step.label}` : ''} - ${state}`}
                />
                {hasLabels && step.label && (
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    {step.label}
                  </span>
                )}
              </div>
              {!isLast && (
                <div className={getConnectorClass(index)} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  }
);

StepProgress.displayName = 'StepProgress';

// ============================================
// CircularProgress - Circular Progress
// ============================================

export interface CircularProgressProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Progress value from 0 to 100 */
  value: number;
  /** Circular progress size */
  size: 'sm' | 'md' | 'lg';
  /** Stroke width in pixels */
  strokeWidth?: number;
  /** Whether to show the percentage value in the center */
  showValue?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Circular progress component using SVG.
 * 
 * @example
 * // Basic circular progress
 * <CircularProgress value={50} size="md" />
 * 
 * @example
 * // Circular progress with value displayed
 * <CircularProgress value={75} size="lg" showValue />
 * 
 * @example
 * // Custom stroke width
 * <CircularProgress value={60} size="md" strokeWidth={4} />
 */
export const CircularProgress = forwardRef<HTMLDivElement, CircularProgressProps>(
  (
    {
      value,
      size,
      strokeWidth,
      showValue = false,
      className = '',
      ...rest
    },
    ref
  ) => {
    // Clamp value between 0 and 100
    const clampedValue = Math.min(100, Math.max(0, value));

    // Size configurations
    const sizeConfig: Record<CircularProgressProps['size'], { dimension: number; defaultStroke: number; fontSize: string }> = {
      sm: { dimension: 32, defaultStroke: 3, fontSize: 'text-xs' },
      md: { dimension: 48, defaultStroke: 4, fontSize: 'text-sm' },
      lg: { dimension: 64, defaultStroke: 5, fontSize: 'text-base' },
    };

    const config = sizeConfig[size];
    const actualStrokeWidth = strokeWidth ?? config.defaultStroke;
    const radius = (config.dimension - actualStrokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (clampedValue / 100) * circumference;

    // Container classes
    const containerClasses = [
      'relative inline-flex items-center justify-center',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        ref={ref}
        className={containerClasses}
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progress: ${clampedValue}%`}
        style={{ width: config.dimension, height: config.dimension }}
        {...rest}
      >
        <svg
          className="transform -rotate-90"
          width={config.dimension}
          height={config.dimension}
        >
          {/* Background circle */}
          <circle
            cx={config.dimension / 2}
            cy={config.dimension / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={actualStrokeWidth}
            className="text-gray-100"
          />
          {/* Progress circle */}
          <circle
            cx={config.dimension / 2}
            cy={config.dimension / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={actualStrokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="text-primary-500 transition-all duration-300 ease-out"
          />
        </svg>
        {showValue && (
          <span
            className={`absolute inset-0 flex items-center justify-center font-medium text-gray-700 tabular-nums ${config.fontSize}`}
          >
            {Math.round(clampedValue)}%
          </span>
        )}
      </div>
    );
  }
);

CircularProgress.displayName = 'CircularProgress';

// Export all components
export default {
  ProgressBar,
  StepProgress,
  CircularProgress,
};
