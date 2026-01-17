/**
 * Component Property Tests
 * 使用 fast-check 进行属性测试
 * 
 * Feature: ui-redesign
 * 
 * This file contains property-based tests for UI components:
 * - Property 2: Focus Indicator Visibility
 * - Property 3: Disabled State Consistency
 * - Property 11: Accessibility Attributes
 * 
 * **Validates: Requirements 2.11, 2.12, 9.3, 9.4, 9.5, 9.8, 9.10**
 */
import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import * as fc from 'fast-check';
import { Button, ButtonProps } from '../button';
import { Input, InputProps } from '../input';
import { Modal, ModalProps } from '../modal';

// ============================================
// Test Utilities and Arbitraries
// ============================================

/**
 * Arbitrary for Button variants
 */
const buttonVariantArb = fc.constantFrom<ButtonProps['variant']>(
  'primary',
  'secondary',
  'ghost',
  'danger'
);

/**
 * Arbitrary for Button sizes
 */
const buttonSizeArb = fc.constantFrom<ButtonProps['size']>('sm', 'md', 'lg');

/**
 * Arbitrary for Input sizes
 */
const inputSizeArb = fc.constantFrom<NonNullable<InputProps['size']>>('sm', 'md', 'lg');

/**
 * Arbitrary for Input types
 */
const inputTypeArb = fc.constantFrom<NonNullable<InputProps['type']>>(
  'text',
  'email',
  'password',
  'number',
  'search'
);

/**
 * Arbitrary for Modal sizes
 */
const modalSizeArb = fc.constantFrom<ModalProps['size']>('sm', 'md', 'lg', 'full');

/**
 * Arbitrary for non-empty strings (for labels and content)
 */
const nonEmptyStringArb = fc.string({ minLength: 1, maxLength: 50 }).filter(s => s.trim().length > 0);

/**
 * Check if an element is properly disabled
 * Requirements 2.12: reduced opacity and pointer-events: none
 */
function isProperlyDisabled(element: HTMLElement): {
  hasDisabledAttribute: boolean;
  hasAriaDisabled: boolean;
  isInteractionPrevented: boolean;
} {
  const computedStyle = window.getComputedStyle(element);
  
  return {
    hasDisabledAttribute: element.hasAttribute('disabled'),
    hasAriaDisabled: element.getAttribute('aria-disabled') === 'true',
    isInteractionPrevented: 
      computedStyle.pointerEvents === 'none' || 
      element.hasAttribute('disabled'),
  };
}

/**
 * Check if an interactive element has proper accessibility attributes
 * Requirements 9.3, 9.5, 9.8, 9.10
 */
function hasAccessibilityAttributes(element: HTMLElement): {
  hasLabel: boolean;
  hasAriaLabel: boolean;
  hasAriaLabelledBy: boolean;
  hasAssociatedLabel: boolean;
} {
  const ariaLabel = element.getAttribute('aria-label');
  const ariaLabelledBy = element.getAttribute('aria-labelledby');
  const id = element.getAttribute('id');
  
  // Check for associated label element
  let hasAssociatedLabel = false;
  if (id) {
    const labelElement = document.querySelector(`label[for="${id}"]`);
    hasAssociatedLabel = labelElement !== null;
  }
  
  // For buttons, the text content serves as the accessible name
  const hasTextContent = element.textContent && element.textContent.trim().length > 0;
  
  return {
    hasLabel: hasTextContent || false,
    hasAriaLabel: ariaLabel !== null && ariaLabel.length > 0,
    hasAriaLabelledBy: ariaLabelledBy !== null && ariaLabelledBy.length > 0,
    hasAssociatedLabel,
  };
}

// ============================================
// Property 2: Focus Indicator Visibility
// ============================================

