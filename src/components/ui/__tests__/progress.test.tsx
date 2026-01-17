import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProgressBar, StepProgress, CircularProgress } from '../progress';

/**
 * Progress Components Tests
 * 
 * Tests for the Progress components covering:
 * - ProgressBar: linear progress bar with sizes, colors, and labels
 * - StepProgress: step dots progress with states
 * - CircularProgress: circular SVG progress with sizes and values
 * 
 * @requirements 2.6 - Progress indicators: linear bar, circular, and step dots
 */

// ============================================
// ProgressBar Tests
// ============================================
describe('ProgressBar Component', () => {
  describe('Basic Rendering', () => {
    it('renders with correct progressbar role', () => {
      render(<ProgressBar value={50} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toBeInTheDocument();
    });

    it('renders with correct aria attributes', () => {
      render(<ProgressBar value={50} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '50');
      expect(progressbar).toHaveAttribute('aria-valuemin', '0');
      expect(progressbar).toHaveAttribute('aria-valuemax', '100');
    });

    it('renders with aria-label', () => {
      render(<ProgressBar value={75} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-label', 'Progress: 75%');
    });
  });

  describe('Value Handling', () => {
    it('clamps value to minimum 0', () => {
      render(<ProgressBar value={-10} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '0');
    });

    it('clamps value to maximum 100', () => {
      render(<ProgressBar value={150} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '100');
    });

    it('handles decimal values', () => {
      render(<ProgressBar value={33.33} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '33.33');
    });

    it('handles zero value', () => {
      render(<ProgressBar value={0} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '0');
    });

    it('handles 100 value', () => {
      render(<ProgressBar value={100} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '100');
    });
  });

  describe('Sizes', () => {
    it('renders small size with correct classes', () => {
      render(<ProgressBar value={50} size="sm" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveClass('progress-bar');
      expect(progressbar).toHaveClass('progress-sm');
    });

    it('renders medium size with correct classes', () => {
      render(<ProgressBar value={50} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveClass('progress-bar');
      expect(progressbar).toHaveClass('progress-md');
    });
  });

  describe('Colors', () => {
    it('renders primary color by default', () => {
      const { container } = render(<ProgressBar value={50} size="md" />);
      const fill = container.querySelector('.progress-fill');
      expect(fill).toHaveClass('progress-primary');
    });

    it('renders primary color explicitly', () => {
      const { container } = render(<ProgressBar value={50} size="md" color="primary" />);
      const fill = container.querySelector('.progress-fill');
      expect(fill).toHaveClass('progress-primary');
    });

    it('renders success color', () => {
      const { container } = render(<ProgressBar value={50} size="md" color="success" />);
      const fill = container.querySelector('.progress-fill');
      expect(fill).toHaveClass('progress-success');
    });

    it('renders warning color', () => {
      const { container } = render(<ProgressBar value={50} size="md" color="warning" />);
      const fill = container.querySelector('.progress-fill');
      expect(fill).toHaveClass('progress-warning');
    });
  });

  describe('Label', () => {
    it('does not show label by default', () => {
      render(<ProgressBar value={50} size="md" />);
      expect(screen.queryByText('50%')).not.toBeInTheDocument();
    });

    it('shows label when showLabel is true', () => {
      render(<ProgressBar value={50} size="md" showLabel />);
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('rounds label value', () => {
      render(<ProgressBar value={33.33} size="md" showLabel />);
      expect(screen.getByText('33%')).toBeInTheDocument();
    });

    it('shows 0% label for zero value', () => {
      render(<ProgressBar value={0} size="md" showLabel />);
      expect(screen.getByText('0%')).toBeInTheDocument();
    });

    it('shows 100% label for full value', () => {
      render(<ProgressBar value={100} size="md" showLabel />);
      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  describe('Custom Classes', () => {
    it('applies custom className', () => {
      render(<ProgressBar value={50} size="md" className="custom-class" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveClass('custom-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(<ProgressBar value={50} size="md" className="custom-class" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveClass('progress-bar');
      expect(progressbar).toHaveClass('progress-md');
      expect(progressbar).toHaveClass('custom-class');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<ProgressBar value={50} size="md" ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});

// ============================================
// StepProgress Tests
// ============================================
describe('StepProgress Component', () => {
  const basicSteps = [
    { id: '1' },
    { id: '2' },
    { id: '3' },
  ];

  const stepsWithLabels = [
    { id: '1', label: 'Step 1' },
    { id: '2', label: 'Step 2' },
    { id: '3', label: 'Step 3' },
  ];

  describe('Basic Rendering', () => {
    it('renders with correct progressbar role', () => {
      render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
        />
      );
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toBeInTheDocument();
    });

    it('renders correct number of dots', () => {
      const { container } = render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
        />
      );
      const dots = container.querySelectorAll('.progress-dot');
      expect(dots).toHaveLength(3);
    });

    it('renders with correct aria attributes', () => {
      render(
        <StepProgress
          steps={basicSteps}
          currentStep={1}
          completedSteps={[0]}
        />
      );
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '2');
      expect(progressbar).toHaveAttribute('aria-valuemin', '1');
      expect(progressbar).toHaveAttribute('aria-valuemax', '3');
    });

    it('renders with aria-label', () => {
      render(
        <StepProgress
          steps={basicSteps}
          currentStep={1}
          completedSteps={[0]}
        />
      );
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-label', 'Step 2 of 3');
    });
  });

  describe('Step States', () => {
    it('renders completed steps with correct class', () => {
      const { container } = render(
        <StepProgress
          steps={basicSteps}
          currentStep={2}
          completedSteps={[0, 1]}
        />
      );
      const completedDots = container.querySelectorAll('.progress-dot-completed');
      expect(completedDots).toHaveLength(2);
    });

    it('renders current step with correct class', () => {
      const { container } = render(
        <StepProgress
          steps={basicSteps}
          currentStep={1}
          completedSteps={[0]}
        />
      );
      const currentDot = container.querySelector('.progress-dot-current');
      expect(currentDot).toBeInTheDocument();
    });

    it('renders pending steps with correct class', () => {
      const { container } = render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
        />
      );
      const pendingDots = container.querySelectorAll('.progress-dot-pending');
      expect(pendingDots).toHaveLength(2);
    });

    it('handles all steps completed', () => {
      const { container } = render(
        <StepProgress
          steps={basicSteps}
          currentStep={2}
          completedSteps={[0, 1, 2]}
        />
      );
      const completedDots = container.querySelectorAll('.progress-dot-completed');
      expect(completedDots).toHaveLength(3);
    });

    it('handles no steps completed', () => {
      const { container } = render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
        />
      );
      const currentDot = container.querySelector('.progress-dot-current');
      const pendingDots = container.querySelectorAll('.progress-dot-pending');
      expect(currentDot).toBeInTheDocument();
      expect(pendingDots).toHaveLength(2);
    });
  });

  describe('Connectors', () => {
    it('renders connectors between steps', () => {
      const { container } = render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
        />
      );
      const connectors = container.querySelectorAll('.progress-connector');
      expect(connectors).toHaveLength(2);
    });

    it('renders completed connectors for completed steps', () => {
      const { container } = render(
        <StepProgress
          steps={basicSteps}
          currentStep={2}
          completedSteps={[0, 1]}
        />
      );
      const completedConnectors = container.querySelectorAll('.progress-connector-completed');
      expect(completedConnectors).toHaveLength(2);
    });
  });

  describe('Labels', () => {
    it('renders labels when provided', () => {
      render(
        <StepProgress
          steps={stepsWithLabels}
          currentStep={0}
          completedSteps={[]}
        />
      );
      expect(screen.getByText('Step 1')).toBeInTheDocument();
      expect(screen.getByText('Step 2')).toBeInTheDocument();
      expect(screen.getByText('Step 3')).toBeInTheDocument();
    });

    it('does not render labels when not provided', () => {
      render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
        />
      );
      expect(screen.queryByText('Step 1')).not.toBeInTheDocument();
    });
  });

  describe('Custom Classes', () => {
    it('applies custom className', () => {
      render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
          className="custom-class"
        />
      );
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveClass('custom-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
          className="custom-class"
        />
      );
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveClass('progress-dots');
      expect(progressbar).toHaveClass('custom-class');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(
        <StepProgress
          steps={basicSteps}
          currentStep={0}
          completedSteps={[]}
          ref={ref}
        />
      );
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});

// ============================================
// CircularProgress Tests
// ============================================
describe('CircularProgress Component', () => {
  describe('Basic Rendering', () => {
    it('renders with correct progressbar role', () => {
      render(<CircularProgress value={50} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toBeInTheDocument();
    });

    it('renders with correct aria attributes', () => {
      render(<CircularProgress value={50} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '50');
      expect(progressbar).toHaveAttribute('aria-valuemin', '0');
      expect(progressbar).toHaveAttribute('aria-valuemax', '100');
    });

    it('renders with aria-label', () => {
      render(<CircularProgress value={75} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-label', 'Progress: 75%');
    });

    it('renders SVG element', () => {
      const { container } = render(<CircularProgress value={50} size="md" />);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });

    it('renders two circle elements (background and progress)', () => {
      const { container } = render(<CircularProgress value={50} size="md" />);
      const circles = container.querySelectorAll('circle');
      expect(circles).toHaveLength(2);
    });
  });

  describe('Value Handling', () => {
    it('clamps value to minimum 0', () => {
      render(<CircularProgress value={-10} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '0');
    });

    it('clamps value to maximum 100', () => {
      render(<CircularProgress value={150} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '100');
    });

    it('handles decimal values', () => {
      render(<CircularProgress value={33.33} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '33.33');
    });

    it('handles zero value', () => {
      render(<CircularProgress value={0} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '0');
    });

    it('handles 100 value', () => {
      render(<CircularProgress value={100} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveAttribute('aria-valuenow', '100');
    });
  });

  describe('Sizes', () => {
    it('renders small size with correct dimensions', () => {
      render(<CircularProgress value={50} size="sm" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveStyle({ width: '32px', height: '32px' });
    });

    it('renders medium size with correct dimensions', () => {
      render(<CircularProgress value={50} size="md" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveStyle({ width: '48px', height: '48px' });
    });

    it('renders large size with correct dimensions', () => {
      render(<CircularProgress value={50} size="lg" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveStyle({ width: '64px', height: '64px' });
    });
  });

  describe('Show Value', () => {
    it('does not show value by default', () => {
      render(<CircularProgress value={50} size="md" />);
      expect(screen.queryByText('50%')).not.toBeInTheDocument();
    });

    it('shows value when showValue is true', () => {
      render(<CircularProgress value={50} size="md" showValue />);
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('rounds displayed value', () => {
      render(<CircularProgress value={33.33} size="md" showValue />);
      expect(screen.getByText('33%')).toBeInTheDocument();
    });

    it('shows 0% for zero value', () => {
      render(<CircularProgress value={0} size="md" showValue />);
      expect(screen.getByText('0%')).toBeInTheDocument();
    });

    it('shows 100% for full value', () => {
      render(<CircularProgress value={100} size="md" showValue />);
      expect(screen.getByText('100%')).toBeInTheDocument();
    });
  });

  describe('Custom Stroke Width', () => {
    it('uses default stroke width when not specified', () => {
      const { container } = render(<CircularProgress value={50} size="md" />);
      const circles = container.querySelectorAll('circle');
      circles.forEach(circle => {
        expect(circle).toHaveAttribute('stroke-width', '4');
      });
    });

    it('uses custom stroke width when specified', () => {
      const { container } = render(<CircularProgress value={50} size="md" strokeWidth={6} />);
      const circles = container.querySelectorAll('circle');
      circles.forEach(circle => {
        expect(circle).toHaveAttribute('stroke-width', '6');
      });
    });
  });

  describe('Custom Classes', () => {
    it('applies custom className', () => {
      render(<CircularProgress value={50} size="md" className="custom-class" />);
      const progressbar = screen.getByRole('progressbar');
      expect(progressbar).toHaveClass('custom-class');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to container element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<CircularProgress value={50} size="md" ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });
});

// ============================================
// Combination Tests
// ============================================
describe('Progress Components Combinations', () => {
  describe('ProgressBar Size and Color Combinations', () => {
    const sizes: Array<'sm' | 'md'> = ['sm', 'md'];
    const colors: Array<'primary' | 'success' | 'warning'> = ['primary', 'success', 'warning'];

    sizes.forEach((size) => {
      colors.forEach((color) => {
        it(`renders ${size} size with ${color} color correctly`, () => {
          const { container } = render(
            <ProgressBar value={50} size={size} color={color} />
          );
          const progressbar = screen.getByRole('progressbar');
          const fill = container.querySelector('.progress-fill');
          
          expect(progressbar).toHaveClass('progress-bar');
          expect(progressbar).toHaveClass(`progress-${size}`);
          expect(fill).toHaveClass(`progress-${color}`);
        });
      });
    });
  });

  describe('CircularProgress Size Combinations', () => {
    const sizes: Array<'sm' | 'md' | 'lg'> = ['sm', 'md', 'lg'];
    const expectedDimensions: Record<'sm' | 'md' | 'lg', number> = {
      sm: 32,
      md: 48,
      lg: 64,
    };

    sizes.forEach((size) => {
      it(`renders ${size} size with correct dimensions`, () => {
        render(<CircularProgress value={50} size={size} />);
        const progressbar = screen.getByRole('progressbar');
        expect(progressbar).toHaveStyle({
          width: `${expectedDimensions[size]}px`,
          height: `${expectedDimensions[size]}px`,
        });
      });
    });
  });
});
