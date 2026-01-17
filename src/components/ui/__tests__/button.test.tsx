import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '../button';

/**
 * Button Component Tests
 * 
 * Tests for the Button component covering:
 * - All variants (primary, secondary, ghost, danger)
 * - All sizes (sm, md, lg)
 * - Disabled state
 * - Loading state
 * - Icon support
 * - Accessibility attributes
 * 
 * @requirements 2.1 - Button components with variants
 * @requirements 2.11 - Visible focus ring for accessibility
 * @requirements 2.12 - Reduced opacity and prevent interaction when disabled
 */

describe('Button Component', () => {
  // ============================================
  // Variant Tests
  // ============================================
  describe('Variants', () => {
    it('renders primary variant with correct classes', () => {
      render(
        <Button variant="primary" size="md">
          Primary Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /primary button/i });
      expect(button).toHaveClass('btn-primary');
    });

    it('renders secondary variant with correct classes', () => {
      render(
        <Button variant="secondary" size="md">
          Secondary Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /secondary button/i });
      expect(button).toHaveClass('btn-secondary');
    });

    it('renders ghost variant with correct classes', () => {
      render(
        <Button variant="ghost" size="md">
          Ghost Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /ghost button/i });
      expect(button).toHaveClass('btn-ghost');
    });

    it('renders danger variant with correct classes', () => {
      render(
        <Button variant="danger" size="md">
          Danger Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /danger button/i });
      expect(button).toHaveClass('btn-danger');
    });
  });

  // ============================================
  // Size Tests
  // ============================================
  describe('Sizes', () => {
    it('renders small size with correct classes', () => {
      render(
        <Button variant="primary" size="sm">
          Small Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /small button/i });
      expect(button).toHaveClass('btn-sm');
    });

    it('renders medium size with correct classes', () => {
      render(
        <Button variant="primary" size="md">
          Medium Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /medium button/i });
      expect(button).toHaveClass('btn-md');
    });

    it('renders large size with correct classes', () => {
      render(
        <Button variant="primary" size="lg">
          Large Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /large button/i });
      expect(button).toHaveClass('btn-lg');
    });
  });

  // ============================================
  // Disabled State Tests
  // ============================================
  describe('Disabled State', () => {
    it('renders disabled button with disabled attribute', () => {
      render(
        <Button variant="primary" size="md" disabled>
          Disabled Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /disabled button/i });
      expect(button).toBeDisabled();
    });

    it('has aria-disabled attribute when disabled', () => {
      render(
        <Button variant="primary" size="md" disabled>
          Disabled Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /disabled button/i });
      expect(button).toHaveAttribute('aria-disabled', 'true');
    });

    it('does not call onClick when disabled', () => {
      const handleClick = jest.fn();
      render(
        <Button variant="primary" size="md" disabled onClick={handleClick}>
          Disabled Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /disabled button/i });
      fireEvent.click(button);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  // ============================================
  // Loading State Tests
  // ============================================
  describe('Loading State', () => {
    it('renders loading spinner when loading', () => {
      render(
        <Button variant="primary" size="md" loading>
          Loading Button
        </Button>
      );
      const spinner = screen.getByRole('status', { name: /loading/i });
      expect(spinner).toBeInTheDocument();
    });

    it('has aria-busy attribute when loading', () => {
      render(
        <Button variant="primary" size="md" loading>
          Loading Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /loading button/i });
      expect(button).toHaveAttribute('aria-busy', 'true');
    });

    it('is disabled when loading', () => {
      render(
        <Button variant="primary" size="md" loading>
          Loading Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /loading button/i });
      expect(button).toBeDisabled();
    });

    it('does not call onClick when loading', () => {
      const handleClick = jest.fn();
      render(
        <Button variant="primary" size="md" loading onClick={handleClick}>
          Loading Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /loading button/i });
      fireEvent.click(button);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  // ============================================
  // Icon Tests
  // ============================================
  describe('Icon Support', () => {
    const TestIcon = () => <span data-testid="test-icon">★</span>;

    it('renders icon on the left by default', () => {
      render(
        <Button variant="primary" size="md" icon={<TestIcon />}>
          Button with Icon
        </Button>
      );
      const button = screen.getByRole('button', { name: /button with icon/i });
      const icon = screen.getByTestId('test-icon');
      
      // Icon should be before the text
      expect(button.firstChild).toContainElement(icon);
    });

    it('renders icon on the right when iconPosition is right', () => {
      render(
        <Button variant="primary" size="md" icon={<TestIcon />} iconPosition="right">
          Button with Icon
        </Button>
      );
      const button = screen.getByRole('button', { name: /button with icon/i });
      const icon = screen.getByTestId('test-icon');
      
      // Icon should be after the text
      expect(button.lastChild).toContainElement(icon);
    });

    it('shows spinner instead of icon when loading', () => {
      render(
        <Button variant="primary" size="md" icon={<TestIcon />} loading>
          Button with Icon
        </Button>
      );
      
      expect(screen.queryByTestId('test-icon')).not.toBeInTheDocument();
      expect(screen.getByRole('status', { name: /loading/i })).toBeInTheDocument();
    });
  });

  // ============================================
  // Full Width Tests
  // ============================================
  describe('Full Width', () => {
    it('applies full width class when fullWidth is true', () => {
      render(
        <Button variant="primary" size="md" fullWidth>
          Full Width Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /full width button/i });
      expect(button).toHaveClass('w-full');
    });

    it('does not apply full width class by default', () => {
      render(
        <Button variant="primary" size="md">
          Normal Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /normal button/i });
      expect(button).not.toHaveClass('w-full');
    });
  });

  // ============================================
  // Click Handler Tests
  // ============================================
  describe('Click Handler', () => {
    it('calls onClick when clicked', () => {
      const handleClick = jest.fn();
      render(
        <Button variant="primary" size="md" onClick={handleClick}>
          Clickable Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /clickable button/i });
      fireEvent.click(button);
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('passes event to onClick handler', () => {
      const handleClick = jest.fn();
      render(
        <Button variant="primary" size="md" onClick={handleClick}>
          Clickable Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /clickable button/i });
      fireEvent.click(button);
      expect(handleClick).toHaveBeenCalledWith(expect.any(Object));
    });
  });

  // ============================================
  // Accessibility Tests
  // ============================================
  describe('Accessibility', () => {
    it('has button role', () => {
      render(
        <Button variant="primary" size="md">
          Accessible Button
        </Button>
      );
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('defaults to type="button"', () => {
      render(
        <Button variant="primary" size="md">
          Button
        </Button>
      );
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('type', 'button');
    });

    it('allows type to be overridden', () => {
      render(
        <Button variant="primary" size="md" type="submit">
          Submit Button
        </Button>
      );
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('type', 'submit');
    });

    it('forwards ref to button element', () => {
      const ref = React.createRef<HTMLButtonElement>();
      render(
        <Button variant="primary" size="md" ref={ref}>
          Ref Button
        </Button>
      );
      expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    });

    it('passes additional props to button element', () => {
      render(
        <Button variant="primary" size="md" data-testid="custom-button" aria-label="Custom label">
          Button
        </Button>
      );
      const button = screen.getByTestId('custom-button');
      expect(button).toHaveAttribute('aria-label', 'Custom label');
    });
  });

  // ============================================
  // Custom Class Tests
  // ============================================
  describe('Custom Classes', () => {
    it('applies custom className', () => {
      render(
        <Button variant="primary" size="md" className="custom-class">
          Custom Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /custom button/i });
      expect(button).toHaveClass('custom-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(
        <Button variant="primary" size="md" className="custom-class">
          Custom Button
        </Button>
      );
      const button = screen.getByRole('button', { name: /custom button/i });
      expect(button).toHaveClass('btn');
      expect(button).toHaveClass('btn-primary');
      expect(button).toHaveClass('btn-md');
      expect(button).toHaveClass('custom-class');
    });
  });
});