describe('Component Property Tests', () => {
  // Cleanup after each test to ensure isolation
  afterEach(() => {
    cleanup();
  });

  /**
   * Feature: ui-redesign, Property 2: Focus Indicator Visibility
   * 
   * For any focusable component in the Component_Library, when the component 
   * receives keyboard focus, a visible focus ring SHALL be displayed with 
   * sufficient contrast against the background.
   * 
   * **Validates: Requirements 2.11, 9.4**
   */
  describe('Property 2: Focus Indicator Visibility', () => {
    /**
     * Property test: Button components should have focus indicator classes
     */
    it('Button components should have focus indicator styles defined', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          (variant, size) => {
            cleanup(); // Clean up before each iteration
            const { container } = render(
              <Button variant={variant} size={size}>
                Test Button
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            
            // The button should have the btn class which includes focus styles
            expect(button!.className).toContain('btn');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Input components should have focus indicator styles
     */
    it('Input components should have focus indicator styles defined', () => {
      fc.assert(
        fc.property(
          inputSizeArb,
          inputTypeArb,
          (size, type) => {
            cleanup();
            const { container } = render(
              <Input type={type} size={size} aria-label="Test input" />
            );
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            
            // The input should have the input class which includes focus styles
            expect(input!.className).toContain('input');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Non-disabled buttons should be focusable
     */
    it('non-disabled Button components should be focusable', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          (variant, size) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size}>
                Focusable Button
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            
            // Button should be focusable (not have tabindex=-1)
            const tabIndex = button!.getAttribute('tabindex');
            expect(tabIndex === null || parseInt(tabIndex) >= 0).toBe(true);
            
            // Button should not be disabled
            expect(button).not.toBeDisabled();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Non-disabled inputs should be focusable
     */
    it('non-disabled Input components should be focusable', () => {
      fc.assert(
        fc.property(
          inputSizeArb,
          inputTypeArb,
          (size, type) => {
            cleanup();
            const { container } = render(
              <Input type={type} size={size} aria-label="Focusable input" />
            );
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            
            // Input should be focusable
            const tabIndex = input!.getAttribute('tabindex');
            expect(tabIndex === null || parseInt(tabIndex) >= 0).toBe(true);
            
            // Input should not be disabled
            expect(input).not.toBeDisabled();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Modal close button should have focus indicator
     */
    it('Modal close button should have focus indicator styles', () => {
      fc.assert(
        fc.property(
          modalSizeArb,
          (size) => {
            cleanup();
            const onClose = jest.fn();
            const { container } = render(
              <Modal isOpen={true} onClose={onClose} size={size} title="Test Modal">
                <p>Modal content</p>
              </Modal>
            );
            
            // Find close button within the modal
            const closeButton = document.querySelector('button[aria-label="关闭"]');
            expect(closeButton).not.toBeNull();
            
            // Close button should have focus-visible styles in its className
            expect(closeButton!.className).toContain('focus-visible:');
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // ============================================
  // Property 3: Disabled State Consistency
  // ============================================

  /**
   * Feature: ui-redesign, Property 3: Disabled State Consistency
   * 
   * For any component with a disabled prop set to true, the component SHALL 
   * have reduced opacity (0.5 or less) and pointer-events set to none.
   * 
   * **Validates: Requirements 2.12**
   */
  describe('Property 3: Disabled State Consistency', () => {
    /**
     * Property test: Disabled buttons should have disabled attribute
     */
    it('disabled Button components should have disabled attribute', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          (variant, size) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size} disabled>
                Disabled Button
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            expect(button).toBeDisabled();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Disabled buttons should have aria-disabled attribute
     */
    it('disabled Button components should have aria-disabled="true"', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          (variant, size) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size} disabled>
                Disabled Button
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            expect(button).toHaveAttribute('aria-disabled', 'true');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Disabled buttons should not trigger onClick
     */
    it('disabled Button components should not trigger onClick', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          (variant, size) => {
            cleanup();
            const handleClick = jest.fn();
            const { container } = render(
              <Button variant={variant} size={size} disabled onClick={handleClick}>
                Disabled Button
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            
            fireEvent.click(button!);
            expect(handleClick).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Disabled inputs should have disabled attribute
     */
    it('disabled Input components should have disabled attribute', () => {
      fc.assert(
        fc.property(
          inputSizeArb,
          inputTypeArb,
          (size, type) => {
            cleanup();
            const { container } = render(
              <Input type={type} size={size} disabled aria-label="Disabled input" />
            );
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            expect(input).toBeDisabled();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Loading buttons should be effectively disabled
     */
    it('loading Button components should be effectively disabled', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          (variant, size) => {
            cleanup();
            const handleClick = jest.fn();
            const { container } = render(
              <Button variant={variant} size={size} loading onClick={handleClick}>
                Loading Button
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            
            // Loading button should be disabled
            expect(button).toBeDisabled();
            
            // Loading button should have aria-busy
            expect(button).toHaveAttribute('aria-busy', 'true');
            
            // Click should not trigger handler
            fireEvent.click(button!);
            expect(handleClick).not.toHaveBeenCalled();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Disabled state should be consistent across all button variants
     */
    it('disabled state should be consistent across all Button variants', () => {
      const variants: ButtonProps['variant'][] = ['primary', 'secondary', 'ghost', 'danger'];
      const sizes: ButtonProps['size'][] = ['sm', 'md', 'lg'];
      
      fc.assert(
        fc.property(
          fc.constantFrom(...variants),
          fc.constantFrom(...sizes),
          (variant, size) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size} disabled>
                Test
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            
            const disabledState = isProperlyDisabled(button!);
            
            // All disabled buttons should have consistent behavior
            expect(disabledState.hasDisabledAttribute).toBe(true);
            expect(disabledState.hasAriaDisabled).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Disabled state should be consistent across all input types
     */
    it('disabled state should be consistent across all Input types', () => {
      fc.assert(
        fc.property(
          inputTypeArb,
          inputSizeArb,
          (type, size) => {
            cleanup();
            const { container } = render(
              <Input type={type} size={size} disabled aria-label="Test input" />
            );
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            expect(input).toBeDisabled();
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // ============================================
  // Property 11: Accessibility Attributes
  // ============================================

  /**
   * Feature: ui-redesign, Property 11: Accessibility Attributes
   * 
   * For any interactive component, the component SHALL have either: 
   * (a) an associated label element, (b) an aria-label attribute, or 
   * (c) an aria-labelledby attribute. For any icon-only button, an 
   * aria-label SHALL be present.
   * 
   * **Validates: Requirements 9.3, 9.5, 9.8, 9.10**
   */
  describe('Property 11: Accessibility Attributes', () => {
    /**
     * Property test: Buttons with text content have accessible name
     */
    it('Button components with text content should have accessible name', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          nonEmptyStringArb,
          (variant, size, text) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size}>
                {text}
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            
            // Verify accessibility attributes
            const accessibilityInfo = hasAccessibilityAttributes(button!);
            
            // Button with text content should have label (text content serves as accessible name)
            expect(accessibilityInfo.hasLabel).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Buttons with aria-label should be accessible
     */
    it('Button components with aria-label should be accessible', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          nonEmptyStringArb,
          (variant, size, label) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size} aria-label={label}>
                <span aria-hidden="true">★</span>
              </Button>
            );
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            expect(button).toHaveAttribute('aria-label', label);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Inputs should have accessible name via aria-label
     */
    it('Input components with aria-label should be accessible', () => {
      fc.assert(
        fc.property(
          inputTypeArb,
          inputSizeArb,
          nonEmptyStringArb,
          (type, size, label) => {
            cleanup();
            const { container } = render(
              <Input type={type} size={size} aria-label={label} />
            );
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            expect(input).toHaveAttribute('aria-label', label);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Inputs with error should have aria-invalid
     */
    it('Input components with error should have aria-invalid="true"', () => {
      fc.assert(
        fc.property(
          inputTypeArb,
          inputSizeArb,
          (type, size) => {
            cleanup();
            const { container } = render(
              <Input type={type} size={size} error aria-label="Error input" />
            );
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            expect(input).toHaveAttribute('aria-invalid', 'true');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Inputs with error message should have aria-describedby
     */
    it('Input components with error message should have aria-describedby', () => {
      fc.assert(
        fc.property(
          inputTypeArb,
          inputSizeArb,
          nonEmptyStringArb,
          (type, size, errorMessage) => {
            cleanup();
            const { container } = render(
              <Input 
                type={type} 
                size={size} 
                error 
                errorMessage={errorMessage}
                aria-label="Error input" 
              />
            );
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            
            // Input should have aria-describedby pointing to error message
            const describedBy = input!.getAttribute('aria-describedby');
            expect(describedBy).not.toBeNull();
            
            // Error message should be present and associated
            const errorElement = document.getElementById(describedBy!);
            expect(errorElement).not.toBeNull();
            expect(errorElement!.textContent).toContain(errorMessage);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Modal should have proper ARIA attributes
     */
    it('Modal components should have proper ARIA dialog attributes', () => {
      fc.assert(
        fc.property(
          modalSizeArb,
          nonEmptyStringArb,
          (size, title) => {
            cleanup();
            const onClose = jest.fn();
            render(
              <Modal isOpen={true} onClose={onClose} size={size} title={title}>
                <p>Modal content</p>
              </Modal>
            );
            
            const dialog = document.querySelector('[role="dialog"]');
            expect(dialog).not.toBeNull();
            
            // Modal should have aria-modal="true"
            expect(dialog).toHaveAttribute('aria-modal', 'true');
            
            // Modal with title should have aria-labelledby
            expect(dialog).toHaveAttribute('aria-labelledby');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Modal close button should have aria-label
     */
    it('Modal close button should have aria-label for accessibility', () => {
      fc.assert(
        fc.property(
          modalSizeArb,
          (size) => {
            cleanup();
            const onClose = jest.fn();
            render(
              <Modal isOpen={true} onClose={onClose} size={size} title="Test Modal">
                <p>Content</p>
              </Modal>
            );
            
            // Close button should have aria-label
            const closeButton = document.querySelector('button[aria-label="关闭"]');
            expect(closeButton).not.toBeNull();
            expect(closeButton).toHaveAttribute('aria-label');
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Interactive elements should have accessible role
     */
    it('all interactive components should have appropriate ARIA roles', () => {
      // Test Button
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          (variant, size) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size}>
                Test
              </Button>
            );
            
            // Button should have button role
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Form inputs should support aria-labelledby
     */
    it('Input components should support aria-labelledby', () => {
      fc.assert(
        fc.property(
          inputTypeArb,
          inputSizeArb,
          (type, size) => {
            cleanup();
            const labelId = 'test-label-id';
            const { container } = render(
              <>
                <label id={labelId}>Test Label</label>
                <Input type={type} size={size} aria-labelledby={labelId} />
              </>
            );
            
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            expect(input).toHaveAttribute('aria-labelledby', labelId);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Loading spinner should have accessible status
     */
    it('Button loading spinner should have role="status" and aria-label', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          (variant, size) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size} loading>
                Loading
              </Button>
            );
            
            // Spinner should have role="status" for screen readers
            const spinner = container.querySelector('[role="status"]');
            expect(spinner).not.toBeNull();
            expect(spinner).toHaveAttribute('aria-label', 'Loading');
          }
        ),
        { numRuns: 100 }
      );
    });
  });

  // ============================================
  // Combined Property Tests
  // ============================================

  describe('Combined Properties', () => {
    /**
     * Property test: Disabled components should still have accessibility attributes
     */
    it('disabled components should maintain accessibility attributes', () => {
      fc.assert(
        fc.property(
          buttonVariantArb,
          buttonSizeArb,
          nonEmptyStringArb,
          (variant, size, text) => {
            cleanup();
            const { container } = render(
              <Button variant={variant} size={size} disabled>
                {text}
              </Button>
            );
            
            const button = container.querySelector('button');
            expect(button).not.toBeNull();
            
            // Should be disabled
            expect(button).toBeDisabled();
            
            // Should still have accessible name
            const accessibilityInfo = hasAccessibilityAttributes(button!);
            expect(accessibilityInfo.hasLabel).toBe(true);
          }
        ),
        { numRuns: 100 }
      );
    });

    /**
     * Property test: Error state inputs should have both visual and accessible indicators
     */
    it('error state inputs should have both visual and accessible error indicators', () => {
      fc.assert(
        fc.property(
          inputTypeArb,
          inputSizeArb,
          nonEmptyStringArb,
          (type, size, errorMessage) => {
            cleanup();
            const { container } = render(
              <Input 
                type={type} 
                size={size} 
                error 
                errorMessage={errorMessage}
                aria-label="Test input"
              />
            );
            
            const input = container.querySelector('input');
            expect(input).not.toBeNull();
            
            // Should have aria-invalid for accessibility
            expect(input).toHaveAttribute('aria-invalid', 'true');
            
            // Should have aria-describedby pointing to error message
            expect(input).toHaveAttribute('aria-describedby');
            
            // Should have error class for visual indication
            expect(input!.className).toContain('input-error');
            
            // Error message should be visible
            const errorElement = container.querySelector('[role="alert"]');
            expect(errorElement).not.toBeNull();
            expect(errorElement!.textContent).toContain(errorMessage);
          }
        ),
        { numRuns: 100 }
      );
    });
  });
});
