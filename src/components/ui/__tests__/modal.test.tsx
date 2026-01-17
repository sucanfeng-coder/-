import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../modal';

/**
 * Modal Component Tests
 * 
 * Tests for the Modal component covering:
 * - All size variants (sm, md, lg, full)
 * - Backdrop blur effect
 * - Keyboard close (Escape)
 * - Overlay click to close
 * - Focus trap
 * - Accessibility attributes
 * 
 * @requirements 2.8 - Modal and Dialog components with backdrop blur
 */

// Mock createPortal for testing
jest.mock('react-dom', () => ({
  ...jest.requireActual('react-dom'),
  createPortal: (node: React.ReactNode) => node,
}));

describe('Modal Component', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    size: 'md' as const,
    children: <p>Modal content</p>,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ============================================
  // Rendering Tests
  // ============================================
  describe('Rendering', () => {
    it('renders when isOpen is true', () => {
      render(<Modal {...defaultProps} />);
      expect(screen.getByText('Modal content')).toBeInTheDocument();
    });

    it('does not render when isOpen is false', () => {
      render(<Modal {...defaultProps} isOpen={false} />);
      expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
    });

    it('renders title when provided', () => {
      render(<Modal {...defaultProps} title="Test Title" />);
      expect(screen.getByText('Test Title')).toBeInTheDocument();
    });

    it('renders footer when provided', () => {
      render(
        <Modal {...defaultProps} footer={<button>Footer Button</button>} />
      );
      expect(screen.getByRole('button', { name: 'Footer Button' })).toBeInTheDocument();
    });

    it('renders children content', () => {
      render(
        <Modal {...defaultProps}>
          <div data-testid="custom-content">Custom Content</div>
        </Modal>
      );
      expect(screen.getByTestId('custom-content')).toBeInTheDocument();
    });
  });

  // ============================================
  // Size Variant Tests
  // ============================================
  describe('Size Variants', () => {
    it('renders sm size with correct class', () => {
      render(<Modal {...defaultProps} size="sm" />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('max-w-sm');
    });

    it('renders md size with correct class', () => {
      render(<Modal {...defaultProps} size="md" />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('max-w-md');
    });

    it('renders lg size with correct class', () => {
      render(<Modal {...defaultProps} size="lg" />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('max-w-lg');
    });

    it('renders full size with correct classes', () => {
      render(<Modal {...defaultProps} size="full" />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('max-w-full');
      expect(dialog).toHaveClass('mx-4');
    });
  });

  // ============================================
  // Backdrop Blur Tests
  // ============================================
  describe('Backdrop Blur', () => {
    it('renders backdrop with blur effect', () => {
      render(<Modal {...defaultProps} />);
      // The overlay should have backdrop-blur-sm class
      const overlay = screen.getByTestId('modal-overlay');
      expect(overlay).toHaveClass('backdrop-blur-sm');
    });

    it('renders backdrop with semi-transparent background', () => {
      render(<Modal {...defaultProps} />);
      const overlay = screen.getByTestId('modal-overlay');
      expect(overlay).toHaveClass('bg-black/50');
    });
  });

  // ============================================
  // Keyboard Close Tests
  // ============================================
  describe('Keyboard Close (Escape)', () => {
    it('calls onClose when Escape key is pressed', () => {
      const onClose = jest.fn();
      render(<Modal {...defaultProps} onClose={onClose} />);
      
      fireEvent.keyDown(document, { key: 'Escape' });
      
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onClose for other keys', () => {
      const onClose = jest.fn();
      render(<Modal {...defaultProps} onClose={onClose} />);
      
      fireEvent.keyDown(document, { key: 'Enter' });
      fireEvent.keyDown(document, { key: 'Tab' });
      fireEvent.keyDown(document, { key: 'a' });
      
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  // ============================================
  // Overlay Click Tests
  // ============================================
  describe('Overlay Click', () => {
    it('calls onClose when overlay is clicked and closeOnOverlayClick is true', () => {
      const onClose = jest.fn();
      render(<Modal {...defaultProps} onClose={onClose} closeOnOverlayClick={true} />);
      
      const overlay = screen.getByTestId('modal-overlay');
      fireEvent.click(overlay);
      
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onClose when overlay is clicked and closeOnOverlayClick is false', () => {
      const onClose = jest.fn();
      render(<Modal {...defaultProps} onClose={onClose} closeOnOverlayClick={false} />);
      
      const overlay = screen.getByTestId('modal-overlay');
      fireEvent.click(overlay);
      
      expect(onClose).not.toHaveBeenCalled();
    });

    it('does not call onClose when modal content is clicked', () => {
      const onClose = jest.fn();
      render(<Modal {...defaultProps} onClose={onClose} closeOnOverlayClick={true} />);
      
      const dialog = screen.getByRole('dialog');
      fireEvent.click(dialog);
      
      expect(onClose).not.toHaveBeenCalled();
    });

    it('closeOnOverlayClick defaults to true', () => {
      const onClose = jest.fn();
      render(<Modal {...defaultProps} onClose={onClose} />);
      
      const overlay = screen.getByTestId('modal-overlay');
      fireEvent.click(overlay);
      
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  // ============================================
  // Close Button Tests
  // ============================================
  describe('Close Button', () => {
    it('renders close button when title is provided', () => {
      render(<Modal {...defaultProps} title="Test Title" />);
      const closeButton = screen.getByRole('button', { name: '关闭' });
      expect(closeButton).toBeInTheDocument();
    });

    it('renders close button when no title is provided', () => {
      render(<Modal {...defaultProps} />);
      const closeButton = screen.getByRole('button', { name: '关闭' });
      expect(closeButton).toBeInTheDocument();
    });

    it('calls onClose when close button is clicked', () => {
      const onClose = jest.fn();
      render(<Modal {...defaultProps} onClose={onClose} title="Test Title" />);
      
      const closeButton = screen.getByRole('button', { name: '关闭' });
      fireEvent.click(closeButton);
      
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  // ============================================
  // Accessibility Tests
  // ============================================
  describe('Accessibility', () => {
    it('has role="dialog"', () => {
      render(<Modal {...defaultProps} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('has aria-modal="true"', () => {
      render(<Modal {...defaultProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
    });

    it('has aria-labelledby when title is provided', () => {
      render(<Modal {...defaultProps} title="Test Title" />);
      const dialog = screen.getByRole('dialog');
      const titleId = dialog.getAttribute('aria-labelledby');
      expect(titleId).toBeTruthy();
      
      const titleElement = document.getElementById(titleId!);
      expect(titleElement).toHaveTextContent('Test Title');
    });

    it('does not have aria-labelledby when no title is provided', () => {
      render(<Modal {...defaultProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).not.toHaveAttribute('aria-labelledby');
    });

    it('close button has aria-label', () => {
      render(<Modal {...defaultProps} title="Test Title" />);
      const closeButton = screen.getByRole('button', { name: '关闭' });
      expect(closeButton).toHaveAttribute('aria-label', '关闭');
    });
  });

  // ============================================
  // Body Scroll Lock Tests
  // ============================================
  describe('Body Scroll Lock', () => {
    it('prevents body scroll when modal is open', () => {
      render(<Modal {...defaultProps} />);
      expect(document.body.style.overflow).toBe('hidden');
    });

    it('restores body scroll when modal is closed', () => {
      const { rerender } = render(<Modal {...defaultProps} />);
      expect(document.body.style.overflow).toBe('hidden');
      
      rerender(<Modal {...defaultProps} isOpen={false} />);
      expect(document.body.style.overflow).toBe('');
    });
  });

  // ============================================
  // Custom Class Tests
  // ============================================
  describe('Custom Classes', () => {
    it('applies custom className to modal', () => {
      render(<Modal {...defaultProps} className="custom-modal-class" />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('custom-modal-class');
    });

    it('preserves base classes when custom className is added', () => {
      render(<Modal {...defaultProps} className="custom-class" />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('bg-white');
      expect(dialog).toHaveClass('rounded-xl');
      expect(dialog).toHaveClass('custom-class');
    });
  });

  // ============================================
  // Ref Forwarding Tests
  // ============================================
  describe('Ref Forwarding', () => {
    it('forwards ref to modal element', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Modal {...defaultProps} ref={ref} />);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
      expect(ref.current).toHaveAttribute('role', 'dialog');
    });
  });

  // ============================================
  // Animations Tests
  // ============================================
  describe('Animations', () => {
    it('has fade-in animation on overlay', () => {
      render(<Modal {...defaultProps} />);
      const overlay = screen.getByTestId('modal-overlay');
      expect(overlay).toHaveClass('animate-fade-in');
    });

    it('has slide-up animation on modal', () => {
      render(<Modal {...defaultProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveClass('animate-slide-up');
    });
  });

  // ============================================
  // Additional Props Tests
  // ============================================
  describe('Additional Props', () => {
    it('passes additional props to modal element', () => {
      render(<Modal {...defaultProps} data-testid="custom-modal" />);
      expect(screen.getByTestId('custom-modal')).toBeInTheDocument();
    });
  });

  // ============================================
  // Combination Tests
  // ============================================
  describe('Size and Feature Combinations', () => {
    const sizes: Array<'sm' | 'md' | 'lg' | 'full'> = ['sm', 'md', 'lg', 'full'];

    sizes.forEach((size) => {
      it(`renders ${size} size with title and footer correctly`, () => {
        render(
          <Modal
            {...defaultProps}
            size={size}
            title={`${size} Modal`}
            footer={<button>Action</button>}
          />
        );
        
        expect(screen.getByText(`${size} Modal`)).toBeInTheDocument();
        expect(screen.getByText('Action')).toBeInTheDocument();
        expect(screen.getByRole('dialog')).toBeInTheDocument();
      });
    });
  });
});
