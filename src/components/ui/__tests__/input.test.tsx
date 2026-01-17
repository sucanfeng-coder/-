import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from '../input';

/**
 * Input Component Tests
 * 
 * Tests for the Input component covering:
 * - All types (text, email, password, number, search)
 * - All sizes (sm, md, lg)
 * - Error state with error message
 * - Disabled state
 * - Icon prefix support
 * - Accessibility attributes
 * 
 * @requirements 2.3 - Input components with states: default, focus, error, and disabled
 * @requirements 2.11 - Visible focus ring for accessibility
 * @requirements 2.12 - Reduced opacity and prevent interaction when disabled
 * @requirements 9.5 - Include appropriate ARIA labels for screen readers
 * @requirements 9.6 - Error state SHALL not rely solely on color
 * @requirements 9.8 - Form inputs have associated labels
 */

describe('Input Component', () => {
  // ============================================
  // Type Tests
  // ============================================
  describe('Types', () => {
    it('renders text type by default', () => {
      render(<Input aria-label="Text input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'text');
    });

    it('renders email type', () => {
      render(<Input type="email" aria-label="Email input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'email');
    });

    it('renders password type', () => {
      render(<Input type="password" aria-label="Password input" />);
      // Password inputs don't have textbox role
      const input = document.querySelector('input[type="password"]');
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'password');
    });

    it('renders number type', () => {
      render(<Input type="number" aria-label="Number input" />);
      const input = screen.getByRole('spinbutton');
      expect(input).toHaveAttribute('type', 'number');
    });

    it('renders search type', () => {
      render(<Input type="search" aria-label="Search input" />);
      const input = screen.getByRole('searchbox');
      expect(input).toHaveAttribute('type', 'search');
    });
  });

  // ============================================
  // Size Tests
  // ============================================
  describe('Sizes', () => {
    it('renders medium size by default', () => {
      render(<Input aria-label="Default size input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('input-md');
    });

    it('renders small size with correct classes', () => {
      render(<Input size="sm" aria-label="Small input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('input-sm');
    });

    it('renders medium size with correct classes', () => {
      render(<Input size="md" aria-label="Medium input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('input-md');
    });

    it('renders large size with correct classes', () => {
      render(<Input size="lg" aria-label="Large input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('input-lg');
    });
  });

  // ============================================
  // Placeholder Tests
  // ============================================
  describe('Placeholder', () => {
    it('renders placeholder text', () => {
      render(<Input placeholder="Enter your name" aria-label="Name input" />);
      const input = screen.getByPlaceholderText('Enter your name');
      expect(input).toBeInTheDocument();
    });

    it('renders without placeholder when not provided', () => {
      render(<Input aria-label="No placeholder input" />);
      const input = screen.getByRole('textbox');
      expect(input).not.toHaveAttribute('placeholder');
    });
  });

  // ============================================
  // Value Tests
  // ============================================
  describe('Value', () => {
    it('renders with initial value', () => {
      render(<Input value="Initial value" aria-label="Value input" onChange={() => {}} />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveValue('Initial value');
    });

    it('calls onChange with new value when input changes', () => {
      const handleChange = jest.fn();
      render(<Input aria-label="Change input" onChange={handleChange} />);
      const input = screen.getByRole('textbox');
      
      fireEvent.change(input, { target: { value: 'New value' } });
      
      expect(handleChange).toHaveBeenCalledWith('New value');
    });
  });

  // ============================================
  // Disabled State Tests
  // ============================================
  describe('Disabled State', () => {
    it('renders disabled input with disabled attribute', () => {
      render(<Input disabled aria-label="Disabled input" />);
      const input = screen.getByRole('textbox');
      expect(input).toBeDisabled();
    });

    it('prevents user interaction when disabled', () => {
      render(<Input disabled aria-label="Disabled input" />);
      const input = screen.getByRole('textbox');
      
      // Disabled inputs should have the disabled attribute
      expect(input).toBeDisabled();
      // The input should have the base input class which includes disabled styles
      expect(input).toHaveClass('input');
    });
  });

  // ============================================
  // Error State Tests
  // ============================================
  describe('Error State', () => {
    it('applies error class when error is true', () => {
      render(<Input error aria-label="Error input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('input-error');
    });

    it('has aria-invalid attribute when error is true', () => {
      render(<Input error aria-label="Error input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });

    it('displays error message when provided', () => {
      render(<Input error errorMessage="This field is required" aria-label="Error input" />);
      const errorMessage = screen.getByRole('alert');
      expect(errorMessage).toHaveTextContent('This field is required');
    });

    it('associates error message with input via aria-describedby', () => {
      render(<Input error errorMessage="Invalid email" aria-label="Email input" id="email-input" />);
      const input = screen.getByRole('textbox');
      const errorMessage = screen.getByRole('alert');
      
      expect(input).toHaveAttribute('aria-describedby', 'email-input-error');
      expect(errorMessage).toHaveAttribute('id', 'email-input-error');
    });

    it('displays error icon when error is true (non-color error indication)', () => {
      render(<Input error aria-label="Error input" />);
      // Error icon should be present (aria-hidden)
      const errorIcon = document.querySelector('svg[aria-hidden="true"]');
      expect(errorIcon).toBeInTheDocument();
    });

    it('does not display error message when error is false', () => {
      render(<Input errorMessage="This should not show" aria-label="Normal input" />);
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  // ============================================
  // Icon Prefix Tests
  // ============================================
  describe('Icon Prefix', () => {
    const TestIcon = () => <span data-testid="test-icon">🔍</span>;

    it('renders icon prefix', () => {
      render(<Input icon={<TestIcon />} aria-label="Input with icon" />);
      const icon = screen.getByTestId('test-icon');
      expect(icon).toBeInTheDocument();
    });

    it('applies padding class when icon is present', () => {
      render(<Input icon={<TestIcon />} aria-label="Input with icon" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('pl-10');
    });

    it('does not apply icon padding when no icon', () => {
      render(<Input aria-label="Input without icon" />);
      const input = screen.getByRole('textbox');
      expect(input).not.toHaveClass('pl-10');
    });

    it('icon container is not interactive (pointer-events-none)', () => {
      render(<Input icon={<TestIcon />} aria-label="Input with icon" />);
      // Find the icon wrapper that has pointer-events-none
      const iconElement = screen.getByTestId('test-icon');
      // Navigate up to find the container with pointer-events-none
      const iconContainer = iconElement.closest('[aria-hidden="true"]');
      expect(iconContainer).toHaveClass('pointer-events-none');
    });
  });

  // ============================================
  // Accessibility Tests
  // ============================================
  describe('Accessibility', () => {
    it('supports aria-label', () => {
      render(<Input aria-label="Custom label" />);
      const input = screen.getByRole('textbox', { name: 'Custom label' });
      expect(input).toBeInTheDocument();
    });

    it('supports aria-labelledby', () => {
      render(
        <>
          <label id="my-label">My Label</label>
          <Input aria-labelledby="my-label" />
        </>
      );
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('aria-labelledby', 'my-label');
    });

    it('generates unique id when not provided', () => {
      render(<Input aria-label="Auto ID input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('id');
      expect(input.id).toBeTruthy();
    });

    it('uses provided id', () => {
      render(<Input id="custom-id" aria-label="Custom ID input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('id', 'custom-id');
    });

    it('forwards ref to input element', () => {
      const ref = React.createRef<HTMLInputElement>();
      render(<Input ref={ref} aria-label="Ref input" />);
      expect(ref.current).toBeInstanceOf(HTMLInputElement);
    });

    it('passes additional props to input element', () => {
      render(
        <Input
          aria-label="Custom props input"
          data-testid="custom-input"
          autoComplete="off"
        />
      );
      const input = screen.getByTestId('custom-input');
      expect(input).toHaveAttribute('autocomplete', 'off');
    });
  });

  // ============================================
  // Base Classes Tests
  // ============================================
  describe('Base Classes', () => {
    it('applies base input class', () => {
      render(<Input aria-label="Base class input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('input');
    });

    it('applies custom className', () => {
      render(<Input className="custom-class" aria-label="Custom class input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('custom-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(<Input className="custom-class" size="md" aria-label="Combined classes input" />);
      const input = screen.getByRole('textbox');
      expect(input).toHaveClass('input');
      expect(input).toHaveClass('input-md');
      expect(input).toHaveClass('custom-class');
    });
  });

  // ============================================
  // Combined States Tests
  // ============================================
  describe('Combined States', () => {
    it('renders with icon and error state', () => {
      const TestIcon = () => <span data-testid="test-icon">🔍</span>;
      render(
        <Input
          icon={<TestIcon />}
          error
          errorMessage="Error with icon"
          aria-label="Icon error input"
        />
      );
      
      expect(screen.getByTestId('test-icon')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent('Error with icon');
      expect(screen.getByRole('textbox')).toHaveClass('input-error');
    });

    it('renders disabled with error state', () => {
      render(
        <Input
          disabled
          error
          errorMessage="Disabled error"
          aria-label="Disabled error input"
        />
      );
      
      const input = screen.getByRole('textbox');
      expect(input).toBeDisabled();
      expect(input).toHaveClass('input-error');
      expect(screen.getByRole('alert')).toHaveTextContent('Disabled error');
    });

    it('renders with all props combined', () => {
      const TestIcon = () => <span data-testid="test-icon">🔍</span>;
      const handleChange = jest.fn();
      
      render(
        <Input
          type="email"
          size="lg"
          placeholder="Enter email"
          value="test@example.com"
          icon={<TestIcon />}
          error
          errorMessage="Invalid email format"
          onChange={handleChange}
          aria-label="Full props input"
          className="custom-class"
        />
      );
      
      const input = screen.getByRole('textbox');
      expect(input).toHaveAttribute('type', 'email');
      expect(input).toHaveClass('input-lg');
      expect(input).toHaveClass('input-error');
      expect(input).toHaveClass('pl-10');
      expect(input).toHaveClass('custom-class');
      expect(input).toHaveValue('test@example.com');
      expect(screen.getByTestId('test-icon')).toBeInTheDocument();
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email format');
    });
  });
});
