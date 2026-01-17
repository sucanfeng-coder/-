import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Navbar } from '../navbar';

describe('Navbar', () => {
  describe('Rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(<Navbar />);
      expect(container.querySelector('nav')).toBeInTheDocument();
    });

    it('renders with title', () => {
      render(<Navbar title="Dashboard" />);
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    it('renders title as h1 element', () => {
      render(<Navbar title="Page Title" />);
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toHaveTextContent('Page Title');
    });

    it('renders title as React node', () => {
      render(
        <Navbar 
          title={<span data-testid="custom-title">Custom Title</span>} 
        />
      );
      expect(screen.getByTestId('custom-title')).toBeInTheDocument();
    });

    it('renders without title when not provided', () => {
      const { container } = render(<Navbar />);
      expect(container.querySelector('h1')).toBeNull();
    });
  });

  describe('Back Button', () => {
    it('does not show back button by default', () => {
      render(<Navbar title="Test" />);
      expect(screen.queryByRole('button', { name: /go back/i })).not.toBeInTheDocument();
    });

    it('shows back button when showBack is true', () => {
      render(<Navbar title="Test" showBack />);
      expect(screen.getByRole('button', { name: /go back/i })).toBeInTheDocument();
    });

    it('calls onBack when back button is clicked', () => {
      const onBack = jest.fn();
      render(<Navbar title="Test" showBack onBack={onBack} />);
      
      fireEvent.click(screen.getByRole('button', { name: /go back/i }));
      expect(onBack).toHaveBeenCalledTimes(1);
    });

    it('calls window.history.back when onBack is not provided', () => {
      const mockHistoryBack = jest.fn();
      const originalBack = window.history.back;
      window.history.back = mockHistoryBack;

      render(<Navbar title="Test" showBack />);
      fireEvent.click(screen.getByRole('button', { name: /go back/i }));
      
      expect(mockHistoryBack).toHaveBeenCalledTimes(1);
      window.history.back = originalBack;
    });

    it('back button has proper accessibility attributes', () => {
      render(<Navbar title="Test" showBack />);
      const backButton = screen.getByRole('button', { name: /go back/i });
      
      expect(backButton).toHaveAttribute('type', 'button');
      expect(backButton).toHaveAttribute('aria-label', 'Go back');
    });

    it('back button has focus-visible styles', () => {
      render(<Navbar title="Test" showBack />);
      const backButton = screen.getByRole('button', { name: /go back/i });
      
      expect(backButton).toHaveClass('focus-visible:ring-2');
      expect(backButton).toHaveClass('focus-visible:ring-primary-500');
    });
  });

  describe('Right Action', () => {
    it('does not render right action section when not provided', () => {
      const { container } = render(<Navbar title="Test" />);
      // The right section should not exist when rightAction is not provided
      const navContent = container.querySelector('nav > div');
      expect(navContent?.children.length).toBe(1); // Only left section
    });

    it('renders right action when provided', () => {
      render(
        <Navbar 
          title="Test" 
          rightAction={<button data-testid="action-btn">Action</button>} 
        />
      );
      expect(screen.getByTestId('action-btn')).toBeInTheDocument();
    });

    it('renders multiple right actions', () => {
      render(
        <Navbar 
          title="Test" 
          rightAction={
            <>
              <button data-testid="action-1">Action 1</button>
              <button data-testid="action-2">Action 2</button>
            </>
          } 
        />
      );
      expect(screen.getByTestId('action-1')).toBeInTheDocument();
      expect(screen.getByTestId('action-2')).toBeInTheDocument();
    });
  });

  describe('Transparent Mode', () => {
    it('applies non-transparent styles by default', () => {
      const { container } = render(<Navbar title="Test" />);
      const nav = container.querySelector('nav');
      
      expect(nav).toHaveClass('bg-white/80');
      expect(nav).toHaveClass('backdrop-blur-md');
      expect(nav).toHaveClass('border-gray-100');
    });

    it('applies transparent styles when transparent is true', () => {
      const { container } = render(<Navbar title="Test" transparent />);
      const nav = container.querySelector('nav');
      
      expect(nav).toHaveClass('bg-transparent');
      expect(nav).toHaveClass('border-transparent');
      expect(nav).not.toHaveClass('backdrop-blur-md');
    });
  });

  describe('Sticky Positioning', () => {
    it('is sticky/fixed by default', () => {
      const { container } = render(<Navbar title="Test" />);
      const nav = container.querySelector('nav');
      
      expect(nav).toHaveClass('fixed');
      expect(nav).toHaveClass('top-0');
      expect(nav).toHaveClass('left-0');
      expect(nav).toHaveClass('right-0');
      expect(nav).toHaveClass('z-50');
    });

    it('is not fixed when sticky is false', () => {
      const { container } = render(<Navbar title="Test" sticky={false} />);
      const nav = container.querySelector('nav');
      
      expect(nav).toHaveClass('relative');
      expect(nav).not.toHaveClass('fixed');
    });
  });

  describe('Accessibility', () => {
    it('has navigation role', () => {
      render(<Navbar title="Test" />);
      expect(screen.getByRole('navigation')).toBeInTheDocument();
    });

    it('has aria-label for navigation', () => {
      render(<Navbar title="Test" />);
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Main navigation');
    });

    it('supports custom aria-label', () => {
      render(<Navbar title="Test" aria-label="Custom navigation" />);
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Custom navigation');
    });

    it('back button icon is hidden from screen readers', () => {
      render(<Navbar title="Test" showBack />);
      const svg = document.querySelector('svg');
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('Custom Styling', () => {
    it('applies additional className', () => {
      const { container } = render(
        <Navbar title="Test" className="custom-class" />
      );
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('custom-class');
    });

    it('passes through HTML attributes', () => {
      const { container } = render(
        <Navbar 
          title="Test" 
          data-testid="navbar"
          id="main-navbar"
        />
      );
      const nav = container.querySelector('nav');
      
      expect(nav).toHaveAttribute('data-testid', 'navbar');
      expect(nav).toHaveAttribute('id', 'main-navbar');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to the nav element', () => {
      const ref = React.createRef<HTMLElement>();
      render(<Navbar ref={ref} title="Test" />);
      
      expect(ref.current).toBeInstanceOf(HTMLElement);
      expect(ref.current?.tagName).toBe('NAV');
    });
  });

  describe('Design System Compliance', () => {
    it('has correct height (h-14 = 56px)', () => {
      const { container } = render(<Navbar title="Test" />);
      const content = container.querySelector('nav > div');
      expect(content).toHaveClass('h-14');
    });

    it('has correct horizontal padding (px-5 = 20px)', () => {
      const { container } = render(<Navbar title="Test" />);
      const content = container.querySelector('nav > div');
      expect(content).toHaveClass('px-5');
    });

    it('has max-width constraint for wide screens', () => {
      const { container } = render(<Navbar title="Test" />);
      const content = container.querySelector('nav > div');
      expect(content).toHaveClass('max-w-7xl');
      expect(content).toHaveClass('mx-auto');
    });

    it('title has correct font styling', () => {
      render(<Navbar title="Test Title" />);
      const title = screen.getByRole('heading', { level: 1 });
      expect(title).toHaveClass('font-semibold');
      expect(title).toHaveClass('text-gray-900');
    });

    it('title truncates on overflow', () => {
      render(<Navbar title="Very Long Title That Should Truncate" />);
      const title = screen.getByRole('heading', { level: 1 });
      expect(title).toHaveClass('truncate');
    });

    it('has transition for smooth state changes', () => {
      const { container } = render(<Navbar title="Test" />);
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('transition-all');
      expect(nav).toHaveClass('duration-200');
    });
  });

  describe('Layout Structure', () => {
    it('uses flexbox for content layout', () => {
      const { container } = render(<Navbar title="Test" />);
      const content = container.querySelector('nav > div');
      expect(content).toHaveClass('flex');
      expect(content).toHaveClass('items-center');
      expect(content).toHaveClass('justify-between');
    });

    it('left section takes available space', () => {
      const { container } = render(<Navbar title="Test" showBack />);
      const leftSection = container.querySelector('nav > div > div:first-child');
      expect(leftSection).toHaveClass('flex-1');
      expect(leftSection).toHaveClass('min-w-0'); // Allows truncation
    });

    it('right section does not shrink', () => {
      const { container } = render(
        <Navbar title="Test" rightAction={<button>Action</button>} />
      );
      const rightSection = container.querySelector('nav > div > div:last-child');
      expect(rightSection).toHaveClass('flex-shrink-0');
    });
  });

  describe('Combined Props', () => {
    it('renders with all props combined', () => {
      const onBack = jest.fn();
      render(
        <Navbar
          title="Full Featured Navbar"
          showBack
          onBack={onBack}
          rightAction={<button data-testid="action">Action</button>}
          transparent
          sticky={false}
          className="custom-navbar"
          aria-label="Custom nav"
        />
      );

      // Title
      expect(screen.getByText('Full Featured Navbar')).toBeInTheDocument();
      
      // Back button
      const backButton = screen.getByRole('button', { name: /go back/i });
      expect(backButton).toBeInTheDocument();
      fireEvent.click(backButton);
      expect(onBack).toHaveBeenCalled();
      
      // Right action
      expect(screen.getByTestId('action')).toBeInTheDocument();
      
      // Transparent mode
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveClass('bg-transparent');
      
      // Non-sticky
      expect(nav).toHaveClass('relative');
      expect(nav).not.toHaveClass('fixed');
      
      // Custom class
      expect(nav).toHaveClass('custom-navbar');
      
      // Custom aria-label
      expect(nav).toHaveAttribute('aria-label', 'Custom nav');
    });
  });
});
