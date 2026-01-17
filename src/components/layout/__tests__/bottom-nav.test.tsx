import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BottomNav, BottomNavItem } from '../bottom-nav';

// Mock Next.js Link component
jest.mock('next/link', () => {
  const MockLink = ({ children, href, className, onClick, ...props }: any) => {
    return (
      <a href={href} className={className} onClick={onClick} {...props}>
        {children}
      </a>
    );
  };
  MockLink.displayName = 'MockLink';
  return MockLink;
});

// Mock icon components for testing
const MockIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="mock-icon" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
  </svg>
);

const LearnIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="learn-icon" className={className} aria-hidden="true">
    <path d="M12 2L2 7l10 5 10-5-10-5z" />
  </svg>
);

const TrainIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="train-icon" className={className} aria-hidden="true">
    <path d="M20 12H4" />
  </svg>
);

const DiscoverIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="discover-icon" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
  </svg>
);

const ProfileIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="profile-icon" className={className} aria-hidden="true">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
  </svg>
);

// Sample navigation items for testing
const sampleItems: BottomNavItem[] = [
  { id: 'learn', icon: LearnIcon, label: '学习', href: '/student/learn' },
  { id: 'train', icon: TrainIcon, label: '训练', href: '/student/train' },
  { id: 'discover', icon: DiscoverIcon, label: '发现', href: '/student/discover' },
  { id: 'profile', icon: ProfileIcon, label: '我的', href: '/student/profile' },
];

