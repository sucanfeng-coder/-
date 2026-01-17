import { render, screen } from '@testing-library/react'
import { ProgressChart } from '../progress-chart'
import type { PerformanceData } from '@/lib/shared-types/growth-portfolio'

describe('ProgressChart', () => {
  const mockData: PerformanceData[] = [
    {
      date: new Date('2024-01-01'),
      score: 85,
      activitiesCompleted: 5,
      timeSpent: 120,
      skillsImproved: ['发球', '接发球'],
    },
    {
      date: new Date('2024-01-02'),
      score: 90,
      activitiesCompleted: 7,
      timeSpent: 150,
      skillsImproved: ['扣球', '防守'],
    },
    {
      date: new Date('2024-01-03'),
      score: 88,
      activitiesCompleted: 6,
      timeSpent: 135,
      skillsImproved: ['步法'],
    },
  ]

  it('renders with data', () => {
    render(<ProgressChart data={mockData} />)
    expect(screen.getByText('学习进度')).toBeInTheDocument()
  })

  it('renders with custom title', () => {
    render(<ProgressChart data={mockData} title="自定义标题" />)
    expect(screen.getByText('自定义标题')).toBeInTheDocument()
  })

  it('renders chart with empty data', () => {
    render(<ProgressChart data={[]} />)
    expect(screen.getByText('学习进度')).toBeInTheDocument()
  })

  it('handles single data point', () => {
    const singleData = [mockData[0]]
    render(<ProgressChart data={singleData} />)
    expect(screen.getByText('学习进度')).toBeInTheDocument()
  })
})
