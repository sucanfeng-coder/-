/**
 * Unit tests for Landing Page Role Selection Section
 * Task 7.5: 重构落地页角色选择区域
 * Requirements: 3.6
 */

import { render, screen, fireEvent } from '@testing-library/react'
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

describe('Landing Page - Role Selection Section', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockClear()
    mockPush.mockClear()
  })

  it('should render the role selection section with correct title', () => {
    render(<LandingPage />)
    
    const title = screen.getByRole('heading', { name: /选择你的角色/i })
    expect(title).toBeInTheDocument()
  })

  it('should render dark background area (Requirements 3.6)', () => {
    const { container } = render(<LandingPage />)
    
    // Find the role selection section by its title
    const section = screen.getByLabelText('角色选择列表').closest('section')
    expect(section).toHaveClass('bg-gray-900')
  })

  it('should render student entry card with proper styling', () => {
    render(<LandingPage />)
    
    const studentCard = screen.getByLabelText('学生入口：开始学习')
    expect(studentCard).toBeInTheDocument()
    expect(studentCard).toHaveClass('bg-white/5', 'backdrop-blur-xl', 'rounded-2xl')
  })

  it('should render teacher entry card with proper styling', () => {
    render(<LandingPage />)
    
    const teacherCard = screen.getByLabelText('教师入口：进入工作台')
    expect(teacherCard).toBeInTheDocument()
    expect(teacherCard).toHaveClass('bg-white/5', 'backdrop-blur-xl', 'rounded-2xl')
  })

  it('should render student card with correct title and icon', () => {
    render(<LandingPage />)
    
    const studentTitle = screen.getByRole('heading', { name: /我是学生/i })
    expect(studentTitle).toBeInTheDocument()
  })

  it('should render teacher card with correct title and icon', () => {
    render(<LandingPage />)
    
    const teacherTitle = screen.getByRole('heading', { name: /我是教师/i })
    expect(teacherTitle).toBeInTheDocument()
  })

  it('should render student feature list with all 4 items', () => {
    render(<LandingPage />)
    
    const studentFeatures = screen.getByLabelText('学生功能列表')
    expect(studentFeatures.textContent).toContain('BOPPPS 完整学习流程')
    expect(studentFeatures.textContent).toContain('AI 动作分析与反馈')
    expect(studentFeatures.textContent).toContain('个性化练习推荐')
    expect(studentFeatures.textContent).toContain('学习成长档案')
  })

  it('should render teacher feature list with all 4 items', () => {
    render(<LandingPage />)
    
    const teacherFeatures = screen.getByLabelText('教师功能列表')
    expect(teacherFeatures.textContent).toContain('班级学情分析')
    expect(teacherFeatures.textContent).toContain('AI 教学建议')
    expect(teacherFeatures.textContent).toContain('课程内容管理')
    expect(teacherFeatures.textContent).toContain('题库与练习库')
  })

  it('should render student CTA button', () => {
    render(<LandingPage />)
    
    const studentCard = screen.getByLabelText('学生入口：开始学习')
    expect(studentCard.textContent).toContain('开始学习')
  })

  it('should render teacher CTA button', () => {
    render(<LandingPage />)
    
    const teacherCard = screen.getByLabelText('教师入口：进入工作台')
    expect(teacherCard.textContent).toContain('进入工作台')
  })

  it('should navigate to auth page when student card is clicked', () => {
    render(<LandingPage />)
    
    const studentCard = screen.getByLabelText('学生入口：开始学习')
    fireEvent.click(studentCard)
    
    expect(mockPush).toHaveBeenCalledWith('/auth')
  })

  it('should navigate to auth page when teacher card is clicked', () => {
    render(<LandingPage />)
    
    const teacherCard = screen.getByLabelText('教师入口：进入工作台')
    fireEvent.click(teacherCard)
    
    expect(mockPush).toHaveBeenCalledWith('/auth')
  })

  it('should support keyboard navigation for student card', () => {
    render(<LandingPage />)
    
    const studentCard = screen.getByLabelText('学生入口：开始学习')
    
    // Test Enter key
    fireEvent.keyDown(studentCard, { key: 'Enter' })
    expect(mockPush).toHaveBeenCalledWith('/auth')
    
    mockPush.mockClear()
    
    // Test Space key
    fireEvent.keyDown(studentCard, { key: ' ' })
    expect(mockPush).toHaveBeenCalledWith('/auth')
  })

  it('should support keyboard navigation for teacher card', () => {
    render(<LandingPage />)
    
    const teacherCard = screen.getByLabelText('教师入口：进入工作台')
    
    // Test Enter key
    fireEvent.keyDown(teacherCard, { key: 'Enter' })
    expect(mockPush).toHaveBeenCalledWith('/auth')
    
    mockPush.mockClear()
    
    // Test Space key
    fireEvent.keyDown(teacherCard, { key: ' ' })
    expect(mockPush).toHaveBeenCalledWith('/auth')
  })

  it('should have proper tabIndex for keyboard accessibility', () => {
    render(<LandingPage />)
    
    const studentCard = screen.getByLabelText('学生入口：开始学习')
    const teacherCard = screen.getByLabelText('教师入口：进入工作台')
    
    expect(studentCard).toHaveAttribute('tabIndex', '0')
    expect(teacherCard).toHaveAttribute('tabIndex', '0')
  })

  it('should have hover effects on cards', () => {
    const { container } = render(<LandingPage />)
    
    const studentCard = screen.getByLabelText('学生入口：开始学习')
    expect(studentCard).toHaveClass('hover:bg-white/10', 'hover:border-white/20')
  })

  it('should have staggered animation delays for cards', () => {
    render(<LandingPage />)
    
    const studentCard = screen.getByLabelText('学生入口：开始学习')
    const teacherCard = screen.getByLabelText('教师入口：进入工作台')
    
    expect(studentCard).toHaveClass('animate-slide-up')
    expect(teacherCard).toHaveClass('animate-slide-up')
  })

  it('should render checkmark icons for feature lists', () => {
    const { container } = render(<LandingPage />)
    
    // Find all CheckCircle2 icons in the role selection section
    const roleSection = screen.getByLabelText('角色选择列表')
    const checkIcons = roleSection.querySelectorAll('svg')
    
    // Should have at least 8 icons (4 features × 2 cards)
    expect(checkIcons.length).toBeGreaterThanOrEqual(8)
  })

  it('should have proper spacing between sections (Requirements 3.10)', () => {
    const { container } = render(<LandingPage />)
    
    // Find the role selection section
    const section = screen.getByLabelText('角色选择列表').closest('section')
    
    // Check for minimum 80px margin-top
    expect(section).toHaveStyle({ marginTop: '80px' })
  })

  it('should render with responsive grid layout', () => {
    const { container } = render(<LandingPage />)
    
    const roleGrid = screen.getByLabelText('角色选择列表')
    expect(roleGrid).toHaveClass('grid', 'md:grid-cols-2')
  })

  it('should have proper ARIA labels for accessibility', () => {
    render(<LandingPage />)
    
    const section = screen.getByLabelText('角色选择列表')
    expect(section).toBeInTheDocument()
    
    const sectionTitle = screen.getByRole('heading', { name: /选择你的角色/i })
    expect(sectionTitle).toHaveAttribute('id', 'role-selection-title')
  })

  it('should have proper color scheme for student card (primary)', () => {
    const { container } = render(<LandingPage />)
    
    const studentCard = screen.getByLabelText('学生入口：开始学习')
    const iconContainer = studentCard.querySelector('.bg-primary-500\\/20')
    
    expect(iconContainer).toBeInTheDocument()
  })

  it('should have proper color scheme for teacher card (success)', () => {
    const { container } = render(<LandingPage />)
    
    const teacherCard = screen.getByLabelText('教师入口：进入工作台')
    const iconContainer = teacherCard.querySelector('.bg-success-500\\/20')
    
    expect(iconContainer).toBeInTheDocument()
  })
})
