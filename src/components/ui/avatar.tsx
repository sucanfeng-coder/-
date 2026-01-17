'use client';

import React, { forwardRef, useState, ImgHTMLAttributes } from 'react';

/**
 * Avatar Component
 * 
 * A user avatar component that displays an image or fallback initials.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.10 - Avatar and UserInfo components for user representation
 */

export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt' | 'children'> {
  /** Image source URL */
  src?: string;
  /** User name for fallback initials and alt text */
  name?: string;
  /** Avatar size */
  size: 'sm' | 'md' | 'lg';
  /** Additional CSS classes */
  className?: string;
}

/**
 * Generate initials from a name string.
 * - For single word names, returns the first letter
 * - For multi-word names, returns first letter of first and last word
 * - For Chinese names, returns first 1-2 characters
 * 
 * @param name - The user's name
 * @returns Initials string (1-2 characters)
 */
const getInitials = (name: string): string => {
  if (!name || name.trim().length === 0) {
    return '?';
  }

  const trimmedName = name.trim();
  
  // Check if the name contains Chinese characters
  const hasChinese = /[\u4e00-\u9fa5]/.test(trimmedName);
  
  if (hasChinese) {
    // For Chinese names, return first 1-2 characters
    return trimmedName.slice(0, Math.min(2, trimmedName.length));
  }
  
  // For non-Chinese names, split by spaces
  const words = trimmedName.split(/\s+/).filter(word => word.length > 0);
  
  if (words.length === 1) {
    // Single word: return first letter uppercase
    return words[0].charAt(0).toUpperCase();
  }
  
  // Multiple words: return first letter of first and last word
  const firstInitial = words[0].charAt(0).toUpperCase();
  const lastInitial = words[words.length - 1].charAt(0).toUpperCase();
  
  return `${firstInitial}${lastInitial}`;
};

/**
 * Generate a consistent background color based on the name.
 * Uses a simple hash to ensure the same name always gets the same color.
 * 
 * @param name - The user's name
 * @returns Tailwind background color class
 */
const getBackgroundColor = (name: string): string => {
  const colors = [
    'bg-primary-100 text-primary-700',
    'bg-success-50 text-success-600',
    'bg-warning-50 text-warning-600',
    'bg-error-50 text-error-600',
    'bg-gray-100 text-gray-600',
    'bg-primary-50 text-primary-600',
  ];
  
  if (!name || name.trim().length === 0) {
    return colors[4]; // Default to gray
  }
  
  // Simple hash based on character codes
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = ((hash << 5) - hash) + name.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  const index = Math.abs(hash) % colors.length;
  return colors[index];
};

/**
 * Avatar component with support for image, fallback initials, and sizes.
 * 
 * @example
 * // Avatar with image
 * <Avatar src="/user.jpg" name="John Doe" size="md" />
 * 
 * @example
 * // Avatar with fallback initials
 * <Avatar name="John Doe" size="lg" />
 * 
 * @example
 * // Small avatar
 * <Avatar name="张三" size="sm" />
 */
export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      name = '',
      size,
      className = '',
      ...rest
    },
    ref
  ) => {
    const [imageError, setImageError] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);

    // Determine if we should show the image or fallback
    const showImage = src && !imageError;
    const showFallback = !showImage;

    // Size classes
    const sizeClasses: Record<AvatarProps['size'], string> = {
      sm: 'w-8 h-8 text-xs',
      md: 'w-10 h-10 text-sm',
      lg: 'w-12 h-12 text-base',
    };

    // Base avatar classes
    const baseClasses = `
      inline-flex items-center justify-center
      rounded-full
      overflow-hidden
      flex-shrink-0
      font-medium
      select-none
      transition-opacity duration-150
    `.trim().replace(/\s+/g, ' ');

    // Get fallback background color
    const fallbackColorClasses = getBackgroundColor(name);

    // Combine all classes
    const avatarClasses = [
      baseClasses,
      sizeClasses[size],
      showFallback ? fallbackColorClasses : 'bg-gray-100',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    // Handle image load error
    const handleImageError = () => {
      setImageError(true);
    };

    // Handle image load success
    const handleImageLoad = () => {
      setImageLoaded(true);
    };

    // Generate alt text
    const altText = name ? `${name}'s avatar` : 'User avatar';

    // Generate initials for fallback
    const initials = getInitials(name);

    return (
      <div
        ref={ref}
        className={avatarClasses}
        role="img"
        aria-label={altText}
        {...rest}
      >
        {showImage && (
          <img
            src={src}
            alt={altText}
            className={`
              w-full h-full object-cover
              transition-opacity duration-150
              ${imageLoaded ? 'opacity-100' : 'opacity-0'}
            `.trim().replace(/\s+/g, ' ')}
            onError={handleImageError}
            onLoad={handleImageLoad}
          />
        )}
        {showFallback && (
          <span aria-hidden="true">
            {initials}
          </span>
        )}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';

export default Avatar;
