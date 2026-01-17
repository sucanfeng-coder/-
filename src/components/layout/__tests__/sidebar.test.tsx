import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar, SidebarItem } from '../sidebar';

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

const DashboardIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="dashboard-icon" className={className} aria-hidden="true">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);

const AnalyticsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="analytics-icon" className={className} aria-hidden="true">
    <path d="M18 20V10" />
  </svg>
);

const CoursesIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="courses-icon" className={className} aria-hidden="true">
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
  </svg>
);

const StudentsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg data-testid="students-icon" className={className} aria-hidden="true">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
  </svg>
);

// Sample navigation items for testing
const sampleItems: SidebarItem[] = [
  { id: 'dashboard', icon: DashboardIcon, label: '仪表盘', href: '/teacher/dashboard' },
  { id: 'analytics', icon: AnalyticsIcon, label: '学情分析', href: '/teacher/analytics', badge: 3 },
  { id: 'courses', icon: CoursesIcon, label: '课程管理', href: '/teacher/courses' },
  { id: 'students', icon: StudentsIcon, label: '学生管理', href: '/teacher/students', badge: 12 },
];

describe('Sidebar', () => {
  describe('Rendering', () => {
    it('renders without crashing', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      expect(container.querySelector('nav')).toBeInTheDocument();
    });

    it('renders all navigation items', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      expect(screen.getByText('仪表盘')).toBeInTheDocument();
      expect(screen.getByText('学情分析')).toBeInTheDocument();
      expect(screen.getByText('课程管理')).toBeInTheDocument();
      expect(screen.getByText('学生管理')).toBeInTheDocument();
    });

    it('renders correct number of items', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const items = container.querySelectorAll('.sidebar-item');
      expect(items).toHaveLength(4);
    });

    it('renders icons for each item', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      expect(screen.getByTestId('dashboard-icon')).toBeInTheDocument();
      expect(screen.getByTestId('analytics-icon')).toBeInTheDocument();
      expect(screen.getByTestId('courses-icon')).toBeInTheDocument();
      expect(screen.getByTestId('students-icon')).toBeInTheDocument();
    });

    it('renders with empty items array', () => {
      const { container } = render(
        <Sidebar items={[]} activeId="" />
      );
      
      const items = container.querySelectorAll('.sidebar-item');
      expect(items).toHaveLength(0);
    });

    it('renders with single item', () => {
      const singleItem: SidebarItem[] = [
        { id: 'home', icon: MockIcon, label: 'Home', href: '/' },
      ];
      
      render(<Sidebar items={singleItem} activeId="home" />);
      expect(screen.getByText('Home')).toBeInTheDocument();
    });

    it('renders brand name in header', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      expect(screen.getByText('羽智课堂')).toBeInTheDocument();
    });

    it('renders footer with copyright', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      expect(screen.getByText('© 2024 羽智课堂')).toBeInTheDocument();
    });
  });

  describe('Active State', () => {
    it('applies active styles to the active item', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const activeLink = screen.getByRole('link', { name: '仪表盘' });
      expect(activeLink).toHaveClass('bg-primary-50');
      expect(activeLink).toHaveClass('text-primary-600');
    });

    it('only one item is active at a time', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="analytics" />
      );
      
      const activeItems = container.querySelectorAll('.sidebar-item.bg-primary-50');
      expect(activeItems).toHaveLength(1);
    });

    it('changes active item when activeId changes', () => {
      const { rerender } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      let activeLink = screen.getByRole('link', { name: '仪表盘' });
      expect(activeLink).toHaveClass('bg-primary-50');
      
      rerender(<Sidebar items={sampleItems} activeId="courses" />);
      
      activeLink = screen.getByRole('link', { name: '课程管理' });
      expect(activeLink).toHaveClass('bg-primary-50');
    });

    it('no item is active when activeId does not match any item', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="nonexistent" />
      );
      
      const activeItems = container.querySelectorAll('.sidebar-item.bg-primary-50');
      expect(activeItems).toHaveLength(0);
    });
  });

  describe('Navigation Links', () => {
    it('renders items as links with correct href', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const dashboardLink = screen.getByRole('link', { name: '仪表盘' });
      expect(dashboardLink).toHaveAttribute('href', '/teacher/dashboard');
      
      // Items with badges have accessible name including badge text
      const analyticsLink = screen.getByRole('link', { name: /学情分析/ });
      expect(analyticsLink).toHaveAttribute('href', '/teacher/analytics');
    });

    it('all items are rendered as links', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const links = screen.getAllByRole('link');
      expect(links).toHaveLength(4);
    });
  });

  describe('Click Handler', () => {
    it('calls onItemClick when an item is clicked', () => {
      const onItemClick = jest.fn();
      render(
        <Sidebar 
          items={sampleItems} 
          activeId="dashboard" 
          onItemClick={onItemClick}
        />
      );
      
      // Items with badges have accessible name including badge text
      fireEvent.click(screen.getByRole('link', { name: /学情分析/ }));
      expect(onItemClick).toHaveBeenCalledWith('analytics');
    });

    it('calls onItemClick with correct id for each item', () => {
      const onItemClick = jest.fn();
      render(
        <Sidebar 
          items={sampleItems} 
          activeId="dashboard" 
          onItemClick={onItemClick}
        />
      );
      
      fireEvent.click(screen.getByRole('link', { name: '仪表盘' }));
      expect(onItemClick).toHaveBeenCalledWith('dashboard');
      
      fireEvent.click(screen.getByRole('link', { name: '课程管理' }));
      expect(onItemClick).toHaveBeenCalledWith('courses');
      
      // Items with badges have accessible name including badge text
      fireEvent.click(screen.getByRole('link', { name: /学生管理/ }));
      expect(onItemClick).toHaveBeenCalledWith('students');
    });

    it('works without onItemClick handler', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      // Should not throw when clicking without handler
      // Items with badges have accessible name including badge text
      expect(() => {
        fireEvent.click(screen.getByRole('link', { name: /学情分析/ }));
      }).not.toThrow();
    });
  });

  describe('Collapsed Mode', () => {
    it('is not collapsed by default', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('w-60');
      expect(nav).not.toHaveClass('w-16');
    });

    it('applies collapsed width when collapsed is true', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" collapsed />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('w-16');
      expect(nav).not.toHaveClass('w-60');
    });

    it('hides labels when collapsed', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" collapsed />);
      
      // Labels should not be visible in collapsed mode
      expect(screen.queryByText('仪表盘')).not.toBeInTheDocument();
      expect(screen.queryByText('学情分析')).not.toBeInTheDocument();
    });

    it('shows labels when not collapsed', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" collapsed={false} />);
      
      expect(screen.getByText('仪表盘')).toBeInTheDocument();
      expect(screen.getByText('学情分析')).toBeInTheDocument();
    });

    it('hides brand name when collapsed', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" collapsed />);
      expect(screen.queryByText('羽智课堂')).not.toBeInTheDocument();
    });

    it('shows brand name when not collapsed', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" collapsed={false} />);
      expect(screen.getByText('羽智课堂')).toBeInTheDocument();
    });

    it('adds title attribute to items when collapsed for tooltip', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" collapsed />);
      
      const links = screen.getAllByRole('link');
      links.forEach((link, index) => {
        expect(link).toHaveAttribute('title', sampleItems[index].label);
      });
    });

    it('calls onCollapseChange when collapse button is clicked', () => {
      const onCollapseChange = jest.fn();
      render(
        <Sidebar 
          items={sampleItems} 
          activeId="dashboard" 
          collapsed={false}
          onCollapseChange={onCollapseChange}
        />
      );
      
      const collapseButton = screen.getByRole('button', { name: /collapse sidebar/i });
      fireEvent.click(collapseButton);
      
      expect(onCollapseChange).toHaveBeenCalledWith(true);
    });

    it('calls onCollapseChange with false when expanding', () => {
      const onCollapseChange = jest.fn();
      render(
        <Sidebar 
          items={sampleItems} 
          activeId="dashboard" 
          collapsed={true}
          onCollapseChange={onCollapseChange}
        />
      );
      
      const expandButton = screen.getByRole('button', { name: /expand sidebar/i });
      fireEvent.click(expandButton);
      
      expect(onCollapseChange).toHaveBeenCalledWith(false);
    });
  });

  describe('Badge Support', () => {
    it('renders badge numbers on items with badges', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('12')).toBeInTheDocument();
    });

    it('does not render badge for items without badge', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const badges = container.querySelectorAll('.sidebar-badge');
      expect(badges).toHaveLength(2); // Only analytics and students have badges
    });

    it('does not render badge when badge is 0', () => {
      const itemsWithZeroBadge: SidebarItem[] = [
        { id: 'test', icon: MockIcon, label: 'Test', href: '/test', badge: 0 },
      ];
      
      const { container } = render(
        <Sidebar items={itemsWithZeroBadge} activeId="test" />
      );
      
      const badges = container.querySelectorAll('.sidebar-badge');
      expect(badges).toHaveLength(0);
    });

    it('displays 99+ for badges over 99', () => {
      const itemsWithLargeBadge: SidebarItem[] = [
        { id: 'test', icon: MockIcon, label: 'Test', href: '/test', badge: 150 },
      ];
      
      render(<Sidebar items={itemsWithLargeBadge} activeId="test" />);
      expect(screen.getByText('99+')).toBeInTheDocument();
    });

    it('badge has aria-label for accessibility', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const badge = screen.getByText('3');
      expect(badge).toHaveAttribute('aria-label', '3 notifications');
    });
  });

  describe('Accessibility', () => {
    it('has navigation role', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      expect(screen.getByRole('navigation')).toBeInTheDocument();
    });

    it('has aria-label for navigation', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Sidebar navigation');
    });

    it('supports custom aria-label', () => {
      render(
        <Sidebar 
          items={sampleItems} 
          activeId="dashboard" 
          aria-label="Teacher navigation"
        />
      );
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveAttribute('aria-label', 'Teacher navigation');
    });

    it('active item has aria-current="page"', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const activeLink = screen.getByRole('link', { name: '仪表盘' });
      expect(activeLink).toHaveAttribute('aria-current', 'page');
    });

    it('inactive items do not have aria-current', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      // Items with badges have accessible name including badge text
      const inactiveLink = screen.getByRole('link', { name: /学情分析/ });
      expect(inactiveLink).not.toHaveAttribute('aria-current');
    });

    it('collapse button has aria-label', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const collapseButton = screen.getByRole('button', { name: /collapse sidebar/i });
      expect(collapseButton).toHaveAttribute('aria-label');
    });

    it('collapse button has aria-expanded attribute', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" collapsed={false} />);
      
      const collapseButton = screen.getByRole('button', { name: /collapse sidebar/i });
      expect(collapseButton).toHaveAttribute('aria-expanded', 'true');
    });

    it('expand button has aria-expanded false when collapsed', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" collapsed={true} />);
      
      const expandButton = screen.getByRole('button', { name: /expand sidebar/i });
      expect(expandButton).toHaveAttribute('aria-expanded', 'false');
    });

    it('icons are hidden from screen readers', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const icons = screen.getAllByTestId(/-icon$/);
      icons.forEach((icon) => {
        expect(icon).toHaveAttribute('aria-hidden', 'true');
      });
    });

    it('items have aria-label when collapsed', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" collapsed />);
      
      const links = screen.getAllByRole('link');
      links.forEach((link, index) => {
        expect(link).toHaveAttribute('aria-label', sampleItems[index].label);
      });
    });

    it('renders items in a list for proper semantics', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const list = screen.getByRole('list');
      expect(list).toBeInTheDocument();
      
      const listItems = screen.getAllByRole('listitem');
      expect(listItems).toHaveLength(4);
    });
  });

  describe('CSS Classes', () => {
    it('applies sidebar class to nav element', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('sidebar');
    });

    it('applies sidebar-item class to each item', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const items = container.querySelectorAll('.sidebar-item');
      expect(items).toHaveLength(4);
    });

    it('applies sidebar-icon class to icons', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const icons = container.querySelectorAll('.sidebar-icon');
      expect(icons).toHaveLength(4);
    });

    it('applies sidebar-label class to labels', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const labels = container.querySelectorAll('.sidebar-label');
      expect(labels).toHaveLength(4);
    });

    it('applies additional className', () => {
      const { container } = render(
        <Sidebar 
          items={sampleItems} 
          activeId="dashboard" 
          className="custom-class"
        />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('custom-class');
    });

    it('has transition classes for smooth collapse/expand', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('transition-all');
      expect(nav).toHaveClass('duration-200');
    });
  });

  describe('Desktop Only Display', () => {
    it('has hidden class for mobile and flex for desktop', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('hidden');
      expect(nav).toHaveClass('lg:flex');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to the nav element', () => {
      const ref = React.createRef<HTMLElement>();
      render(
        <Sidebar ref={ref} items={sampleItems} activeId="dashboard" />
      );
      
      expect(ref.current).toBeInstanceOf(HTMLElement);
      expect(ref.current?.tagName).toBe('NAV');
    });
  });

  describe('HTML Attributes', () => {
    it('passes through HTML attributes', () => {
      const { container } = render(
        <Sidebar 
          items={sampleItems} 
          activeId="dashboard"
          data-testid="sidebar"
          id="main-sidebar"
        />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveAttribute('data-testid', 'sidebar');
      expect(nav).toHaveAttribute('id', 'main-sidebar');
    });
  });

  describe('Design System Compliance', () => {
    it('uses design system positioning classes', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('fixed');
      expect(nav).toHaveClass('top-0');
      expect(nav).toHaveClass('left-0');
      expect(nav).toHaveClass('h-full');
      expect(nav).toHaveClass('z-40');
    });

    it('uses design system background and border classes', () => {
      const { container } = render(
        <Sidebar items={sampleItems} activeId="dashboard" />
      );
      
      const nav = container.querySelector('nav');
      expect(nav).toHaveClass('bg-white');
      expect(nav).toHaveClass('border-r');
      expect(nav).toHaveClass('border-gray-100');
    });

    it('active item uses primary color from design system', () => {
      render(<Sidebar items={sampleItems} activeId="dashboard" />);
      
      const activeLink = screen.getByRole('link', { name: '仪表盘' });
      expect(activeLink).toHaveClass('bg-primary-50');
      expect(activeLink).toHaveClass('text-primary-600');
    });
  });

  describe('Combined Props', () => {
    it('renders with all props combined', () => {
      const onItemClick = jest.fn();
      const onCollapseChange = jest.fn();
      const ref = React.createRef<HTMLElement>();
      
      render(
        <Sidebar
          ref={ref}
          items={sampleItems}
          activeId="analytics"
          collapsed={false}
          onItemClick={onItemClick}
          onCollapseChange={onCollapseChange}
          className="custom-sidebar"
          aria-label="Custom navigation"
          data-testid="full-sidebar"
        />
      );

      // Check ref
      expect(ref.current).toBeInstanceOf(HTMLElement);
      
      // Check items rendered
      expect(screen.getByText('仪表盘')).toBeInTheDocument();
      expect(screen.getByText('学情分析')).toBeInTheDocument();
      expect(screen.getByText('课程管理')).toBeInTheDocument();
      expect(screen.getByText('学生管理')).toBeInTheDocument();
      
      // Check active state - items with badges have accessible name including badge text
      const activeLink = screen.getByRole('link', { name: /学情分析/ });
      expect(activeLink).toHaveAttribute('aria-current', 'page');
      
      // Check click handler
      fireEvent.click(screen.getByRole('link', { name: '仪表盘' }));
      expect(onItemClick).toHaveBeenCalledWith('dashboard');
      
      // Check collapse handler
      const collapseButton = screen.getByRole('button', { name: /collapse sidebar/i });
      fireEvent.click(collapseButton);
      expect(onCollapseChange).toHaveBeenCalledWith(true);
      
      // Check custom class
      const nav = screen.getByRole('navigation');
      expect(nav).toHaveClass('custom-sidebar');
      
      // Check custom aria-label
      expect(nav).toHaveAttribute('aria-label', 'Custom navigation');
      
      // Check data attribute
      expect(nav).toHaveAttribute('data-testid', 'full-sidebar');
      
      // Check badges
      expect(screen.getByText('3')).toBeInTheDocument();
      expect(screen.getByText('12')).toBeInTheDocument();
    });
  });
});
