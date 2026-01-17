/**
 * Student Dashboard Greeting Property Tests
 * 使用 fast-check 进行属性测试
 * 
 * Feature: ui-redesign
 * 
 * This file contains property-based tests for the student dashboard greeting:
 * - Property 5: Personalized Greeting
 * 
 * **Validates: Requirements 4.3**
 */
import React from 'react';
import { render, screen, cleanup, waitFor } from '@testing-library/react';
import * as fc from 'fast-check';
import { StudentDashboard } from '../dashboard';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}));

// Mock API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    get: jest.fn(),
  },
}));

// Import the mocked apiClient
import { apiClient } from '@/lib/api';

// ============================================
// Test Utilities and Arbitraries
// ============================================

/**
 * Arbitrary for generating valid user names
 * Includes Chinese names, English names, and mixed names
 */
const userNameArb = fc.oneof(
  // Chinese names (2-4 characters)
  fc.stringOf(
    fc.constantFrom('张', '李', '王', '刘', '陈', '杨', '黄', '赵', '周', '吴',
                    '明', '华', '强', '伟', '芳', '娜', '丽', '静', '敏', '婷'),
    { minLength: 2, maxLength: 4 }
  ),
  // English names
  fc.constantFrom(
    'Alice', 'Bob', 'Charlie', 'David', 'Emma', 'Frank', 'Grace', 'Henry',
    'Isabella', 'Jack', 'Kate', 'Liam', 'Mia', 'Noah', 'Olivia', 'Peter'
  ),
  // Mixed names
  fc.tuple(
    fc.constantFrom('张', '李', '王', '刘', '陈'),
    fc.constantFrom('Ming', 'Wei', 'Hua', 'Li', 'Fang')
  ).map(([chinese, english]) => `${chinese}${english}`)
);

/**
 * Arbitrary for generating user objects
 */
const userArb = fc.record({
  name: userNameArb,
  id: fc.uuid(),
  email: fc.emailAddress(),
});

/**
 * Setup mock API responses for a given user
 */
function setupMockApiResponses(user: { name: string; id: string; email: string }) {
  const mockApiClient = apiClient as jest.Mocked<typeof apiClient>;
  
  mockApiClient.get.mockImplementation((url: string) => {
    if (url === '/courses') {
      return Promise.resolve({
        success: true,
        data: {
          courses: [
            {
              id: 'course-1',
              name: '羽毛球基础课程',
              lessons: [
                {
                  id: 'lesson-1',
                  weekNumber: 1,
                  title: '正手高远球基础',
                  technique: '学习标准握拍姿势和挥拍动作',
                },
              ],
            },
          ],
        },
      });
    }
    
    if (url === '/users/profile') {
      return Promise.resolve({
        success: true,
        data: {
          profile: {
            completedLessons: 2,
            totalLessons: 16,
          },
        },
      });
    }
    
    if (url === '/shop/my-points') {
      return Promise.resolve({
        success: true,
        data: {
          points: 100,
        },
      });
    }
    
    return Promise.reject(new Error('Unknown endpoint'));
  });
}

/**
 * Setup localStorage with user data
 */
function setupLocalStorage(user: { name: string; id: string; email: string }) {
  localStorage.setItem('user', JSON.stringify(user));
}

/**
 * Clear all mocks and localStorage
 */
function cleanupTest() {
  cleanup();
  localStorage.clear();
  jest.clearAllMocks();
}

// ============================================
// Property 5: Personalized Greeting
// ============================================

