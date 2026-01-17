/**
 * Student Layout Tests
 * 
 * Tests for the student portal layout component to ensure it properly
 * implements the design system specifications.
 * 
 * @requirements 4.9 - Student portal maintains consistent 20px horizontal padding on mobile
 * @requirements 4.10 - Student portal uses card-based layout for content organization
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import StudentLayout from '../layout';

// Mock the PageContainer component
jest.mock('@/components/layout/page-container', () => {
  return function MockPageContainer({ 
    children, 
    maxWidth, 
    padding, 
    className 
  }: any) {
    return (
      <div 
        data-testid="page-container"
        data-max-width={maxWidth}
        data-padding={padding}
        className={className}
      >
        {children}
      </div>
    );
  };
});

describe('StudentLayout', () => {
  it('should render with white background', () => {
    const { container } = render(
      <StudentLayout>
        <div>Test Content</div>
      </StudentLayout>
    );
    
    const layoutDiv = container.firstChild as HTMLElement;
    expect(layoutDiv).toHaveClass('bg-white');
    expect(layoutDiv).toHaveClass('min-h-screen');
  });

  it('should render children content', () => {
    render(
      <StudentLayout>
        <div>Test Content</div>
      </StudentLayout>
    );
    
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('should use PageContainer with correct props', () => {
    render(
      <StudentLayout>
        <div>Test Content</div>
      </StudentLayout>
    );
    
    const pageContainer = screen.getByTestId('page-container');
    expect(pageContainer).toBeInTheDocument();
    expect(pageContainer).toHaveAttribute('data-max-width', 'lg');
    expect(pageContainer).toHaveAttribute('data-padding', 'md');
  });

  it('should have bottom padding for mobile navigation', () => {
    const { container } = render(
      <StudentLayout>
        <div>Test Content</div>
      </StudentLayout>
    );
    
    const mainElement = container.querySelector('main');
    expect(mainElement).toHaveClass('pb-20'); // Bottom padding for mobile nav
    expect(mainElement).toHaveClass('md:pb-0'); // No bottom padding on desktop
  });

  it('should have proper spacing with py-4 class', () => {
    render(
      <StudentLayout>
        <div>Test Content</div>
      </StudentLayout>
    );
    
    const pageContainer = screen.getByTestId('page-container');
    expect(pageContainer).toHaveClass('py-4');
  });

  it('should maintain consistent structure for card-based layout', () => {
    const { container } = render(
      <StudentLayout>
        <div className="card">Card Content</div>
      </StudentLayout>
    );
    
    // Verify the structure supports card-based layout
    const mainElement = container.querySelector('main');
    expect(mainElement).toBeInTheDocument();
    
    const pageContainer = screen.getByTestId('page-container');
    expect(pageContainer).toBeInTheDocument();
    
    const cardContent = screen.getByText('Card Content');
    expect(cardContent).toBeInTheDocument();
  });
});
