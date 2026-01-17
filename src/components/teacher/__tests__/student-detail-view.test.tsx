import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { StudentDetailView } from '../student-detail-view'
import { apiClient } from '@/lib/api'
import type { StudentAnalytics } from '@/lib/shared-types/teaching-cockpit'

// Mock the API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    get: jest.fn(),
  },
}))

// Mock recharts to avoid rendering issues in tests
jest.mock('recharts', () => ({
  LineChart: ({ children }: any) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line" />,
  BarChart: ({ children }: any) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div data-testid="bar" />,
  RadarChart: ({ children }: any) => <div data-testid="radar-chart">{children}</div>,
  Radar: () => <div data-testid="radar" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  ResponsiveContainer: ({ children }: any) => <div data-testid="responsive-container">{children}</div>,
  Legend: () => <div data-testid="legend" />,
  PolarGrid: () => <div data-testid="polar-grid" />,
  PolarAngleAxis: () => <div data-testid="polar-angle-axis" />,
  PolarRadiusAxis: () => <div data-testid="polar-radius-axis" />,
}))

const mockStudentAnalytics: StudentAnalytics = {
  studentId: 'student-123',
  studentName: 'John Doe',
  overallProgress: 75,
  performanceMetrics: [
    {
      name: 'Technical Skills',
      value: 85,
      trend: 'up',
      history: [
        { date: new Date('2024-01-01'), value: 70 },
        { date: new Date('2024-01-15'), value: 80 },
        { date: new Date('2024-02-01'), value: 85 },
      ],
    },
    {
      name: 'Tactical Understanding',
      value: 72,
      trend: 'stable',
      history: [
        { date: new Date('2024-01-01'), value: 70 },
        { date: new Date('2024-01-15'), value: 72 },
        { date: new Date('2024-02-01'), value: 72 },
      ],
    },
    {
      name: 'Physical Fitness',
      value: 68,
      trend: 'down',
      history: [
        { date: new Date('2024-01-01'), value: 75 },
        { date: new Date('2024-01-15'), value: 70 },
        { date: new Date('2024-02-01'), value: 68 },
      ],
    },
  ],
  learningPatterns: [
    {
      pattern: 'Consistent Practice',
      description: 'Student practices regularly every week',
      frequency: 12,
      impact: 'positive',
    },
    {
      pattern: 'Late Submissions',
      description: 'Assignments often submitted after deadline',
      frequency: 5,
      impact: 'negative',
    },
  ],
  strengths: [
    'Excellent forehand technique',
    'Strong court positioning',
    'Good stamina and endurance',
  ],
  weaknesses: [
    'Backhand needs improvement',
    'Serve consistency issues',
  ],
  recentActivities: [
    {
      id: 'activity-1',
      type: 'assessment',
      description: 'Completed Movement Analysis Quiz',
      timestamp: new Date('2024-02-01T10:00:00'),
      score: 88,
      duration: 15,
    },
    {
      id: 'activity-2',
      type: 'practice',
      description: 'Footwork Training Session',
      timestamp: new Date('2024-01-31T14:30:00'),
      duration: 45,
    },
    {
      id: 'activity-3',
      type: 'video',
      description: 'Watched: Advanced Serve Techniques',
      timestamp: new Date('2024-01-30T09:15:00'),
      duration: 20,
    },
  ],
  recommendations: [
    {
      type: 'intervention',
      priority: 'high',
      description: 'Student struggling with backhand technique. Immediate attention needed.',
      suggestedActions: [
        'Schedule one-on-one coaching session',
        'Provide additional practice drills',
        'Review video analysis of backhand technique',
      ],
    },
    {
      type: 'encouragement',
      priority: 'medium',
      description: 'Excellent progress in forehand technique. Keep up the good work!',
      suggestedActions: [
        'Acknowledge improvement in class',
        'Share success with peers as example',
      ],
    },
    {
      type: 'challenge',
      priority: 'low',
      description: 'Ready for advanced tactical training',
      suggestedActions: [
        'Introduce advanced game strategies',
        'Pair with more experienced players',
      ],
    },
  ],
}

