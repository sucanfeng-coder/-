import { render, screen } from '@testing-library/react'
import { ProgressTracker } from '../progress-tracker'

describe('ProgressTracker', () => {
  const defaultProps = {
    completedTopics: ['topic-1', 'topic-2'],
    inProgressTopics: ['topic-3'],
    totalTopics: 10,
    completionPercentage: 20,
  }

  it('should render progress tracker with correct completion percentage', () => {
    render(<ProgressTracker {...defaultProps} />)
    
    expect(screen.getByText('20%')).toBeInTheDocument()
    expect(screen.getByText('学习进度')).toBeInTheDocument()
  })

  it('should display correct completed topics count', () => {
    render(<ProgressTracker {...defaultProps} />)
    
    expect(screen.getByText('2 / 10')).toBeInTheDocument()
    expect(screen.getByText('已完成')).toBeInTheDocument()
  })

  it('should display correct in-progress topics count', () => {
    render(<ProgressTracker {...defaultProps} />)
    
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('进行中')).toBeInTheDocument()
  })

  it('should display total time spent across all topics', () => {
    const timeSpentByTopic = {
      'topic-1': 30,
      'topic-2': 45,
      'topic-3': 15,
    }
    
    render(
      <ProgressTracker
        {...defaultProps}
        timeSpentByTopic={timeSpentByTopic}
      />
    )
    
    // Total: 90 minutes = 1小时30分钟
    expect(screen.getByText('1小时30分钟')).toBeInTheDocument()
  })

  it('should format time correctly for less than 60 minutes', () => {
    const timeSpentByTopic = {
      'topic-1': 45,
    }
    
    render(
      <ProgressTracker
        {...defaultProps}
        timeSpentByTopic={timeSpentByTopic}
      />
    )
    
    expect(screen.getByText('45分钟')).toBeInTheDocument()
  })

  it('should format time correctly for exact hours', () => {
    const timeSpentByTopic = {
      'topic-1': 120,
    }
    
    render(
      <ProgressTracker
        {...defaultProps}
        timeSpentByTopic={timeSpentByTopic}
      />
    )
    
    expect(screen.getByText('2小时')).toBeInTheDocument()
  })

  it('should display current topic time spent when provided', () => {
    render(
      <ProgressTracker
        {...defaultProps}
        currentTopicId="topic-3"
        currentTopicTimeSpent={25}
      />
    )
    
    expect(screen.getByText('本主题学习时长')).toBeInTheDocument()
    expect(screen.getByText('25分钟')).toBeInTheDocument()
  })

  it('should not display current topic section when no current topic', () => {
    render(<ProgressTracker {...defaultProps} />)
    
    expect(screen.queryByText('本主题学习时长')).not.toBeInTheDocument()
  })

  it('should render progress bar with correct width', () => {
    const { container } = render(<ProgressTracker {...defaultProps} />)
    
    const progressBar = container.querySelector('.bg-blue-600')
    expect(progressBar).toHaveStyle({ width: '20%' })
  })

  it('should handle zero completion percentage', () => {
    render(
      <ProgressTracker
        {...defaultProps}
        completedTopics={[]}
        completionPercentage={0}
      />
    )
    
    expect(screen.getByText('0%')).toBeInTheDocument()
    expect(screen.getByText('0 / 10')).toBeInTheDocument()
  })

  it('should handle 100% completion', () => {
    render(
      <ProgressTracker
        {...defaultProps}
        completedTopics={Array.from({ length: 10 }, (_, i) => `topic-${i}`)}
        inProgressTopics={[]}
        completionPercentage={100}
      />
    )
    
    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(screen.getByText('10 / 10')).toBeInTheDocument()
  })

  it('should display zero time when no time spent', () => {
    render(<ProgressTracker {...defaultProps} />)
    
    expect(screen.getByText('0分钟')).toBeInTheDocument()
  })
})
