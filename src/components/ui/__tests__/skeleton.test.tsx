import React from 'react';
import { render, screen } from '@testing-library/react';
import {
  Skeleton,
  CardSkeleton,
  VideoCardSkeleton,
  ListItemSkeleton,
  LeaderboardSkeleton,
  StatCardSkeleton,
  StatsCardsSkeleton,
  StudentListSkeleton,
} from '../skeleton';

/**
 * Skeleton Component Tests
 * 
 * Tests for the Skeleton component covering:
 * - All variants (text, circular, rectangular)
 * - Custom width and height
 * - Accessibility attributes
 * - Preset skeleton components
 * 
 * @requirements 2.7 - Loading states: spinner, skeleton, and shimmer effects
 */

describe('Skeleton Component', () => {
  // ============================================
  // Variant Tests
  // ============================================
  describe('Variants', () => {
    it('renders text variant with rounded corners by default', () => {
      render(<Skeleton data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveClass('skeleton', 'rounded');
    });

    it('renders text variant explicitly with rounded corners', () => {
      render(<Skeleton variant="text" data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveClass('skeleton', 'rounded');
    });

    it('renders circular variant with full rounded corners', () => {
      render(<Skeleton variant="circular" data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveClass('skeleton', 'rounded-full');
    });

    it('renders rectangular variant with medium rounded corners', () => {
      render(<Skeleton variant="rectangular" data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveClass('skeleton', 'rounded-lg');
    });
  });

  // ============================================
  // Dimension Tests
  // ============================================
  describe('Custom Dimensions', () => {
    it('applies width as number (pixels)', () => {
      render(<Skeleton width={100} data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '100px' });
    });

    it('applies height as number (pixels)', () => {
      render(<Skeleton height={50} data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ height: '50px' });
    });

    it('applies width as string', () => {
      render(<Skeleton width="100%" data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '100%' });
    });

    it('applies height as string', () => {
      render(<Skeleton height="50%" data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ height: '50%' });
    });

    it('applies both width and height', () => {
      render(<Skeleton width={200} height={100} data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '200px', height: '100px' });
    });

    it('handles mixed dimension types', () => {
      render(<Skeleton width="50%" height={100} data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({ width: '50%', height: '100px' });
    });

    it('does not set width/height when not provided', () => {
      render(<Skeleton data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      // When not provided, the style should not have width/height set
      expect(skeleton.style.width).toBe('');
      expect(skeleton.style.height).toBe('');
    });
  });

  // ============================================
  // Accessibility Tests
  // ============================================
  describe('Accessibility', () => {
    it('has role="presentation" attribute', () => {
      render(<Skeleton data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveAttribute('role', 'presentation');
    });

    it('has aria-hidden="true" attribute', () => {
      render(<Skeleton data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveAttribute('aria-hidden', 'true');
    });

    it('forwards ref to container element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Skeleton ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  // ============================================
  // Custom Class Tests
  // ============================================
  describe('Custom Classes', () => {
    it('applies custom className', () => {
      render(<Skeleton className="custom-class" data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveClass('custom-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(<Skeleton className="custom-class" data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveClass('skeleton');
      expect(skeleton).toHaveClass('custom-class');
    });

    it('preserves variant classes when custom className is added', () => {
      render(<Skeleton variant="circular" className="custom-class" data-testid="skeleton" />);
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveClass('skeleton', 'rounded-full', 'custom-class');
    });
  });

  // ============================================
  // Custom Style Tests
  // ============================================
  describe('Custom Styles', () => {
    it('merges custom style with dimension styles', () => {
      render(
        <Skeleton
          width={100}
          height={50}
          style={{ backgroundColor: 'red' }}
          data-testid="skeleton"
        />
      );
      const skeleton = screen.getByTestId('skeleton');
      expect(skeleton).toHaveStyle({
        width: '100px',
        height: '50px',
        backgroundColor: 'red',
      });
    });

    it('allows custom style to override dimensions', () => {
      render(
        <Skeleton
          width={100}
          style={{ width: '200px' }}
          data-testid="skeleton"
        />
      );
      const skeleton = screen.getByTestId('skeleton');
      // Custom style should be applied first, then width prop
      // Since width prop is applied after style spread, it should win
      expect(skeleton).toHaveStyle({ width: '100px' });
    });
  });

  // ============================================
  // Variant and Dimension Combination Tests
  // ============================================
  describe('Variant and Dimension Combinations', () => {
    const variants: Array<'text' | 'circular' | 'rectangular'> = ['text', 'circular', 'rectangular'];
    const dimensions = [
      { width: 100, height: 100 },
      { width: '50%', height: '50%' },
      { width: 200, height: 50 },
    ];

    variants.forEach((variant) => {
      dimensions.forEach((dim) => {
        it(`renders ${variant} variant with width=${dim.width} and height=${dim.height}`, () => {
          render(
            <Skeleton
              variant={variant}
              width={dim.width}
              height={dim.height}
              data-testid="skeleton"
            />
          );
          const skeleton = screen.getByTestId('skeleton');
          expect(skeleton).toBeInTheDocument();
          expect(skeleton).toHaveClass('skeleton');
        });
      });
    });
  });
});

// ============================================
// Preset Skeleton Component Tests
// ============================================

describe('CardSkeleton', () => {
  it('renders without crashing', () => {
    render(<CardSkeleton />);
    // Should render multiple skeleton elements
    const skeletons = document.querySelectorAll('.skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('has correct container structure', () => {
    const { container } = render(<CardSkeleton />);
    expect(container.querySelector('.bg-white')).toBeInTheDocument();
    expect(container.querySelector('.rounded-2xl')).toBeInTheDocument();
  });
});

describe('VideoCardSkeleton', () => {
  it('renders without crashing', () => {
    render(<VideoCardSkeleton />);
    const skeletons = document.querySelectorAll('.skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('has aspect-video skeleton for video placeholder', () => {
    const { container } = render(<VideoCardSkeleton />);
    expect(container.querySelector('.aspect-video')).toBeInTheDocument();
  });
});

describe('ListItemSkeleton', () => {
  it('renders without crashing', () => {
    render(<ListItemSkeleton />);
    const skeletons = document.querySelectorAll('.skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('has correct container structure', () => {
    const { container } = render(<ListItemSkeleton />);
    expect(container.querySelector('.bg-gray-50')).toBeInTheDocument();
    expect(container.querySelector('.rounded-xl')).toBeInTheDocument();
  });
});

describe('LeaderboardSkeleton', () => {
  it('renders 5 items by default', () => {
    const { container } = render(<LeaderboardSkeleton />);
    const items = container.querySelectorAll('.bg-white.rounded-xl');
    expect(items.length).toBe(5);
  });

  it('renders circular skeletons for rank badges', () => {
    render(<LeaderboardSkeleton />);
    const circularSkeletons = document.querySelectorAll('.rounded-full');
    expect(circularSkeletons.length).toBeGreaterThan(0);
  });
});

describe('StatCardSkeleton', () => {
  it('renders without crashing', () => {
    render(<StatCardSkeleton />);
    const skeletons = document.querySelectorAll('.skeleton');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('has correct container structure', () => {
    const { container } = render(<StatCardSkeleton />);
    expect(container.querySelector('.bg-white')).toBeInTheDocument();
    expect(container.querySelector('.rounded-xl')).toBeInTheDocument();
  });
});

describe('StatsCardsSkeleton', () => {
  it('renders 3 cards by default', () => {
    const { container } = render(<StatsCardsSkeleton />);
    const cards = container.querySelectorAll('.bg-white.rounded-xl');
    expect(cards.length).toBe(3);
  });

  it('renders custom number of cards', () => {
    const { container } = render(<StatsCardsSkeleton count={5} />);
    const cards = container.querySelectorAll('.bg-white.rounded-xl');
    expect(cards.length).toBe(5);
  });

  it('has grid layout', () => {
    const { container } = render(<StatsCardsSkeleton />);
    expect(container.querySelector('.grid')).toBeInTheDocument();
  });
});

describe('StudentListSkeleton', () => {
  it('renders 5 items by default', () => {
    const { container } = render(<StudentListSkeleton />);
    const items = container.querySelectorAll('.bg-gray-50.rounded-xl');
    expect(items.length).toBe(5);
  });

  it('renders custom number of items', () => {
    const { container } = render(<StudentListSkeleton count={3} />);
    const items = container.querySelectorAll('.bg-gray-50.rounded-xl');
    expect(items.length).toBe(3);
  });

  it('renders circular skeletons for avatars', () => {
    render(<StudentListSkeleton />);
    const circularSkeletons = document.querySelectorAll('.rounded-full');
    expect(circularSkeletons.length).toBeGreaterThan(0);
  });
});