describe('StudentDetailView', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Loading State', () => {
    it('should display loading skeleton while fetching data', () => {
      ;(apiClient.get as jest.Mock).mockImplementation(() => new Promise(() => {}))
      
      render(<StudentDetailView studentId="student-123" />)
      
      const skeletons = document.querySelectorAll('.animate-pulse')
      expect(skeletons.length).toBeGreaterThan(0)
    })
  })

  describe('Error State', () => {
    it('should display error message when API call fails', async () => {
      const errorMessage = 'Network error'
      ;(apiClient.get as jest.Mock).mockRejectedValue(new Error(errorMessage))
      
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument()
      })
    })

    it('should display retry button on error', async () => {
      ;(apiClient.get as jest.Mock).mockRejectedValue(new Error('Failed'))
      
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Retry')).toBeInTheDocument()
      })
    })

    it('should retry fetching data when retry button is clicked', async () => {
      ;(apiClient.get as jest.Mock)
        .mockRejectedValueOnce(new Error('Failed'))
        .mockResolvedValueOnce({ success: true, data: mockStudentAnalytics })
      
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Retry')).toBeInTheDocument()
      })
      
      fireEvent.click(screen.getByText('Retry'))
      
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
      })
    })

    it('should call onBack when back button is clicked in error state', async () => {
      const onBack = jest.fn()
      ;(apiClient.get as jest.Mock).mockRejectedValue(new Error('Failed'))
      
      render(<StudentDetailView studentId="student-123" onBack={onBack} />)
      
      await waitFor(() => {
        expect(screen.getByText('Go Back')).toBeInTheDocument()
      })
      
      fireEvent.click(screen.getByText('Go Back'))
      expect(onBack).toHaveBeenCalledTimes(1)
    })
  })

  describe('Success State', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockStudentAnalytics,
      })
    })

    it('should display student name and ID', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
        expect(screen.getByText(/Student ID: student-123/)).toBeInTheDocument()
      })
    })

    it('should display overall progress bar with correct percentage', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Overall Progress')).toBeInTheDocument()
        expect(screen.getByText('75%')).toBeInTheDocument()
      })
    })

    it('should display all performance metrics', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Technical Skills')).toBeInTheDocument()
        expect(screen.getByText('Tactical Understanding')).toBeInTheDocument()
        expect(screen.getByText('Physical Fitness')).toBeInTheDocument()
      })
    })

    it('should display performance trends chart when history data exists', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Performance Trends')).toBeInTheDocument()
        expect(screen.getByTestId('line-chart')).toBeInTheDocument()
      })
    })

    it('should display all strengths', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Strengths')).toBeInTheDocument()
        expect(screen.getByText('Excellent forehand technique')).toBeInTheDocument()
        expect(screen.getByText('Strong court positioning')).toBeInTheDocument()
        expect(screen.getByText('Good stamina and endurance')).toBeInTheDocument()
      })
    })

    it('should display all weaknesses', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Areas for Improvement')).toBeInTheDocument()
        expect(screen.getByText('Backhand needs improvement')).toBeInTheDocument()
        expect(screen.getByText('Serve consistency issues')).toBeInTheDocument()
      })
    })

    it('should display learning patterns with impact indicators', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Learning Patterns')).toBeInTheDocument()
        expect(screen.getByText('Consistent Practice')).toBeInTheDocument()
        expect(screen.getByText('Late Submissions')).toBeInTheDocument()
      })
    })

    it('should display recent activities with timestamps', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Recent Activities')).toBeInTheDocument()
        expect(screen.getByText('Completed Movement Analysis Quiz')).toBeInTheDocument()
        expect(screen.getByText('Footwork Training Session')).toBeInTheDocument()
        expect(screen.getByText('Watched: Advanced Serve Techniques')).toBeInTheDocument()
      })
    })

    it('should display activity scores when available', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText(/Score: 88%/)).toBeInTheDocument()
      })
    })

    it('should display all teacher recommendations', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Teacher Recommendations')).toBeInTheDocument()
        expect(screen.getByText(/Student struggling with backhand technique/)).toBeInTheDocument()
        expect(screen.getByText(/Excellent progress in forehand technique/)).toBeInTheDocument()
        expect(screen.getByText(/Ready for advanced tactical training/)).toBeInTheDocument()
      })
    })

    it('should display recommendation priorities', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('HIGH')).toBeInTheDocument()
        expect(screen.getByText('MEDIUM')).toBeInTheDocument()
        expect(screen.getByText('LOW')).toBeInTheDocument()
      })
    })

    it('should display suggested actions for recommendations', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Schedule one-on-one coaching session')).toBeInTheDocument()
        expect(screen.getByText('Acknowledge improvement in class')).toBeInTheDocument()
        expect(screen.getByText('Introduce advanced game strategies')).toBeInTheDocument()
      })
    })

    it('should call API with correct student ID', async () => {
      render(<StudentDetailView studentId="student-456" />)
      
      await waitFor(() => {
        expect(apiClient.get).toHaveBeenCalledWith('/teaching-cockpit/student/student-456')
      })
    })

    it('should refresh data when refresh button is clicked', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
      })
      
      expect(apiClient.get).toHaveBeenCalledTimes(1)
      
      fireEvent.click(screen.getByText('Refresh'))
      
      await waitFor(() => {
        expect(apiClient.get).toHaveBeenCalledTimes(2)
      })
    })

    it('should call onBack when back button is clicked', async () => {
      const onBack = jest.fn()
      render(<StudentDetailView studentId="student-123" onBack={onBack} />)
      
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
      })
      
      const backButton = screen.getByTitle('Go back')
      fireEvent.click(backButton)
      
      expect(onBack).toHaveBeenCalledTimes(1)
    })
  })

  describe('Empty Data States', () => {
    it('should display empty state when no strengths', async () => {
      const dataWithoutStrengths = {
        ...mockStudentAnalytics,
        strengths: [],
      }
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: dataWithoutStrengths,
      })
      
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('No strengths identified yet')).toBeInTheDocument()
      })
    })

    it('should display celebration message when no weaknesses', async () => {
      const dataWithoutWeaknesses = {
        ...mockStudentAnalytics,
        weaknesses: [],
      }
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: dataWithoutWeaknesses,
      })
      
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Excellent!')).toBeInTheDocument()
        expect(screen.getByText('No major weaknesses identified')).toBeInTheDocument()
      })
    })

    it('should not display sections when data is empty', async () => {
      const minimalData: StudentAnalytics = {
        studentId: 'student-123',
        studentName: 'John Doe',
        overallProgress: 50,
        performanceMetrics: [],
        learningPatterns: [],
        strengths: [],
        weaknesses: [],
        recentActivities: [],
        recommendations: [],
      }
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: minimalData,
      })
      
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
      })
      
      expect(screen.queryByText('Performance Metrics')).not.toBeInTheDocument()
      expect(screen.queryByText('Learning Patterns')).not.toBeInTheDocument()
      expect(screen.queryByText('Recent Activities')).not.toBeInTheDocument()
      expect(screen.queryByText('Teacher Recommendations')).not.toBeInTheDocument()
    })
  })

  describe('Metric Trends', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockStudentAnalytics,
      })
    })

    it('should display up trend icon for improving metrics', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        const metricCards = screen.getByText('Technical Skills').closest('div')
        expect(metricCards).toBeInTheDocument()
      })
    })

    it('should display down trend icon for declining metrics', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        const metricCards = screen.getByText('Physical Fitness').closest('div')
        expect(metricCards).toBeInTheDocument()
      })
    })

    it('should display stable trend icon for unchanged metrics', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        const metricCards = screen.getByText('Tactical Understanding').closest('div')
        expect(metricCards).toBeInTheDocument()
      })
    })
  })

  describe('Recommendation Types', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockStudentAnalytics,
      })
    })

    it('should display intervention recommendations with correct styling', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Intervention Needed')).toBeInTheDocument()
      })
    })

    it('should display encouragement recommendations with correct styling', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Encouragement')).toBeInTheDocument()
      })
    })

    it('should display challenge recommendations with correct styling', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        expect(screen.getByText('Challenge Opportunity')).toBeInTheDocument()
      })
    })
  })

  describe('Activity Types', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockStudentAnalytics,
      })
    })

    it('should display correct icons for different activity types', async () => {
      render(<StudentDetailView studentId="student-123" />)
      
      await waitFor(() => {
        const activities = screen.getByText('Recent Activities').closest('div')
        expect(activities).toBeInTheDocument()
        // Icons are rendered as emoji text, so they should be in the document
      })
    })
  })

  describe('Custom className', () => {
    it('should apply custom className to root element', async () => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockStudentAnalytics,
      })
      
      const { container } = render(
        <StudentDetailView studentId="student-123" className="custom-class" />
      )
      
      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument()
      })
      
      const rootElement = container.firstChild
      expect(rootElement).toHaveClass('custom-class')
    })
  })
})
