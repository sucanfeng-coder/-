/**
 * Unit tests for Landing Page Footer Section
 * Task 7.6: 重构落地页页脚
 * Requirements: 3.7
 */

import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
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

describe('Landing Page - Footer Section', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear()
    mockPush.mockClear()
  })

  it('should render the footer with proper contentinfo role', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer).toBeInTheDocument()
  })

  it('should render brand logo in footer', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    const logo = footer.querySelector('.bg-primary-500')
    
    expect(logo).toBeInTheDocument()
    expect(logo).toHaveClass('rounded-xl')
  })

  it('should render brand name "羽智课堂" in footer', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer.textContent).toContain('羽智课堂')
  })

  it('should render brand description (Requirements 3.7)', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer.textContent).toContain('基于 BOPPPS 模型的 AI 羽毛球智能教学系统')
  })

  it('should render copyright information (Requirements 3.7)', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer.textContent).toContain('© 2024 羽智课堂. All rights reserved.')
  })

  it('should have proper styling with white background', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveClass('bg-white', 'border-t', 'border-gray-100')
  })

  it('should have proper spacing between sections (Requirements 3.10)', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    
    // Check for minimum 80px margin-top
    expect(footer).toHaveStyle({ marginTop: '80px' })
  })

  it('should have proper vertical padding', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveClass('py-16')
  })

  it('should have proper horizontal padding', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer).toHaveClass('px-4')
  })

  it('should have centered content layout', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    const container = footer.querySelector('.max-w-6xl')
    
    expect(container).toBeInTheDocument()
    expect(container).toHaveClass('mx-auto')
  })

  it('should have proper logo size (12x12)', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    const logo = footer.querySelector('.w-12.h-12')
    
    expect(logo).toBeInTheDocument()
  })

  it('should have divider between brand info and copyright', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    const divider = footer.querySelector('.border-t.border-gray-100')
    
    expect(divider).toBeInTheDocument()
  })

  it('should have proper text color hierarchy', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    
    // Brand name should be gray-900 (dark)
    const brandName = footer.querySelector('.font-bold.text-gray-900')
    expect(brandName).toBeInTheDocument()
    
    // Description should be gray-500 (medium)
    const description = footer.querySelector('.text-gray-500')
    expect(description).toBeInTheDocument()
    
    // Copyright should be gray-400 (light)
    const copyright = footer.querySelector('.text-gray-400')
    expect(copyright).toBeInTheDocument()
  })

  it('should have proper font sizes', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    
    // Brand name should be text-xl
    const brandName = footer.querySelector('.text-xl')
    expect(brandName).toBeInTheDocument()
    
    // Description should be text-base
    const description = footer.querySelector('.text-base')
    expect(description).toBeInTheDocument()
    
    // Copyright should be text-sm
    const copyright = footer.querySelector('.text-sm')
    expect(copyright).toBeInTheDocument()
  })

  it('should have proper ARIA label for accessibility', () => {
    render(<LandingPage />)
    
    const footer = screen.getByLabelText('页脚信息')
    expect(footer).toBeInTheDocument()
  })

  it('should have shadow on logo', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    const logo = footer.querySelector('.shadow-sm')
    
    expect(logo).toBeInTheDocument()
  })

  it('should have max-width constraint on description', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    const description = footer.querySelector('.max-w-md')
    
    expect(description).toBeInTheDocument()
  })

  it('should center align all text content', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    const textCenters = footer.querySelectorAll('.text-center')
    
    // Should have at least 2 text-center elements (brand info and copyright)
    expect(textCenters.length).toBeGreaterThanOrEqual(2)
  })

  it('should have proper spacing between brand elements', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    
    // Logo and brand name container should have gap-3
    const brandContainer = footer.querySelector('.gap-3')
    expect(brandContainer).toBeInTheDocument()
  })

  it('should render emoji icon in logo', () => {
    render(<LandingPage />)
    
    const footer = screen.getByRole('contentinfo')
    expect(footer.textContent).toContain('🏸')
  })
})