describe('Student Dashboard Greeting Property Tests', () => {
  afterEach(() => {
    cleanupTest();
  });

  /**
   * Feature: ui-redesign, Property 5: Personalized Greeting
   * 
   * For any logged-in user on the Student_Portal dashboard, the greeting 
   * message SHALL contain the user's name.
   * 
   * **Validates: Requirements 4.3**
   */
  describe('Property 5: Personalized Greeting', () => {
    /**
     * Property test: Dashboard should display personalized greeting with user name
     */
    it('should display personalized greeting with user name for any logged-in user', async () => {
      await fc.assert(
        fc.asyncProperty(
          userArb,
          async (user) => {
            cleanupTest();
            
            // Setup test environment
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            // Render dashboard
            render(<StudentDashboard />);
            
            // Wait for component to load
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Verify greeting contains user name
            const greetingText = `Hi, ${user.name}`;
            const greetingElement = screen.getByText(greetingText);
            
            expect(greetingElement).toBeInTheDocument();
            expect(greetingElement).toHaveClass('text-muted');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Greeting should be visible and properly styled
     */
    it('should display greeting with proper styling for any user', async () => {
      await fc.assert(
        fc.asyncProperty(
          userArb,
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Find greeting element
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            
            // Verify it's a paragraph element
            expect(greetingElement.tagName).toBe('P');
            
            // Verify it has the muted text style
            expect(greetingElement).toHaveClass('text-muted');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Greeting should be followed by page title
     */
    it('should display greeting followed by "今日学习" title for any user', async () => {
      await fc.assert(
        fc.asyncProperty(
          userArb,
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Verify greeting exists
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            expect(greetingElement).toBeInTheDocument();
            
            // Verify page title exists
            const titleElement = screen.getByText('今日学习');
            expect(titleElement).toBeInTheDocument();
            expect(titleElement).toHaveClass('page-title');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Greeting should handle special characters in names
     */
    it('should correctly display names with special characters', async () => {
      const specialNameArb = fc.oneof(
        fc.constant("O'Brien"),
        fc.constant("Jean-Pierre"),
        fc.constant("María García"),
        fc.constant("李明-Zhang"),
        fc.constant("Anne-Marie"),
      );

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            name: specialNameArb,
            id: fc.uuid(),
            email: fc.emailAddress(),
          }),
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Verify greeting with special characters
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            expect(greetingElement).toBeInTheDocument();
          }
        ),
        { numRuns: 50 }
      );
    });

    /**
     * Property test: Greeting should fallback to "同学" when no user name
     */
    it('should display fallback greeting "Hi, 同学" when user name is not available', async () => {
      cleanupTest();
      
      // Don't set user in localStorage
      setupMockApiResponses({ name: '', id: '', email: '' });
      
      render(<StudentDashboard />);
      
      await waitFor(() => {
        expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
      });
      
      // Verify fallback greeting
      const greetingElement = screen.getByText('Hi, 同学');
      expect(greetingElement).toBeInTheDocument();
      expect(greetingElement).toHaveClass('text-muted');
    });

    /**
     * Property test: Greeting should be in the correct section of the page
     */
    it('should display greeting in the main content area for any user', async () => {
      await fc.assert(
        fc.asyncProperty(
          userArb,
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            const { container } = render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Find greeting element
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            
            // Verify it's within the main content area
            const mainElement = container.querySelector('main');
            expect(mainElement).toContainElement(greetingElement);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Greeting should be visible before other content loads
     */
    it('should display greeting immediately after loading completes', async () => {
      await fc.assert(
        fc.asyncProperty(
          userArb,
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            // Wait for loading to complete
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Greeting should be immediately visible
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            expect(greetingElement).toBeVisible();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Greeting format should be consistent
     */
    it('should always use "Hi, {name}" format for greeting', async () => {
      await fc.assert(
        fc.asyncProperty(
          userArb,
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Verify exact greeting format
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            expect(greetingElement.textContent).toBe(`Hi, ${user.name}`);
            
            // Should not have extra whitespace or formatting
            expect(greetingElement.textContent).not.toMatch(/\s{2,}/);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Greeting should persist across re-renders
     */
    it('should maintain greeting content across re-renders', async () => {
      await fc.assert(
        fc.asyncProperty(
          userArb,
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            const { rerender } = render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            const initialGreeting = screen.getByText(`Hi, ${user.name}`);
            expect(initialGreeting).toBeInTheDocument();
            
            // Re-render component
            rerender(<StudentDashboard />);
            
            // Greeting should still be present
            const greetingAfterRerender = screen.getByText(`Hi, ${user.name}`);
            expect(greetingAfterRerender).toBeInTheDocument();
          }
        ),
        { numRuns: 50 }
      );
    });

    /**
     * Property test: Greeting should be accessible
     */
    it('should have accessible greeting text for screen readers', async () => {
      await fc.assert(
        fc.asyncProperty(
          userArb,
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Greeting should be accessible to screen readers
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            
            // Should not have aria-hidden
            expect(greetingElement).not.toHaveAttribute('aria-hidden', 'true');
            
            // Should be visible (not display: none or visibility: hidden)
            expect(greetingElement).toBeVisible();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // ============================================
  // Edge Cases and Boundary Tests
  // ============================================

  describe('Greeting Edge Cases', () => {
    /**
     * Test: Very long names should be displayed correctly
     */
    it('should handle very long user names', async () => {
      const longNameArb = fc.string({ minLength: 20, maxLength: 50 }).filter(s => s.trim().length > 0);

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            name: longNameArb,
            id: fc.uuid(),
            email: fc.emailAddress(),
          }),
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            // Long name should still be displayed (trimmed and normalized)
            const normalizedName = user.name.trim().replace(/\s+/g, ' ');
            const greetingElement = screen.getByText(`Hi, ${normalizedName}`);
            expect(greetingElement).toBeInTheDocument();
          }
        ),
        { numRuns: 50 }
      );
    });

    /**
     * Test: Single character names should work
     */
    it('should handle single character names', async () => {
      const singleCharArb = fc.constantFrom('A', 'B', 'Z', '李', '王', '张');

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            name: singleCharArb,
            id: fc.uuid(),
            email: fc.emailAddress(),
          }),
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            expect(greetingElement).toBeInTheDocument();
          }
        ),
        { numRuns: 50 }
      );
    });

    /**
     * Test: Names with numbers should be displayed
     */
    it('should handle names with numbers', async () => {
      const nameWithNumberArb = fc.tuple(
        fc.constantFrom('User', 'Student', '学生'),
        fc.integer({ min: 1, max: 9999 })
      ).map(([prefix, num]) => `${prefix}${num}`);

      await fc.assert(
        fc.asyncProperty(
          fc.record({
            name: nameWithNumberArb,
            id: fc.uuid(),
            email: fc.emailAddress(),
          }),
          async (user) => {
            cleanupTest();
            
            setupLocalStorage(user);
            setupMockApiResponses(user);
            
            render(<StudentDashboard />);
            
            await waitFor(() => {
              expect(screen.queryByText('加载中...')).not.toBeInTheDocument();
            });
            
            const greetingElement = screen.getByText(`Hi, ${user.name}`);
            expect(greetingElement).toBeInTheDocument();
          }
        ),
        { numRuns: 50 }
      );
    });
  });
});
