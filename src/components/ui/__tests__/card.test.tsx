import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Card } from '../card';

/**
 * Card Component Tests
 * 
 * Tests for the Card component covering:
 * - All variants (default, interactive, highlight, outline)
 * - All padding options (none, sm, md, lg)
 * - Click handler for interactive variant
 * - Keyboard accessibility
 * - Accessibility attributes
 * 
 * @requirements 2.2 - Card components with variants: default, interactive, highlight, outline
 * @requirements 2.11 - Visible focus ring for accessibility
 */

describe('Card Component', () => {
  // ============================================
  // Variant Tests
  // ============================================
  describe('Variants', () => {
    it('renders default variant with correct classes', () => {
      render(
        <Card variant="default" data-testid="card">
          Default Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card');
    });

    it('renders interactive variant with correct classes', () => {
      render(
        <Card variant="interactive" data-testid="card">
          Interactive Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card-interactive');
    });

    it('renders highlight variant with correct classes', () => {
      render(
        <Card variant="highlight" data-testid="card">
          Highlight Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card-highlight');
    });

    it('renders outline variant with correct classes', () => {
      render(
        <Card variant="outline" data-testid="card">
          Outline Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card-outline');
    });
  });

  // ============================================
  // Padding Tests
  // ============================================
  describe('Padding', () => {
    it('renders with no padding when padding is none', () => {
      render(
        <Card variant="default" padding="none" data-testid="card">
          No Padding Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card-p-none');
    });

    it('renders with small padding when padding is sm', () => {
      render(
        <Card variant="default" padding="sm" data-testid="card">
          Small Padding Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card-p-sm');
    });

    it('renders with medium padding by default', () => {
      render(
        <Card variant="default" data-testid="card">
          Default Padding Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card-p-md');
    });

    it('renders with medium padding when padding is md', () => {
      render(
        <Card variant="default" padding="md" data-testid="card">
          Medium Padding Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card-p-md');
    });

    it('renders with large padding when padding is lg', () => {
      render(
        <Card variant="default" padding="lg" data-testid="card">
          Large Padding Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card-p-lg');
    });
  });

  // ============================================
  // Click Handler Tests
  // ============================================
  describe('Click Handler', () => {
    it('calls onClick when interactive card is clicked', () => {
      const handleClick = jest.fn();
      render(
        <Card variant="interactive" onClick={handleClick} data-testid="card">
          Clickable Card
        </Card>
      );
      const card = screen.getByTestId('card');
      fireEvent.click(card);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('does not add button role to non-interactive variants with onClick', () => {
      const handleClick = jest.fn();
      render(
        <Card variant="default" onClick={handleClick} data-testid="card">
          Default Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).not.toHaveAttribute('role', 'button');
    });

    it('adds button role to interactive variant with onClick', () => {
      const handleClick = jest.fn();
      render(
        <Card variant="interactive" onClick={handleClick} data-testid="card">
          Interactive Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveAttribute('role', 'button');
    });

    it('does not add button role to interactive variant without onClick', () => {
      render(
        <Card variant="interactive" data-testid="card">
          Interactive Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).not.toHaveAttribute('role', 'button');
    });
  });

  // ============================================
  // Keyboard Accessibility Tests
  // ============================================
  describe('Keyboard Accessibility', () => {
    it('triggers onClick when Enter key is pressed on interactive card', () => {
      const handleClick = jest.fn();
      render(
        <Card variant="interactive" onClick={handleClick} data-testid="card">
          Interactive Card
        </Card>
      );
      const card = screen.getByTestId('card');
      fireEvent.keyDown(card, { key: 'Enter' });
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('triggers onClick when Space key is pressed on interactive card', () => {
      const handleClick = jest.fn();
      render(
        <Card variant="interactive" onClick={handleClick} data-testid="card">
          Interactive Card
        </Card>
      );
      const card = screen.getByTestId('card');
      fireEvent.keyDown(card, { key: ' ' });
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('does not trigger onClick for other keys', () => {
      const handleClick = jest.fn();
      render(
        <Card variant="interactive" onClick={handleClick} data-testid="card">
          Interactive Card
        </Card>
      );
      const card = screen.getByTestId('card');
      fireEvent.keyDown(card, { key: 'Tab' });
      fireEvent.keyDown(card, { key: 'Escape' });
      fireEvent.keyDown(card, { key: 'a' });
      expect(handleClick).not.toHaveBeenCalled();
    });

    it('has tabIndex 0 for interactive card with onClick', () => {
      const handleClick = jest.fn();
      render(
        <Card variant="interactive" onClick={handleClick} data-testid="card">
          Interactive Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveAttribute('tabIndex', '0');
    });

    it('does not have tabIndex for non-interactive cards', () => {
      render(
        <Card variant="default" data-testid="card">
          Default Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).not.toHaveAttribute('tabIndex');
    });
  });

  // ============================================
  // Children Rendering Tests
  // ============================================
  describe('Children Rendering', () => {
    it('renders children content', () => {
      render(
        <Card variant="default">
          <p>Card content</p>
        </Card>
      );
      expect(screen.getByText('Card content')).toBeInTheDocument();
    });

    it('renders multiple children', () => {
      render(
        <Card variant="default">
          <h2>Title</h2>
          <p>Description</p>
          <button>Action</button>
        </Card>
      );
      expect(screen.getByText('Title')).toBeInTheDocument();
      expect(screen.getByText('Description')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
    });

    it('renders nested components', () => {
      render(
        <Card variant="default">
          <div data-testid="nested">
            <span>Nested content</span>
          </div>
        </Card>
      );
      expect(screen.getByTestId('nested')).toBeInTheDocument();
      expect(screen.getByText('Nested content')).toBeInTheDocument();
    });
  });

  // ============================================
  // Custom Class Tests
  // ============================================
  describe('Custom Classes', () => {
    it('applies custom className', () => {
      render(
        <Card variant="default" className="custom-class" data-testid="card">
          Custom Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('custom-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(
        <Card variant="default" padding="lg" className="custom-class" data-testid="card">
          Custom Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveClass('card');
      expect(card).toHaveClass('card-p-lg');
      expect(card).toHaveClass('custom-class');
    });
  });

  // ============================================
  // Ref Forwarding Tests
  // ============================================
  describe('Ref Forwarding', () => {
    it('forwards ref to div element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(
        <Card variant="default" ref={ref}>
          Ref Card
        </Card>
      );
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  // ============================================
  // Additional Props Tests
  // ============================================
  describe('Additional Props', () => {
    it('passes additional props to div element', () => {
      render(
        <Card variant="default" data-testid="custom-card" aria-label="Custom label">
          Card
        </Card>
      );
      const card = screen.getByTestId('custom-card');
      expect(card).toHaveAttribute('aria-label', 'Custom label');
    });

    it('supports id attribute', () => {
      render(
        <Card variant="default" id="my-card" data-testid="card">
          Card
        </Card>
      );
      const card = screen.getByTestId('card');
      expect(card).toHaveAttribute('id', 'my-card');
    });
  });

  // ============================================
  // Combination Tests
  // ============================================
  describe('Variant and Padding Combinations', () => {
    const variants: Array<'default' | 'interactive' | 'highlight' | 'outline'> = [
      'default',
      'interactive',
      'highlight',
      'outline',
    ];
    const paddings: Array<'none' | 'sm' | 'md' | 'lg'> = ['none', 'sm', 'md', 'lg'];

    variants.forEach((variant) => {
      paddings.forEach((padding) => {
        it(`renders ${variant} variant with ${padding} padding correctly`, () => {
          const variantClass = variant === 'default' ? 'card' : `card-${variant}`;
          render(
            <Card variant={variant} padding={padding} data-testid="card">
              Test Card
            </Card>
          );
          const card = screen.getByTestId('card');
          expect(card).toHaveClass(variantClass);
          expect(card).toHaveClass(`card-p-${padding}`);
        });
      });
    });
  });
});
