import React from 'react';
import { render, screen } from '@testing-library/react';
import { PageContainer } from '../page-container';

describe('PageContainer', () => {
  describe('Rendering', () => {
    it('renders children correctly', () => {
      render(
        <PageContainer>
          <p>Test content</p>
        </PageContainer>
      );
      
      expect(screen.getByText('Test content')).toBeInTheDocument();
    });

    it('renders with default props', () => {
      const { container } = render(
        <PageContainer>
          <p>Content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer).toHaveClass('page-container');
      expect(pageContainer).toHaveClass('w-full');
      expect(pageContainer).toHaveClass('mx-auto'); // centered by default
      expect(pageContainer).toHaveClass('max-w-5xl'); // lg preset
      expect(pageContainer).toHaveClass('px-5'); // md padding
    });

    it('renders as div by default', () => {
      const { container } = render(
        <PageContainer>
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild?.nodeName).toBe('DIV');
    });

    it('renders as specified element with "as" prop', () => {
      const { container: mainContainer } = render(
        <PageContainer as="main">
          <p>Main content</p>
        </PageContainer>
      );
      expect(mainContainer.firstChild?.nodeName).toBe('MAIN');

      const { container: sectionContainer } = render(
        <PageContainer as="section">
          <p>Section content</p>
        </PageContainer>
      );
      expect(sectionContainer.firstChild?.nodeName).toBe('SECTION');

      const { container: articleContainer } = render(
        <PageContainer as="article">
          <p>Article content</p>
        </PageContainer>
      );
      expect(articleContainer.firstChild?.nodeName).toBe('ARTICLE');
    });
  });

  describe('MaxWidth Configuration', () => {
    it('applies sm max-width preset', () => {
      const { container } = render(
        <PageContainer maxWidth="sm">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('max-w-sm');
    });

    it('applies md max-width preset', () => {
      const { container } = render(
        <PageContainer maxWidth="md">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('max-w-md');
    });

    it('applies lg max-width preset (default)', () => {
      const { container } = render(
        <PageContainer maxWidth="lg">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('max-w-5xl');
    });

    it('applies xl max-width preset', () => {
      const { container } = render(
        <PageContainer maxWidth="xl">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('max-w-6xl');
    });

    it('applies full max-width preset', () => {
      const { container } = render(
        <PageContainer maxWidth="full">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('max-w-full');
    });

    it('applies custom max-width value via style', () => {
      const { container } = render(
        <PageContainer maxWidth="1400px">
          <p>Content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer.style.maxWidth).toBe('1400px');
    });

    it('applies custom max-width with rem units', () => {
      const { container } = render(
        <PageContainer maxWidth="80rem">
          <p>Content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer.style.maxWidth).toBe('80rem');
    });
  });

  describe('Padding Configuration', () => {
    it('applies none padding preset', () => {
      const { container } = render(
        <PageContainer padding="none">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('px-0');
    });

    it('applies sm padding preset', () => {
      const { container } = render(
        <PageContainer padding="sm">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('px-4');
    });

    it('applies md padding preset (default)', () => {
      const { container } = render(
        <PageContainer padding="md">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('px-5');
    });

    it('applies lg padding preset', () => {
      const { container } = render(
        <PageContainer padding="lg">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('px-8');
    });

    it('applies custom padding value via style', () => {
      const { container } = render(
        <PageContainer padding="48px">
          <p>Content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer.style.paddingLeft).toBe('48px');
      expect(pageContainer.style.paddingRight).toBe('48px');
    });
  });

  describe('Centering', () => {
    it('centers content by default', () => {
      const { container } = render(
        <PageContainer>
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('mx-auto');
    });

    it('does not center when centered is false', () => {
      const { container } = render(
        <PageContainer centered={false}>
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).not.toHaveClass('mx-auto');
    });
  });

  describe('Custom Styling', () => {
    it('applies additional className', () => {
      const { container } = render(
        <PageContainer className="custom-class another-class">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('custom-class');
      expect(container.firstChild).toHaveClass('another-class');
    });

    it('merges custom style with preset styles', () => {
      const { container } = render(
        <PageContainer style={{ backgroundColor: 'red' }}>
          <p>Content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer.style.backgroundColor).toBe('red');
    });

    it('merges custom style with custom maxWidth and padding', () => {
      const { container } = render(
        <PageContainer 
          maxWidth="1200px" 
          padding="24px" 
          style={{ backgroundColor: 'blue' }}
        >
          <p>Content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer.style.maxWidth).toBe('1200px');
      expect(pageContainer.style.paddingLeft).toBe('24px');
      expect(pageContainer.style.paddingRight).toBe('24px');
      expect(pageContainer.style.backgroundColor).toBe('blue');
    });
  });

  describe('Ref Forwarding', () => {
    it('forwards ref to the container element', () => {
      const ref = React.createRef<HTMLDivElement>();
      
      render(
        <PageContainer ref={ref}>
          <p>Content</p>
        </PageContainer>
      );
      
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
      expect(ref.current).toHaveClass('page-container');
    });
  });

  describe('HTML Attributes', () => {
    it('passes through HTML attributes', () => {
      const { container } = render(
        <PageContainer 
          data-testid="page-container"
          id="main-container"
          aria-label="Main content area"
        >
          <p>Content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer).toHaveAttribute('data-testid', 'page-container');
      expect(pageContainer).toHaveAttribute('id', 'main-container');
      expect(pageContainer).toHaveAttribute('aria-label', 'Main content area');
    });
  });

  describe('Accessibility', () => {
    it('supports aria-label attribute', () => {
      render(
        <PageContainer aria-label="Page content container">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(screen.getByLabelText('Page content container')).toBeInTheDocument();
    });

    it('supports role attribute when using as="div"', () => {
      const { container } = render(
        <PageContainer role="main">
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveAttribute('role', 'main');
    });
  });

  describe('Design System Compliance', () => {
    it('uses page-container base class from globals.css', () => {
      const { container } = render(
        <PageContainer>
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('page-container');
    });

    it('applies w-full for responsive width', () => {
      const { container } = render(
        <PageContainer>
          <p>Content</p>
        </PageContainer>
      );
      
      expect(container.firstChild).toHaveClass('w-full');
    });

    it('supports teacher portal wide layout (xl preset = 1200px)', () => {
      const { container } = render(
        <PageContainer maxWidth="xl" padding="lg">
          <p>Teacher dashboard content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer).toHaveClass('max-w-6xl'); // 1200px
      expect(pageContainer).toHaveClass('px-8'); // 32px tablet gutter
    });

    it('supports mobile layout with default settings', () => {
      const { container } = render(
        <PageContainer maxWidth="lg" padding="md">
          <p>Mobile content</p>
        </PageContainer>
      );
      
      const pageContainer = container.firstChild as HTMLElement;
      expect(pageContainer).toHaveClass('max-w-5xl');
      expect(pageContainer).toHaveClass('px-5'); // 20px mobile gutter
    });
  });
});
