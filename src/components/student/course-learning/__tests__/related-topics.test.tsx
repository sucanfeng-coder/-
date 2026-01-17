import { render, screen, fireEvent } from '@testing-library/react'
import { RelatedTopics } from '../related-topics'
import type { TopicNode, TopicRecommendation } from '@/lib/shared-types/course-learning'

describe('RelatedTopics', () => {
  const mockOnTopicClick = jest.fn()

  const mockPrerequisites: TopicNode[] = [
    {
      id: 'prereq-1',
      title: '基础知识',
      description: '羽毛球基础',
      category: 'basics',
      difficulty: 2,
      estimatedDuration: 30,
    },
  ]

  const mockRecommendations: TopicRecommendation[] = [
    {
      topic: {
        id: 'rec-1',
        title: '进阶技术',
        description: '高级技术讲解',
        category: 'advanced',
        difficulty: 7,
        estimatedDuration: 45,
      },
      reason: '推荐学习',
      relevanceScore: 85,
    },
    {
      topic: {
        id: 'rec-2',
        title: '相关技巧',
        description: '相关技巧说明',
        category: 'skills',
        difficulty: 4,
        estimatedDuration: 20,
      },
      reason: '相关内容',
      relevanceScore: 70,
    },
  ]

  beforeEach(() => {
    mockOnTopicClick.mockClear()
  })

  it('should render nothing when no recommendations or prerequisites', () => {
    const { container } = render(
      <RelatedTopics
        recommendations={[]}
        prerequisites={[]}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(container.firstChild).toBeNull()
  })

  it('should render prerequisites section when provided', () => {
    render(
      <RelatedTopics
        recommendations={[]}
        prerequisites={mockPrerequisites}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(screen.getByText('前置知识')).toBeInTheDocument()
    expect(screen.getByText('基础知识')).toBeInTheDocument()
    expect(screen.getByText('建议先学习以下主题，以便更好地理解当前内容')).toBeInTheDocument()
  })

  it('should render recommendations section when provided', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(screen.getByRole('heading', { name: '推荐学习' })).toBeInTheDocument()
    expect(screen.getByText('进阶技术')).toBeInTheDocument()
    expect(screen.getByText('相关技巧')).toBeInTheDocument()
  })

  it('should display difficulty levels correctly', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        prerequisites={mockPrerequisites}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(screen.getByText('初级')).toBeInTheDocument() // difficulty 2
    expect(screen.getByText('中级')).toBeInTheDocument() // difficulty 4
    expect(screen.getByText('高级')).toBeInTheDocument() // difficulty 7
  })

  it('should display estimated duration for all topics', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        prerequisites={mockPrerequisites}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(screen.getByText('约 30 分钟')).toBeInTheDocument()
    expect(screen.getByText('约 45 分钟')).toBeInTheDocument()
    expect(screen.getByText('约 20 分钟')).toBeInTheDocument()
  })

  it('should call onTopicClick when prerequisite is clicked', () => {
    render(
      <RelatedTopics
        recommendations={[]}
        prerequisites={mockPrerequisites}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    const prerequisiteCard = screen.getByText('基础知识').closest('div')
    fireEvent.click(prerequisiteCard!)
    
    expect(mockOnTopicClick).toHaveBeenCalledWith('prereq-1')
  })

  it('should call onTopicClick when recommendation is clicked', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    const recommendationCard = screen.getByText('进阶技术').closest('div')
    fireEvent.click(recommendationCard!)
    
    expect(mockOnTopicClick).toHaveBeenCalledWith('rec-1')
  })

  it('should display relevance score for recommendations', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(screen.getByText('85%')).toBeInTheDocument()
    expect(screen.getByText('70%')).toBeInTheDocument()
  })

  it('should sort recommendations by relevance score descending', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    const titles = screen.getAllByRole('heading', { level: 4 })
    const recommendationTitles = titles.filter(h => 
      h.textContent === '进阶技术' || h.textContent === '相关技巧'
    )
    
    // First should be higher relevance score (85%)
    expect(recommendationTitles[0]).toHaveTextContent('进阶技术')
    expect(recommendationTitles[1]).toHaveTextContent('相关技巧')
  })

  it('should display topic descriptions in recommendations', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(screen.getByText('高级技术讲解')).toBeInTheDocument()
    expect(screen.getByText('相关技巧说明')).toBeInTheDocument()
  })

  it('should display reason for recommendations', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    // Check for heading
    expect(screen.getByRole('heading', { name: '推荐学习' })).toBeInTheDocument()
    // Check for reason text in the recommendation cards
    const reasonTexts = screen.getAllByText('推荐学习')
    expect(reasonTexts.length).toBeGreaterThan(0)
    expect(screen.getByText('相关内容')).toBeInTheDocument()
  })

  it('should render both prerequisites and recommendations together', () => {
    render(
      <RelatedTopics
        recommendations={mockRecommendations}
        prerequisites={mockPrerequisites}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(screen.getByRole('heading', { name: '前置知识' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '推荐学习' })).toBeInTheDocument()
    expect(screen.getByText('基础知识')).toBeInTheDocument()
    expect(screen.getByText('进阶技术')).toBeInTheDocument()
  })

  it('should handle recommendations with zero relevance score', () => {
    const zeroScoreRec: TopicRecommendation[] = [
      {
        topic: {
          id: 'rec-3',
          title: '其他主题',
          description: '其他内容',
          category: 'other',
          difficulty: 5,
          estimatedDuration: 15,
        },
        reason: '其他推荐',
        relevanceScore: 0,
      },
    ]
    
    render(
      <RelatedTopics
        recommendations={zeroScoreRec}
        onTopicClick={mockOnTopicClick}
      />
    )
    
    expect(screen.getByText('其他主题')).toBeInTheDocument()
    // Relevance score of 0 should not render the relevance bar (only > 0)
    expect(screen.queryByText('相关度')).not.toBeInTheDocument()
  })
})
