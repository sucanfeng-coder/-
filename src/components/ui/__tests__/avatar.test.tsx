import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Avatar } from '../avatar';

/**
 * Avatar Component Tests
 * 
 * Tests for the Avatar component covering:
 * - All sizes (sm, md, lg)
 * - Image rendering and error handling
 * - Fallback initials generation
 * - Accessibility attributes
 * 
 * @requirements 2.10 - Avatar and UserInfo components for user representation
 */

describe('Avatar Component', () => {
  // ============================================
  // Size Tests
  // ============================================
  describe('Sizes', () => {
    it('renders small size with correct classes', () => {
      render(<Avatar name="John Doe" size="sm" />);
      const avatar = screen.getByRole('img', { name: /john doe's avatar/i });
      expect(avatar).toHaveClass('w-8', 'h-8', 'text-xs');
    });

    it('renders medium size with correct classes', () => {
      render(<Avatar name="John Doe" size="md" />);
      const avatar = screen.getByRole('img', { name: /john doe's avatar/i });
      expect(avatar).toHaveClass('w-10', 'h-10', 'text-sm');
    });

    it('renders large size with correct classes', () => {
      render(<Avatar name="John Doe" size="lg" />);
      const avatar = screen.getByRole('img', { name: /john doe's avatar/i });
      expect(avatar).toHaveClass('w-12', 'h-12', 'text-base');
    });
  });

  // ============================================
  // Fallback Initials Tests
  // ============================================
  describe('Fallback Initials', () => {
    it('displays first letter for single word name', () => {
      render(<Avatar name="John" size="md" />);
      expect(screen.getByText('J')).toBeInTheDocument();
    });

    it('displays first and last initials for multi-word name', () => {
      render(<Avatar name="John Doe" size="md" />);
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('displays first and last initials for three-word name', () => {
      render(<Avatar name="John Michael Doe" size="md" />);
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('displays first 1-2 characters for Chinese name', () => {
      render(<Avatar name="张三" size="md" />);
      expect(screen.getByText('张三')).toBeInTheDocument();
    });

    it('displays single character for single Chinese character name', () => {
      render(<Avatar name="张" size="md" />);
      expect(screen.getByText('张')).toBeInTheDocument();
    });

    it('displays question mark for empty name', () => {
      render(<Avatar name="" size="md" />);
      expect(screen.getByText('?')).toBeInTheDocument();
    });

    it('displays question mark for whitespace-only name', () => {
      render(<Avatar name="   " size="md" />);
      expect(screen.getByText('?')).toBeInTheDocument();
    });

    it('displays question mark when no name provided', () => {
      render(<Avatar size="md" />);
      expect(screen.getByText('?')).toBeInTheDocument();
    });

    it('handles names with extra whitespace', () => {
      render(<Avatar name="  John   Doe  " size="md" />);
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('converts initials to uppercase', () => {
      render(<Avatar name="john doe" size="md" />);
      expect(screen.getByText('JD')).toBeInTheDocument();
    });
  });

  // ============================================
  // Image Tests
  // ============================================
  describe('Image Rendering', () => {
    it('renders image when src is provided', () => {
      render(<Avatar src="/test-avatar.jpg" name="John Doe" size="md" />);
      const img = screen.getByAltText("John Doe's avatar");
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute('src', '/test-avatar.jpg');
    });

    it('shows fallback when image fails to load', () => {
      render(<Avatar src="/invalid-image.jpg" name="John Doe" size="md" />);
      const img = screen.getByAltText("John Doe's avatar");
      
      // Simulate image error
      fireEvent.error(img);
      
      // Should now show fallback initials
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('does not show fallback when image loads successfully', () => {
      render(<Avatar src="/valid-image.jpg" name="John Doe" size="md" />);
      const img = screen.getByAltText("John Doe's avatar");
      
      // Simulate image load
      fireEvent.load(img);
      
      // Should not show fallback initials (image is visible)
      expect(screen.queryByText('JD')).not.toBeInTheDocument();
    });

    it('shows fallback when no src is provided', () => {
      render(<Avatar name="John Doe" size="md" />);
      expect(screen.getByText('JD')).toBeInTheDocument();
    });
  });

  // ============================================
  // Accessibility Tests
  // ============================================
  describe('Accessibility', () => {
    it('has role="img" attribute', () => {
      render(<Avatar name="John Doe" size="md" />);
      expect(screen.getByRole('img')).toBeInTheDocument();
    });

    it('has correct aria-label with name', () => {
      render(<Avatar name="John Doe" size="md" />);
      expect(screen.getByRole('img', { name: "John Doe's avatar" })).toBeInTheDocument();
    });

    it('has default aria-label when no name provided', () => {
      render(<Avatar size="md" />);
      expect(screen.getByRole('img', { name: 'User avatar' })).toBeInTheDocument();
    });

    it('image has correct alt text', () => {
      render(<Avatar src="/test.jpg" name="John Doe" size="md" />);
      const img = screen.getByAltText("John Doe's avatar");
      expect(img).toHaveAttribute('alt', "John Doe's avatar");
    });

    it('fallback initials are hidden from screen readers', () => {
      render(<Avatar name="John Doe" size="md" />);
      const initialsSpan = screen.getByText('JD');
      expect(initialsSpan).toHaveAttribute('aria-hidden', 'true');
    });

    it('forwards ref to container element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Avatar name="John Doe" size="md" ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  // ============================================
  // Custom Class Tests
  // ============================================
  describe('Custom Classes', () => {
    it('applies custom className', () => {
      render(<Avatar name="John Doe" size="md" className="custom-class" />);
      const avatar = screen.getByRole('img', { name: /john doe's avatar/i });
      expect(avatar).toHaveClass('custom-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(<Avatar name="John Doe" size="md" className="custom-class" />);
      const avatar = screen.getByRole('img', { name: /john doe's avatar/i });
      expect(avatar).toHaveClass('rounded-full');
      expect(avatar).toHaveClass('custom-class');
    });
  });

  // ============================================
  // Background Color Tests
  // ============================================
  describe('Background Color', () => {
    it('generates consistent background color for same name', () => {
      const { rerender } = render(<Avatar name="John Doe" size="md" />);
      const avatar1 = screen.getByRole('img', { name: /john doe's avatar/i });
      const classes1 = avatar1.className;

      rerender(<Avatar name="John Doe" size="md" />);
      const avatar2 = screen.getByRole('img', { name: /john doe's avatar/i });
      const classes2 = avatar2.className;

      expect(classes1).toBe(classes2);
    });

    it('may generate different background colors for different names', () => {
      const { rerender } = render(<Avatar name="John Doe" size="md" />);
      const avatar1Classes = screen.getByRole('img', { name: /john doe's avatar/i }).className;

      rerender(<Avatar name="Jane Smith" size="md" />);
      const avatar2Classes = screen.getByRole('img', { name: /jane smith's avatar/i }).className;

      // Different names may have different colors (not guaranteed, but likely)
      // This test just ensures no errors occur
      expect(avatar1Classes).toBeDefined();
      expect(avatar2Classes).toBeDefined();
    });
  });

  // ============================================
  // Size and Name Combination Tests
  // ============================================
  describe('Size and Name Combinations', () => {
    const sizes: Array<'sm' | 'md' | 'lg'> = ['sm', 'md', 'lg'];
    const names = ['John', 'John Doe', '张三', ''];

    sizes.forEach((size) => {
      names.forEach((name) => {
        it(`renders ${size} size with name "${name || '(empty)'}" correctly`, () => {
          render(<Avatar name={name} size={size} />);
          const avatar = screen.getByRole('img');
          expect(avatar).toBeInTheDocument();
        });
      });
    });
  });
});
