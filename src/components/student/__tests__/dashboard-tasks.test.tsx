/**
 * 学生端 Dashboard - 本周任务列表测试
 * 
 * 测试任务 8.6：重构学生端本周任务列表
 * Requirements: 4.6
 */

import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { StudentDashboard } from '../dashboard'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
}))

// Mock API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    get: jest.fn().mockResolvedValue({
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
        profile: {
          completedLessons: 2,
          totalLessons: 16,
        },
        points: 150,
      },
    }),
  },
}))

// Mock localStorage
const mockLocalStorage = {
  getItem: jest.fn((key: string) => {
    if (key === 'user') {
      return JSON.stringify({ name: '张三' })
    }
    return null
  }),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
})

describe('学生端 Dashboard - 本周任务列表', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('任务列表渲染', () => {
    it('应该渲染本周任务标题', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      expect(screen.getByText('本周任务')).toBeInTheDocument()
    })

    it('应该渲染所有任务项', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证任务列表存在
      const taskList = screen.getByRole('list', { name: '本周任务列表' })
      expect(taskList).toBeInTheDocument()
      
      // 验证任务项数量
      const taskItems = within(taskList).getAllByRole('listitem')
      expect(taskItems).toHaveLength(3)
    })

    it('应该显示正确的任务文本', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证任务文本
      expect(screen.getByText('完成正手高远球前测')).toBeInTheDocument()
      expect(screen.getByText('观看教学视频 2 个')).toBeInTheDocument()
      expect(screen.getByText('提交动作练习视频')).toBeInTheDocument()
    })
  })

  describe('复选框功能', () => {
    it('应该为每个任务渲染复选框', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证复选框数量
      const checkboxes = screen.getAllByRole('checkbox')
      expect(checkboxes.length).toBeGreaterThanOrEqual(3)
    })

    it('已完成任务的复选框应该被选中', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证已完成任务的复选框状态
      const checkbox1 = screen.getByRole('checkbox', { 
        name: /已完成.*完成正手高远球前测/ 
      })
      expect(checkbox1).toHaveAttribute('aria-checked', 'true')
      
      const checkbox2 = screen.getByRole('checkbox', { 
        name: /已完成.*观看教学视频 2 个/ 
      })
      expect(checkbox2).toHaveAttribute('aria-checked', 'true')
    })

    it('未完成任务的复选框应该未被选中', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证未完成任务的复选框状态
      const checkbox = screen.getByRole('checkbox', { 
        name: /未完成.*提交动作练习视频/ 
      })
      expect(checkbox).toHaveAttribute('aria-checked', 'false')
    })

    it('复选框应该可以点击', async () => {
      const user = userEvent.setup()
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation()
      
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 点击未完成任务的复选框
      const checkbox = screen.getByRole('checkbox', { 
        name: /未完成.*提交动作练习视频/ 
      })
      await user.click(checkbox)
      
      // 验证点击事件被触发
      expect(consoleSpy).toHaveBeenCalledWith('Toggle task:', 3)
      
      consoleSpy.mockRestore()
    })
  })

  describe('任务完成状态样式', () => {
    it('已完成任务应该有删除线样式', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证已完成任务的文本样式
      const completedTask1 = screen.getByText('完成正手高远球前测')
      expect(completedTask1).toHaveClass('line-through')
      expect(completedTask1).toHaveClass('text-gray-400')
      
      const completedTask2 = screen.getByText('观看教学视频 2 个')
      expect(completedTask2).toHaveClass('line-through')
      expect(completedTask2).toHaveClass('text-gray-400')
    })

    it('未完成任务应该没有删除线样式', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证未完成任务的文本样式
      const pendingTask = screen.getByText('提交动作练习视频')
      expect(pendingTask).not.toHaveClass('line-through')
      expect(pendingTask).toHaveClass('text-gray-900')
    })

    it('已完成任务的复选框应该有主色背景', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证已完成任务的复选框样式
      const checkbox = screen.getByRole('checkbox', { 
        name: /已完成.*完成正手高远球前测/ 
      })
      expect(checkbox).toHaveClass('bg-primary-500')
    })

    it('未完成任务的复选框应该有边框样式', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证未完成任务的复选框样式
      const checkbox = screen.getByRole('checkbox', { 
        name: /未完成.*提交动作练习视频/ 
      })
      expect(checkbox).toHaveClass('border-2')
      expect(checkbox).toHaveClass('border-gray-200')
    })
  })

  describe('无障碍属性', () => {
    it('任务列表应该有正确的 ARIA 标签', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证列表的 ARIA 标签
      const taskList = screen.getByRole('list', { name: '本周任务列表' })
      expect(taskList).toBeInTheDocument()
    })

    it('复选框应该有描述性的 aria-label', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证复选框的 aria-label
      expect(screen.getByRole('checkbox', { 
        name: '已完成: 完成正手高远球前测' 
      })).toBeInTheDocument()
      
      expect(screen.getByRole('checkbox', { 
        name: '已完成: 观看教学视频 2 个' 
      })).toBeInTheDocument()
      
      expect(screen.getByRole('checkbox', { 
        name: '未完成: 提交动作练习视频' 
      })).toBeInTheDocument()
    })

    it('复选框应该有正确的 aria-checked 属性', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证 aria-checked 属性
      const checkboxes = screen.getAllByRole('checkbox')
      const taskCheckboxes = checkboxes.filter(cb => 
        cb.getAttribute('aria-label')?.includes('完成正手高远球前测') ||
        cb.getAttribute('aria-label')?.includes('观看教学视频') ||
        cb.getAttribute('aria-label')?.includes('提交动作练习视频')
      )
      
      expect(taskCheckboxes[0]).toHaveAttribute('aria-checked', 'true')
      expect(taskCheckboxes[1]).toHaveAttribute('aria-checked', 'true')
      expect(taskCheckboxes[2]).toHaveAttribute('aria-checked', 'false')
    })

    it('复选框应该有可见的焦点指示器', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证焦点样式类
      const checkbox = screen.getByRole('checkbox', { 
        name: /未完成.*提交动作练习视频/ 
      })
      expect(checkbox).toHaveClass('focus-visible:ring-2')
      expect(checkbox).toHaveClass('focus-visible:ring-primary-500')
    })

    it('Check 图标应该对屏幕阅读器隐藏', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证 Check 图标有 aria-hidden 属性
      const checkbox = screen.getByRole('checkbox', { 
        name: /已完成.*完成正手高远球前测/ 
      })
      const checkIcon = checkbox.querySelector('svg')
      expect(checkIcon).toHaveAttribute('aria-hidden', 'true')
    })
  })

  describe('卡片容器', () => {
    it('任务列表应该在卡片容器中', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证卡片容器存在
      const taskList = screen.getByRole('list', { name: '本周任务列表' })
      const card = taskList.closest('.card, [class*="card"]')
      expect(card).toBeInTheDocument()
    })

    it('任务项之间应该有适当的间距', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证任务列表容器有间距类
      const taskList = screen.getByRole('list', { name: '本周任务列表' })
      expect(taskList).toHaveClass('space-y-4')
    })
  })

  describe('响应式布局', () => {
    it('任务文本应该使用 flex-1 占据剩余空间', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证任务文本的布局类
      const taskText = screen.getByText('提交动作练习视频')
      expect(taskText).toHaveClass('flex-1')
    })

    it('复选框应该使用 flex-shrink-0 保持固定大小', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证复选框的布局类
      const checkbox = screen.getByRole('checkbox', { 
        name: /未完成.*提交动作练习视频/ 
      })
      expect(checkbox).toHaveClass('flex-shrink-0')
    })
  })

  describe('交互动画', () => {
    it('复选框应该有过渡动画类', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证过渡动画类
      const checkbox = screen.getByRole('checkbox', { 
        name: /未完成.*提交动作练习视频/ 
      })
      expect(checkbox).toHaveClass('transition-all')
      expect(checkbox).toHaveClass('duration-150')
    })

    it('任务文本应该有颜色过渡动画', async () => {
      render(<StudentDashboard />)
      
      // 等待加载完成
      await screen.findByText('本周任务')
      
      // 验证文本过渡动画类
      const taskText = screen.getByText('提交动作练习视频')
      expect(taskText).toHaveClass('transition-colors')
    })
  })
})
