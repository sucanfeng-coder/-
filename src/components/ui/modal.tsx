'use client';

import React, { forwardRef, useEffect, useRef, useCallback, HTMLAttributes } from 'react';
import { createPortal } from 'react-dom';

/**
 * Modal Component
 * 
 * A modal dialog component with backdrop blur, keyboard support, and accessibility features.
 * Implements the design system specifications for the 羽智课堂 platform.
 * 
 * @requirements 2.8 - Modal and Dialog components with backdrop blur
 */

export interface ModalProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback when the modal should close */
  onClose: () => void;
  /** Modal title (optional) */
  title?: string;
  /** Modal size */
  size: 'sm' | 'md' | 'lg' | 'full';
  /** Modal content */
  children: React.ReactNode;
  /** Footer content (optional) */
  footer?: React.ReactNode;
  /** Whether clicking the overlay closes the modal */
  closeOnOverlayClick?: boolean;
  /** Additional CSS classes */
  className?: string;
}

/**
 * Size classes mapping
 */
const modalSizes: Record<ModalProps['size'], string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  full: 'max-w-full mx-4',
};

/**
 * Get all focusable elements within a container
 */
const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
  const focusableSelectors = [
    'button:not([disabled])',
    'a[href]',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(', ');
  
  return Array.from(container.querySelectorAll<HTMLElement>(focusableSelectors));
};

/**
 * Modal component with support for sizes, backdrop blur, keyboard navigation, and accessibility.
 * 
 * @example
 * // Basic modal
 * <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} size="md" title="Modal Title">
 *   <p>Modal content</p>
 * </Modal>
 * 
 * @example
 * // Modal with footer
 * <Modal 
 *   isOpen={isOpen} 
 *   onClose={() => setIsOpen(false)} 
 *   size="lg" 
 *   title="Confirm Action"
 *   footer={<Button onClick={handleConfirm}>Confirm</Button>}
 * >
 *   <p>Are you sure?</p>
 * </Modal>
 * 
 * @example
 * // Full-width modal
 * <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} size="full">
 *   <p>Full width content</p>
 * </Modal>
 */
export const Modal = forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      isOpen,
      onClose,
      title,
      size,
      children,
      footer,
      closeOnOverlayClick = true,
      className = '',
      ...rest
    },
    ref
  ) => {
    const modalRef = useRef<HTMLDivElement | null>(null);
    const previousActiveElement = useRef<HTMLElement | null>(null);
    const titleId = useRef(`modal-title-${Math.random().toString(36).substr(2, 9)}`);

    // Handle Escape key press
    const handleKeyDown = useCallback(
      (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose();
        }

        // Focus trap
        if (event.key === 'Tab' && modalRef.current) {
          const focusableElements = getFocusableElements(modalRef.current);
          
          if (focusableElements.length === 0) {
            event.preventDefault();
            return;
          }

          const firstElement = focusableElements[0];
          const lastElement = focusableElements[focusableElements.length - 1];

          if (event.shiftKey) {
            // Shift + Tab: move focus backwards
            if (document.activeElement === firstElement) {
              event.preventDefault();
              lastElement.focus();
            }
          } else {
            // Tab: move focus forwards
            if (document.activeElement === lastElement) {
              event.preventDefault();
              firstElement.focus();
            }
          }
        }
      },
      [onClose]
    );

    // Handle overlay click
    const handleOverlayClick = useCallback(
      (event: React.MouseEvent<HTMLDivElement>) => {
        if (closeOnOverlayClick && event.target === event.currentTarget) {
          onClose();
        }
      },
      [closeOnOverlayClick, onClose]
    );

    // Manage focus and body scroll when modal opens/closes
    useEffect(() => {
      if (isOpen) {
        // Store the currently focused element
        previousActiveElement.current = document.activeElement as HTMLElement;

        // Add event listener for keyboard
        document.addEventListener('keydown', handleKeyDown);

        // Prevent body scroll
        document.body.style.overflow = 'hidden';

        // Focus the modal or first focusable element
        requestAnimationFrame(() => {
          if (modalRef.current) {
            const focusableElements = getFocusableElements(modalRef.current);
            if (focusableElements.length > 0) {
              focusableElements[0].focus();
            } else {
              modalRef.current.focus();
            }
          }
        });
      }

      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';

        // Restore focus to the previously focused element
        if (previousActiveElement.current && !isOpen) {
          previousActiveElement.current.focus();
        }
      };
    }, [isOpen, handleKeyDown]);

    // Don't render anything if not open
    if (!isOpen) {
      return null;
    }

    // Base modal classes
    const overlayClasses = `
      fixed inset-0 z-50
      flex items-center justify-center
      bg-black/50 backdrop-blur-sm
      p-4
      animate-fade-in
    `.trim().replace(/\s+/g, ' ');

    const modalClasses = [
      'relative w-full',
      modalSizes[size],
      'bg-white rounded-xl shadow-lg',
      'animate-slide-up',
      'max-h-[90vh] overflow-hidden',
      'flex flex-col',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const modalContent = (
      <div
        className={overlayClasses}
        onClick={handleOverlayClick}
        data-testid="modal-overlay"
      >
        <div
          ref={(node) => {
            // Handle internal ref
            modalRef.current = node;
            // Handle forwarded ref
            if (typeof ref === 'function') {
              ref(node);
            } else if (ref) {
              (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
            }
          }}
          className={modalClasses}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId.current : undefined}
          tabIndex={-1}
          onClick={(e) => e.stopPropagation()}
          {...rest}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2
                id={titleId.current}
                className="text-lg font-semibold text-gray-900"
              >
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="
                  p-2 -mr-2
                  text-gray-400 hover:text-gray-600
                  rounded-lg hover:bg-gray-100
                  transition-colors duration-150
                  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
                "
                aria-label="关闭"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          )}

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {children}
          </div>

          {/* Footer */}
          {footer && (
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
              {footer}
            </div>
          )}

          {/* Close button when no title */}
          {!title && (
            <button
              type="button"
              onClick={onClose}
              className="
                absolute top-4 right-4
                p-2
                text-gray-400 hover:text-gray-600
                rounded-lg hover:bg-gray-100
                transition-colors duration-150
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2
              "
              aria-label="关闭"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    );

    // Use portal to render at document body level
    if (typeof document !== 'undefined') {
      return createPortal(modalContent, document.body);
    }

    return null;
  }
);

Modal.displayName = 'Modal';

export default Modal;
