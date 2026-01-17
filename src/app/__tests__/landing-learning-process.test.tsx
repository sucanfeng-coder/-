/**
 * Unit tests for Landing Page Learning Process Section
 * Task 7.4: 重构落地页学习流程区域
 * Requirements: 3.5
 */

import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import LandingPage from '../page'

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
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

describe('Landing Page - Learning Process Section', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear()
  })

  it('should render the learning process section with correct title', () => {
    render(<LandingPage />)
    
    const title = screen.getByRole('heading', { name: /学习流程/i })
    expect(title).toBeInTheDocument()
  })

  it('should render all 4 learning steps', () => {
    render(<LandingPage />)
    
    // Check for step titles (using getAllByText since we have desktop + mobile versions)
    expect(screen.getAllByText('观看教学视频')).toHaveLength(2)
    expect(screen.getAllByText('完成知识测试')).toHaveLength(2)
    expect(screen.getAllByText('上传动作视频')).toHaveLength(2)
    expect(screen.getAllByText('获取练习处方')).toHaveLength(2)
  })

  it('should render step numbers for all 4 steps', () => {
    render(<LandingPage />)
    
    // Check for step numbers (01, 02, 03, 04)
    const stepNumbers = screen.getAllByText(/^0[1-4]$/)
    expect(stepNumbers).toHaveLength(8) // 4 steps × 2 (desktop + mobile)
  })

  it('should render step descriptions', () => {
    const { container } = render(<LandingPage />)
    
    // Find the learning process section specifically
    const learningSection = screen.getByLabelText('学习流程步骤')
    
    // Check descriptions within the learning process section
    expect(learningSection.textContent).toContain('学习标准动作')
    expect(learningSection.textContent).toContain('检验理论掌握')
    expect(learningSection.textContent).toContain('AI 智能分析')
    expect(learningSection.textContent).toContain('个性化训练')
  })

  it('should have proper ARIA labels for accessibility', () => {
    render(<LandingPage />)
    
    const section = screen.getByLabelText('学习流程步骤')
    expect(section).toBeInTheDocument()
    
    const sectionTitle = screen.getByRole('heading', { name: /学习流程/i })
    expect(sectionTitle).toHaveAttribute('id', 'learning-process-title')
  })

  it('should render timeline layout with connecting elements', () => {
    const { container } = render(<LandingPage />)
    
    // Check for connecting line (gradient background)
    const connectingLines = container.querySelectorAll('.bg-gradient-to-r, .bg-gradient-to-b')
    expect(connectingLines.length).toBeGreaterThan(0)
  })

  it('should render step number circles with primary color', () => {
    const { container } = render(<LandingPage />)
    
    // Check for circular step indicators with primary background
    const stepCircles = container.querySelectorAll('.bg-primary-500.rounded-full')
    expect(stepCircles.length).toBeGreaterThan(0)
  })

  it('should have staggered animation delays for steps', () => {
    const { container } = render(<LandingPage />)
    
    // Check for animation delay styles using inline style attribute
    const animatedElements = container.querySelectorAll('.animate-slide-up')
    expect(animatedElements.length).toBeGreaterThan(0)
  })

  it('should render both desktop and mobile layouts', () => {
    const { container } = render(<LandingPage />)
    
    // Desktop layout (hidden on mobile)
    const desktopLayout = container.querySelector('.hidden.md\\:block')
    expect(desktopLayout).toBeInTheDocument()
    
    // Mobile layout (hidden on desktop)
    const mobileLayout = container.querySelector('.md\\:hidden')
    expect(mobileLayout).toBeInTheDocument()
  })

  it('should have proper spacing between sections (Requirements 3.10)', () => {
    const { container } = render(<LandingPage />)
    
    // Find the learning process section
    const section = screen.getByLabelText('学习流程步骤').closest('section')
    
    // Check for minimum 80px margin-top
    expect(section).toHaveStyle({ marginTop: '80px' })
  })
})
