import { render, screen } from '@testing-library/react'
import { HistoricalData } from '../historical-data'
import type { PerformanceData } from '@/lib/shared-types/growth-portfolio'

describe('HistoricalData', () => {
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
    render(<HistoricalData data={mockData} />)
    expect(screen.getByText('历史表现')).toBeInTheDocument()
  })

  it('renders with custom title', () => {
    render(<HistoricalData data={mockData} title="表现分析" />)
    expect(screen.getByText('表现分析')).toBeInTheDocument()
  })

  it('renders summary statistics', () => {
    render(<HistoricalData data={mockData} />)
    expect(screen.getByText('平均分数')).toBeInTheDocument()
    expect(screen.getByText('总活动数')).toBeInTheDocument()
    expect(screen.getByText('总时长')).toBeInTheDocument()
    expect(screen.getByText('提升技能')).toBeInTheDocument()
  })

  it('calculates correct average score', () => {
    render(<HistoricalData data={mockData} />)
    // Average: (85 + 90 + 88) / 3 = 87.7
    expect(screen.getByText('87.7')).toBeInTheDocument()
  })

  it('calculates correct total activities', () => {
    render(<HistoricalData data={mockData} />)
    // Total: 5 + 7 + 6 = 18
    expect(screen.getByText('18')).toBeInTheDocument()
  })

  it('calculates correct total time in hours', () => {
    render(<HistoricalData data={mockData} />)
    // Total: (120 + 150 + 135) / 60 = 6.75 ≈ 7h
    expect(screen.getByText(/7h/)).toBeInTheDocument()
  })

  it('calculates correct total skills improved', () => {
    render(<HistoricalData data={mockData} />)
    // Total: 2 + 2 + 1 = 5
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('hides time spent when showTimeSpent is false', () => {
    render(<HistoricalData data={mockData} showTimeSpent={false} />)
    expect(screen.queryByText('总时长')).not.toBeInTheDocument()
    expect(screen.queryByText('活动与学习时长')).not.toBeInTheDocument()
  })

  it('shows time spent section when showTimeSpent is true', () => {
    render(<HistoricalData data={mockData} showTimeSpent={true} />)
    expect(screen.getByText('活动与学习时长')).toBeInTheDocument()
  })

  it('renders with empty data', () => {
    render(<HistoricalData data={[]} />)
    expect(screen.getByText('历史表现')).toBeInTheDocument()
  })

  it('handles single data point', () => {
    const singleData = [mockData[0]]
    render(<HistoricalData data={singleData} />)
    expect(screen.getByText('历史表现')).toBeInTheDocument()
    // Average score should be 85
    expect(screen.getByText('85.0')).toBeInTheDocument()
  })
})
