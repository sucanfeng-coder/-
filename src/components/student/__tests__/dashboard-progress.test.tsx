/**
 * 学生端仪表板课程进度指示器测试
 * 
 * 测试课程进度圆点时间线的渲染和状态显示
 */

import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'

// 模拟课程进度组件
interface ProgressIndicatorProps {
  lessons: Array<{
    id: string
    weekNumber: number
    title: string
  }>
  currentLessonId: string
  completedCount: number
}

function ProgressIndicator({ lessons, currentLessonId, completedCount }: ProgressIndicatorProps) {
  return (
    <div className="progress-dots overflow-x-auto pb-2 scrollbar-hide">
      {lessons.slice(0, 8).map((lesson, index) => {
        const isComplete = index < completedCount
        const isCurrent = lesson.id === currentLessonId

        return (
          <div key={lesson.id} className="flex flex-col items-center gap-2 min-w-[40px]">
            <div
              className={`progress-dot ${
                isComplete
                  ? 'progress-dot-completed'
                  : isCurrent
                    ? 'progress-dot-current'
                    : 'progress-dot-pending'
              }`}
              role="status"
              aria-label={`第${lesson.weekNumber}周 - ${
                isComplete ? '已完成' : isCurrent ? '当前课程' : '待完成'
              }`}
            />
            <span className={`text-xs ${isComplete || isCurrent ? 'text-gray-900' : 'text-gray-400'}`}>
              {lesson.weekNumber}周
            </span>
          </div>
        )
      })}
      {lessons.length > 8 && (
        <span className="text-xs text-gray-400 whitespace-nowrap ml-2">+{lessons.length - 8}更多</span>
      )}
    </div>
  )
}

describe('课程进度指示器', () => {
  const mockLessons = [
    { id: '1', weekNumber: 1, title: '第1周课程' },
    { id: '2', weekNumber: 2, title: '第2周课程' },
    { id: '3', weekNumber: 3, title: '第3周课程' },
    { id: '4', weekNumber: 4, title: '第4周课程' },
    { id: '5', weekNumber: 5, title: '第5周课程' },
  ]

  it('应该渲染所有课程圆点', () => {
    render(
      <ProgressIndicator
        lessons={mockLessons}
        currentLessonId="3"
        completedCount={2}
      />
    )

    // 验证所有周数标签都显示
    expect(screen.getByText('1周')).toBeInTheDocument()
    expect(screen.getByText('2周')).toBeInTheDocument()
    expect(screen.getByText('3周')).toBeInTheDocument()
    expect(screen.getByText('4周')).toBeInTheDocument()
    expect(screen.getByText('5周')).toBeInTheDocument()
  })

  it('应该正确显示已完成状态', () => {
    render(
      <ProgressIndicator
        lessons={mockLessons}
        currentLessonId="3"
        completedCount={2}
      />
    )

    // 验证已完成课程的 aria-label
    const completedDot1 = screen.getByLabelText('第1周 - 已完成')
    const completedDot2 = screen.getByLabelText('第2周 - 已完成')
    
    expect(completedDot1).toHaveClass('progress-dot-completed')
    expect(completedDot2).toHaveClass('progress-dot-completed')
  })

  it('应该正确显示当前课程状态', () => {
    render(
      <ProgressIndicator
        lessons={mockLessons}
        currentLessonId="3"
        completedCount={2}
      />
    )

    // 验证当前课程的 aria-label
    const currentDot = screen.getByLabelText('第3周 - 当前课程')
    expect(currentDot).toHaveClass('progress-dot-current')
  })

  it('应该正确显示待完成状态', () => {
    render(
      <ProgressIndicator
        lessons={mockLessons}
        currentLessonId="3"
        completedCount={2}
      />
    )

    // 验证待完成课程的 aria-label
    const pendingDot1 = screen.getByLabelText('第4周 - 待完成')
    const pendingDot2 = screen.getByLabelText('第5周 - 待完成')
    
    expect(pendingDot1).toHaveClass('progress-dot-pending')
    expect(pendingDot2).toHaveClass('progress-dot-pending')
  })

  it('当课程超过8个时应该显示"更多"提示', () => {
    const manyLessons = Array.from({ length: 12 }, (_, i) => ({
      id: `${i + 1}`,
      weekNumber: i + 1,
      title: `第${i + 1}周课程`,
    }))

    render(
      <ProgressIndicator
        lessons={manyLessons}
        currentLessonId="3"
        completedCount={2}
      />
    )

    // 验证显示"+4更多"
    expect(screen.getByText('+4更多')).toBeInTheDocument()
  })

  it('当课程不超过8个时不应该显示"更多"提示', () => {
    render(
      <ProgressIndicator
        lessons={mockLessons}
        currentLessonId="3"
        completedCount={2}
      />
    )

    // 验证不显示"更多"
    expect(screen.queryByText(/\+\d+更多/)).not.toBeInTheDocument()
  })

  it('应该为每个圆点添加无障碍属性', () => {
    render(
      <ProgressIndicator
        lessons={mockLessons}
        currentLessonId="3"
        completedCount={2}
      />
    )

    // 验证所有圆点都有 role="status"
    const dots = screen.getAllByRole('status')
    expect(dots).toHaveLength(5)

    // 验证每个圆点都有 aria-label
    dots.forEach((dot) => {
      expect(dot).toHaveAttribute('aria-label')
    })
  })

  it('已完成和当前课程的周数标签应该使用深色文字', () => {
    const { container } = render(
      <ProgressIndicator
        lessons={mockLessons}
        currentLessonId="3"
        completedCount={2}
      />
    )

    // 获取所有周数标签
    const weekLabels = container.querySelectorAll('.text-xs')
    
    // 前3个（已完成2个+当前1个）应该是深色
    expect(weekLabels[0]).toHaveClass('text-gray-900')
    expect(weekLabels[1]).toHaveClass('text-gray-900')
    expect(weekLabels[2]).toHaveClass('text-gray-900')
    
    // 后2个（待完成）应该是浅色
    expect(weekLabels[3]).toHaveClass('text-gray-400')
    expect(weekLabels[4]).toHaveClass('text-gray-400')
  })
})
