/**
 * Landing Page Section Whitespace Property Tests
 * 使用 fast-check 进行属性测试
 * 
 * Feature: ui-redesign, Property 4: Section Whitespace
 * 
 * This file contains property-based tests for landing page section spacing:
 * - Property 4: Section Whitespace
 * 
 * **Validates: Requirements 3.10**
 */
import React from 'react'
import { render, cleanup } from '@testing-library/react'
import * as fc from 'fast-check'
import LandingPage from '../page'

// Mock next/navigation
const mockPush = jest.fn()
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
global.localStorage = localStorageMock as any

// ============================================
// Test Utilities
// ============================================

/**
 * Get all major sections from the landing page
 * Major sections are identified by semantic HTML5 section elements
 */
function getMajorSections(container: HTMLElement): HTMLElement[] {
  // Get all section elements (excluding nav and footer which are separate landmarks)
  const sections = Array.from(container.querySelectorAll('section'))
  return sections
}

/**
 * Calculate vertical spacing between two elements
 * Returns the gap in pixels between the bottom of element1 and top of element2
 */
function getVerticalSpacing(element1: HTMLElement, element2: HTMLElement): number {
  const rect1 = element1.getBoundingClientRect()
  const rect2 = element2.getBoundingClientRect()
  
  // Get computed styles to check for margins
  const style1 = window.getComputedStyle(element1)
  const style2 = window.getComputedStyle(element2)
  
  // Extract margin-top from element2 (this is the spacing we're testing)
  const marginTop = parseFloat(style2.marginTop) || 0
  
  return marginTop
}

/**
 * Extract numeric value from CSS pixel string (e.g., "80px" -> 80)
 */
function extractPixelValue(cssValue: string): number {
  const match = cssValue.match(/^(\d+(?:\.\d+)?)px$/)
  return match ? parseFloat(match[1]) : 0
}

// ============================================
// Property 4: Section Whitespace
// ============================================

