import React from 'react';
import { render, screen } from '@testing-library/react';
import { Badge } from '../badge';

/**
 * Badge Component Tests
 * 
 * Tests for the Badge component covering:
 * - All variants (primary, success, warning, error, neutral)
 * - All sizes (sm, md)
 * - Children content rendering
 * - Accessibility attributes
 * 
 * @requirements 2.4 - Badge components for status indicators and labels
 */

describe('Badge Component', () => {
  // ============================================
  // Variant Tests
  // ============================================
  describe('Variants', () => {
    it('renders primary variant with correct classes', () => {
      render(
        <Badge variant="primary" size="md">
          Primary Badge
        </Badge>
      );
      const badge = screen.getByText(/primary badge/i);
      expect(badge).toHaveClass('badge');
      expect(badge).toHaveClass('badge-primary');
    });

    it('renders success variant with correct classes', () => {
      render(
        <Badge variant="success" size="md">
          Success Badge
        </Badge>
      );
      const badge = screen.getByText(/success badge/i);
      expect(badge).toHaveClass('badge');
      expect(badge).toHaveClass('badge-success');
    });

    it('renders warning variant with correct classes', () => {
      render(
        <Badge variant="warning" size="md">
          Warning Badge
        </Badge>
      );
      const badge = screen.getByText(/warning badge/i);
      expect(badge).toHaveClass('badge');
      expect(badge).toHaveClass('badge-warning');
    });

    it('renders error variant with correct classes', () => {
      render(
        <Badge variant="error" size="md">
          Error Badge
        </Badge>
      );
      const badge = screen.getByText(/error badge/i);
      expect(badge).toHaveClass('badge');
      expect(badge).toHaveClass('badge-error');
    });

    it('renders neutral variant with correct classes', () => {
      render(
        <Badge variant="neutral" size="md">
          Neutral Badge
        </Badge>
      );
      const badge = screen.getByText(/neutral badge/i);
      expect(badge).toHaveClass('badge');
      expect(badge).toHaveClass('badge-neutral');
    });
  });

  // ============================================
  // Size Tests
  // ============================================
  describe('Sizes', () => {
    it('renders small size with correct classes', () => {
      render(
        <Badge variant="primary" size="sm">
          Small Badge
        </Badge>
      );
      const badge = screen.getByText(/small badge/i);
      expect(badge).toHaveClass('badge-sm');
    });

    it('renders medium size with correct classes', () => {
      render(
        <Badge variant="primary" size="md">
          Medium Badge
        </Badge>
      );
      const badge = screen.getByText(/medium badge/i);
      expect(badge).toHaveClass('badge-md');
    });
  });

  // ============================================
  // Children Content Tests
  // ============================================
  describe('Children Content', () => {
    it('renders text children correctly', () => {
      render(
        <Badge variant="primary" size="md">
          Badge Text
        </Badge>
      );
      expect(screen.getByText('Badge Text')).toBeInTheDocument();
    });

    it('renders number children correctly', () => {
      render(
        <Badge variant="primary" size="md">
          {42}
        </Badge>
      );
      expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('renders element children correctly', () => {
      render(
        <Badge variant="primary" size="md">
          <span data-testid="child-element">Child Element</span>
        </Badge>
      );
      expect(screen.getByTestId('child-element')).toBeInTheDocument();
    });

    it('renders multiple children correctly', () => {
      render(
        <Badge variant="primary" size="md">
          <span>Icon</span>
          <span>Text</span>
        </Badge>
      );
      expect(screen.getByText('Icon')).toBeInTheDocument();
      expect(screen.getByText('Text')).toBeInTheDocument();
    });
  });

  // ============================================
  // Custom Class Tests
  // ============================================
  describe('Custom Classes', () => {
    it('applies custom className', () => {
      render(
        <Badge variant="primary" size="md" className="custom-class">
          Custom Badge
        </Badge>
      );
      const badge = screen.getByText(/custom badge/i);
      expect(badge).toHaveClass('custom-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(
        <Badge variant="success" size="sm" className="custom-class">
          Custom Badge
        </Badge>
      );
      const badge = screen.getByText(/custom badge/i);
      expect(badge).toHaveClass('badge');
      expect(badge).toHaveClass('badge-success');
      expect(badge).toHaveClass('badge-sm');
      expect(badge).toHaveClass('custom-class');
    });
  });

  // ============================================
  // Accessibility Tests
  // ============================================
  describe('Accessibility', () => {
    it('renders as a span element', () => {
      render(
        <Badge variant="primary" size="md">
          Accessible Badge
        </Badge>
      );
      const badge = screen.getByText(/accessible badge/i);
      expect(badge.tagName).toBe('SPAN');
    });

    it('forwards ref to span element', () => {
      const ref = React.createRef<HTMLSpanElement>();
      render(
        <Badge variant="primary" size="md" ref={ref}>
          Ref Badge
        </Badge>
      );
      expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    });

    it('passes additional props to span element', () => {
      render(
        <Badge 
          variant="primary" 
          size="md" 
          data-testid="custom-badge" 
          aria-label="Custom label"
        >
          Badge
        </Badge>
      );
      const badge = screen.getByTestId('custom-badge');
      expect(badge).toHaveAttribute('aria-label', 'Custom label');
    });

    it('supports role attribute for semantic meaning', () => {
      render(
        <Badge variant="success" size="md" role="status">
          Status Badge
        </Badge>
      );
      const badge = screen.getByRole('status');
      expect(badge).toBeInTheDocument();
    });
  });

  // ============================================
  // Combination Tests
  // ============================================
  describe('Variant and Size Combinations', () => {
    const variants: Array<'primary' | 'success' | 'warning' | 'error' | 'neutral'> = [
      'primary',
      'success',
      'warning',
      'error',
      'neutral',
    ];
    const sizes: Array<'sm' | 'md'> = ['sm', 'md'];

    variants.forEach((variant) => {
      sizes.forEach((size) => {
        it(`renders ${variant} variant with ${size} size correctly`, () => {
          render(
            <Badge variant={variant} size={size}>
              {`${variant}-${size}`}
            </Badge>
          );
          const badge = screen.getByText(`${variant}-${size}`);
          expect(badge).toHaveClass('badge');
          expect(badge).toHaveClass(`badge-${variant}`);
          expect(badge).toHaveClass(`badge-${size}`);
        });
      });
    });
  });
});