describe('BottomNav', () => {
  describe('Rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      expect(container.querySelector('nav')).toBeInTheDocument();
    });

    it('renders all navigation items', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      expect(screen.getByText('学习')).toBeInTheDocument();
      expect(screen.getByText('训练')).toBeInTheDocument();
      expect(screen.getByText('发现')).toBeInTheDocument();
      expect(screen.getByText('我的')).toBeInTheDocument();
    });

    it('renders correct number of items', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const items = container.querySelectorAll('.bottom-nav-item');
      expect(items).toHaveLength(4);
    });

    it('renders icons for each item', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      expect(screen.getByTestId('learn-icon')).toBeInTheDocument();
      expect(screen.getByTestId('train-icon')).toBeInTheDocument();
      expect(screen.getByTestId('discover-icon')).toBeInTheDocument();
      expect(screen.getByTestId('profile-icon')).toBeInTheDocument();
    });

    it('renders with empty items array', () => {
      const { container } = render(
        <BottomNav items={[]} activeId="" />
      );
      
      const items = container.querySelectorAll('.bottom-nav-item');
      expect(items).toHaveLength(0);
    });

    it('renders with single item', () => {
      const singleItem: BottomNavItem[] = [
        { id: 'home', icon: MockIcon, label: 'Home', href: '/' },
      ];
      
      render(<BottomNav items={singleItem} activeId="home" />);
      expect(screen.getByText('Home')).toBeInTheDocument();
    });
  });

  describe('Active State', () => {
    it('applies active class to the active item', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const activeItem = container.querySelector('.bottom-nav-item.active');
      expect(activeItem).toBeInTheDocument();
      expect(activeItem).toHaveTextContent('学习');
    });

    it('only one item is active at a time', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="train" />
      );
      
      const activeItems = container.querySelectorAll('.bottom-nav-item.active');
      expect(activeItems).toHaveLength(1);
    });

    it('changes active item when activeId changes', () => {
      const { container, rerender } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      let activeItem = container.querySelector('.bottom-nav-item.active');
      expect(activeItem).toHaveTextContent('学习');
      
      rerender(<BottomNav items={sampleItems} activeId="profile" />);
      
      activeItem = container.querySelector('.bottom-nav-item.active');
      expect(activeItem).toHaveTextContent('我的');
    });

    it('no item is active when activeId does not match any item', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="nonexistent" />
      );
      
      const activeItems = container.querySelectorAll('.bottom-nav-item.active');
      expect(activeItems).toHaveLength(0);
    });
  });

  describe('Navigation Links', () => {
    it('renders items as links with correct href', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      const learnLink = screen.getByRole('link', { name: '学习' });
      expect(learnLink).toHaveAttribute('href', '/student/learn');
      
      const trainLink = screen.getByRole('link', { name: '训练' });
      expect(trainLink).toHaveAttribute('href', '/student/train');
    });

    it('all items are rendered as links', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      const links = screen.getAllByRole('link');
      expect(links).toHaveLength(4);
    });
  });

  describe('Click Handler', () => {
    it('calls onItemClick when an item is clicked', () => {
      const onItemClick = jest.fn();
      render(
        <BottomNav 
          items={sampleItems} 
          activeId="learn" 
          onItemClick={onItemClick}
        />
      );
      
      fireEvent.click(screen.getByRole('link', { name: '训练' }));
      expect(onItemClick).toHaveBeenCalledWith('train');
    });

    it('calls onItemClick with correct id for each item', () => {
      const onItemClick = jest.fn();
      render(
        <BottomNav 
          items={sampleItems} 
          activeId="learn" 
          onItemClick={onItemClick}
        />
      );
      
      fireEvent.click(screen.getByRole('link', { name: '学习' }));
      expect(onItemClick).toHaveBeenCalledWith('learn');
      
      fireEvent.click(screen.getByRole('link', { name: '发现' }));
      expect(onItemClick).toHaveBeenCalledWith('discover');
      
      fireEvent.click(screen.getByRole('link', { name: '我的' }));
      expect(onItemClick).toHaveBeenCalledWith('profile');
    });

    it('works without onItemClick handler', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      // Should not throw when clicking without handler
      expect(() => {
        fireEvent.click(screen.getByRole('link', { name: '训练' }));
      }).not.toThrow();
    });
  });

  describe('Mobile Only Mode', () => {
    it('does not apply mobile-only class by default', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).not.toHaveClass('bottom-nav-mobile-only');
    });

    it('applies mobile-only class when mobileOnly is true', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" mobileOnly />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('bottom-nav-mobile-only');
    });
  });

  describe('Accessibility', () => {
    it('has navigation role', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      expect(screen.getByRole('navigation')).toBeInTheDocument();
    });

    it('has aria-label for navigation', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Bottom navigation');
    });

    it('supports custom aria-label', () => {
      render(
        <BottomNav 
          items={sampleItems} 
          activeId="learn" 
          aria-label="Student navigation"
        />
      );
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Student navigation');
    });

    it('active item has aria-current="page"', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      const activeLink = screen.getByRole('link', { name: '学习' });
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('inactive items do not have aria-current', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      const inactiveLink = screen.getByRole('link', { name: '训练' });
      expect(inactiveLink).not.toHaveAttribute('aria-current');
    });

    it('each item has aria-label', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      const links = screen.getAllByRole('link');
      links.forEach((link) => {
        expect(link).toHaveAttribute('aria-label');
      });
    });

    it('icons are hidden from screen readers', () => {
      render(<BottomNav items={sampleItems} activeId="learn" />);
      
      const icons = screen.getAllByTestId(/-icon$/);
      icons.forEach((icon) => {
        expect(icon).toHaveAttribute('aria-hidden', 'true');
      });
    });
  });

  describe('CSS Classes', () => {
    it('applies bottom-nav class to nav element', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('bottom-nav');
    });

    it('applies bottom-nav-content class to content container', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const content = container.querySelector('.bottom-nav-content');
      expect(content).toBeInTheDocument();
    });

    it('applies bottom-nav-item class to each item', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const items = container.querySelectorAll('.bottom-nav-item');
      expect(items).toHaveLength(4);
    });

    it('applies bottom-nav-icon class to icons', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const icons = container.querySelectorAll('.bottom-nav-icon');
      expect(icons).toHaveLength(4);
    });

    it('applies bottom-nav-label class to labels', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const labels = container.querySelectorAll('.bottom-nav-label');
      expect(labels).toHaveLength(4);
    });

    it('applies additional className', () => {
      const { container } = render(
        <BottomNav 
          items={sampleItems} 
          activeId="learn" 
          className="custom-class"
        />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('custom-class');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to the nav element', () => {
      const ref = React.createRef<HTMLElement>();
      render(
        <BottomNav ref={ref} items={sampleItems} activeId="learn" />
      );
      
      expect(ref.current).toBeInstanceOf(HTMLElement);
      expect(ref.current?.tagName).toBe('NAV');
    });
  });

  describe('HTML Attributes', () => {
    it('passes through HTML attributes', () => {
      const { container } = render(
        <BottomNav 
          items={sampleItems} 
          activeId="learn"
          data-testid="bottom-nav"
          id="main-bottom-nav"
        />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveAttribute('data-testid', 'bottom-nav');
      expect(nav).toHaveAttribute('id', 'main-bottom-nav');
    });
  });

  describe('Design System Compliance', () => {
    it('uses design system CSS classes from globals.css', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      // Verify the component uses the CSS classes defined in globals.css
      expect(container.querySelector('.bottom-nav')).toBeInTheDocument();
      expect(container.querySelector('.bottom-nav-content')).toBeInTheDocument();
      expect(container.querySelectorAll('.bottom-nav-item')).toHaveLength(4);
      expect(container.querySelectorAll('.bottom-nav-icon')).toHaveLength(4);
      expect(container.querySelectorAll('.bottom-nav-label')).toHaveLength(4);
    });

    it('active item uses active class for primary color highlight', () => {
      const { container } = render(
        <BottomNav items={sampleItems} activeId="learn" />
      );
      
      const activeItem = container.querySelector('.bottom-nav-item.active');
      expect(activeItem).toBeInTheDocument();
    });
  });

  describe('Combined Props', () => {
    it('renders with all props combined', () => {
      const onItemClick = jest.fn();
      const ref = React.createRef<HTMLElement>();
      
      render(
        <BottomNav
          ref={ref}
          items={sampleItems}
          activeId="discover"
          onItemClick={onItemClick}
          mobileOnly
          className="custom-nav"
          aria-label="Custom navigation"
          data-testid="full-nav"
        />
      );

      // Check ref
      expect(ref.current).toBeInstanceOf(HTMLElement);
      
      // Check items rendered
      expect(screen.getByText('学习')).toBeInTheDocument();
      expect(screen.getByText('训练')).toBeInTheDocument();
      expect(screen.getByText('发现')).toBeInTheDocument();
      expect(screen.getByText('我的')).toBeInTheDocument();
      
      // Check active state
      const activeLink = screen.getByRole('link', { name: '发现' });
      expect(activeLink).toHaveAttribute('aria-current', 'page');
      
      // Check click handler
      fireEvent.click(screen.getByRole('link', { name: '学习' }));
      expect(onItemClick).toHaveBeenCalledWith('learn');
      
      // Check mobile only
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveClass('bottom-nav-mobile-only');
      
      // Check custom class
      expect(nav).toHaveClass('custom-nav');
      
      // Check custom aria-label
      expect(nav).toHaveAttribute('aria-label', 'Custom navigation');
      
      // Check data attribute
      expect(nav).toHaveAttribute('data-testid', 'full-nav');
    });
  });
});