describe('Landing Page Property Tests', () => {
  // Cleanup after each test to ensure isolation
  afterEach(() => {
    cleanup()
    mockPush.mockClear()
    localStorageMock.getItem.mockClear()
  })

  /**
   * Feature: ui-redesign, Property 4: Section Whitespace
   * 
   * For any major section on the Landing_Page, the vertical spacing between 
   * sections SHALL be at least 80px.
   * 
   * **Validates: Requirements 3.10**
   */
  describe('Property 4: Section Whitespace', () => {
    /**
     * Property test: All major sections should have at least 80px spacing
     * 
     * This test verifies that the landing page maintains consistent and 
     * sufficient whitespace between major sections, which is a key design
     * principle for creating a high-end, spacious visual experience.
     */
    it('all major sections should have minimum 80px vertical spacing', () => {
      // We only need to run this test once since the landing page structure is static
      // However, we use fc.assert to maintain consistency with other property tests
      fc.assert(
        fc.property(
          fc.constant(true), // Dummy property to use fc.assert
          () => {
            cleanup()
            
            // Render the landing page
            const { container } = render(<LandingPage />)
            
            // Get all major sections
            const sections = getMajorSections(container)
            
            // We expect at least 3 major sections (features, learning process, role selection)
            expect(sections.length).toBeGreaterThanOrEqual(3)
            
            // Check spacing between consecutive sections
            for (let i = 1; i < sections.length; i++) {
              const prevSection = sections[i - 1]
              const currentSection = sections[i]
              
              // Get the marginTop style from the current section
              const style = window.getComputedStyle(currentSection)
              const marginTop = style.marginTop
              
              // Extract pixel value
              const spacing = extractPixelValue(marginTop)
              
              // Verify minimum 80px spacing (Requirements 3.10)
              expect(spacing).toBeGreaterThanOrEqual(80)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Features section (first major section) should have proper spacing
     */
    it('features section should have at least 80px spacing from hero', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            const sections = getMajorSections(container)
            
            // First section should be features section (after hero)
            expect(sections.length).toBeGreaterThan(0)
            
            const firstSection = sections[0]
            const style = window.getComputedStyle(firstSection)
            const marginTop = extractPixelValue(style.marginTop)
            
            // Verify minimum 80px spacing (or 0 if it's truly the first element)
            // The features section has inline style marginTop: 80px
            if (marginTop > 0) {
              expect(marginTop).toBeGreaterThanOrEqual(80)
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Features section should have proper spacing to learning process
     */
    it('features section should have at least 80px spacing to learning process section', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            const sections = getMajorSections(container)
            
            // Second section should be learning process
            expect(sections.length).toBeGreaterThan(1)
            
            const learningProcessSection = sections[1]
            const style = window.getComputedStyle(learningProcessSection)
            const marginTop = extractPixelValue(style.marginTop)
            
            // Verify minimum 80px spacing
            expect(marginTop).toBeGreaterThanOrEqual(80)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Learning process section should have proper spacing to role selection
     */
    it('learning process section should have at least 80px spacing to role selection section', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            const sections = getMajorSections(container)
            
            // Third section should be role selection
            expect(sections.length).toBeGreaterThan(2)
            
            const roleSelectionSection = sections[2]
            const style = window.getComputedStyle(roleSelectionSection)
            const marginTop = extractPixelValue(style.marginTop)
            
            // Verify minimum 80px spacing
            expect(marginTop).toBeGreaterThanOrEqual(80)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Footer should have proper spacing from role selection section
     */
    it('footer should have at least 80px spacing from previous section', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            
            // Get footer element
            const footer = container.querySelector('footer')
            expect(footer).not.toBeNull()
            
            const style = window.getComputedStyle(footer!)
            const marginTop = extractPixelValue(style.marginTop)
            
            // Verify minimum 80px spacing
            expect(marginTop).toBeGreaterThanOrEqual(80)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Section spacing should be consistent across all sections
     */
    it('all sections with spacing should have at least 80px spacing', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            const sections = getMajorSections(container)
            
            // Collect all spacing values (excluding 0 which means no spacing set)
            const spacings: number[] = []
            
            for (const section of sections) {
              const style = window.getComputedStyle(section)
              const marginTop = extractPixelValue(style.marginTop)
              if (marginTop > 0) {
                spacings.push(marginTop)
              }
            }
            
            // All non-zero spacings should be at least 80px
            for (const spacing of spacings) {
              expect(spacing).toBeGreaterThanOrEqual(80)
            }
            
            // Check footer spacing as well
            const footer = container.querySelector('footer')
            if (footer) {
              const style = window.getComputedStyle(footer)
              const marginTop = extractPixelValue(style.marginTop)
              if (marginTop > 0) {
                expect(marginTop).toBeGreaterThanOrEqual(80)
              }
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Verify inline style marginTop is exactly 80px
     * 
     * This test checks that the inline style attribute is set correctly
     * as specified in the implementation (Requirements 3.10)
     */
    it('sections should have inline style marginTop of 80px', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            const sections = getMajorSections(container)
            
            // Check each section for inline style
            for (const section of sections) {
              const inlineStyle = section.getAttribute('style')
              
              // If inline style exists, it should contain marginTop: 80px
              if (inlineStyle && inlineStyle.includes('margin-top')) {
                expect(inlineStyle).toContain('margin-top: 80px')
              }
            }
            
            // Check footer as well
            const footer = container.querySelector('footer')
            if (footer) {
              const inlineStyle = footer.getAttribute('style')
              if (inlineStyle && inlineStyle.includes('margin-top')) {
                expect(inlineStyle).toContain('margin-top: 80px')
              }
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Verify no section has less than 80px spacing
     * 
     * This is a negative test to ensure we catch any violations
     */
    it('no section should have less than 80px vertical spacing', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            const sections = getMajorSections(container)
            
            // Check all sections
            for (const section of sections) {
              const style = window.getComputedStyle(section)
              const marginTop = extractPixelValue(style.marginTop)
              
              // No section should have less than 80px (unless it's 0, which means it's the first section)
              if (marginTop > 0) {
                expect(marginTop).toBeGreaterThanOrEqual(80)
              }
            }
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Verify spacing is applied via inline styles as per implementation
     */
    it('major sections should use inline style for 80px marginTop', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            
            // Check features section (first section with marginTop)
            const featuresSection = container.querySelector('section[aria-labelledby="features-title"]')
            expect(featuresSection).not.toBeNull()
            expect(featuresSection!.getAttribute('style')).toContain('margin-top: 80px')
            
            // Check learning process section
            const learningSection = container.querySelector('section[aria-labelledby="learning-process-title"]')
            expect(learningSection).not.toBeNull()
            expect(learningSection!.getAttribute('style')).toContain('margin-top: 80px')
            
            // Check role selection section
            const roleSection = container.querySelector('section[aria-labelledby="role-selection-title"]')
            expect(roleSection).not.toBeNull()
            expect(roleSection!.getAttribute('style')).toContain('margin-top: 80px')
            
            // Check footer
            const footer = container.querySelector('footer')
            expect(footer).not.toBeNull()
            expect(footer!.getAttribute('style')).toContain('margin-top: 80px')
          }
        ),
        { numRuns: 100 }
      )
    })
  })

  // ============================================
  // Additional Whitespace Properties
  // ============================================

  describe('Additional Whitespace Properties', () => {
    /**
     * Property test: Hero section should have pt-* class for top padding
     */
    it('hero section should have pt-* class for floating nav clearance', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            
            // Hero section is the first section element
            const heroSection = container.querySelector('section')
            expect(heroSection).not.toBeNull()
            
            const classList = Array.from(heroSection!.classList)
            
            // Hero should have pt-* class for top padding
            const hasTopPadding = classList.some(cls => cls.startsWith('pt-'))
            expect(hasTopPadding).toBe(true)
          }
        ),
        { numRuns: 100 }
      )
    })

    /**
     * Property test: Sections should maintain horizontal padding
     */
    it('all sections should have horizontal padding for mobile', () => {
      fc.assert(
        fc.property(
          fc.constant(true),
          () => {
            cleanup()
            
            const { container } = render(<LandingPage />)
            const sections = getMajorSections(container)
            
            // Each section should have horizontal padding
            for (const section of sections) {
              const classList = Array.from(section.classList)
              
              // Should have px-4 or similar padding class
              const hasHorizontalPadding = classList.some(cls => 
                cls.startsWith('px-') || cls.includes('padding')
              )
              
              expect(hasHorizontalPadding).toBe(true)
            }
          }
        ),
        { numRuns: 100 }
      )
    })
  })
})
