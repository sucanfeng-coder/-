import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { CockpitDashboard } from '../cockpit-dashboard'
import { apiClient } from '@/lib/api'

// Mock the API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    get: jest.fn(),
  },
}))

const mockApiClient = apiClient as jest.Mocked<typeof apiClient>

describe('CockpitDashboard', () => {
  const mockClassData = {
    classId: 'class-1',
    className: 'Test Class',
    teacherId: 'teacher-1',
    studentCount: 25,
    averagePerformance: 85.5,
    averageEngagement: 92.3,
    completionRate: 78.5,
    recentActivities: [
      {
        id: 'activity-1',
        type: 'assessment',
        description: 'Quiz completed by 20 students',
        timestamp: new Date(Date.now() - 3600000), // 1 hour ago
        studentCount: 20,
      },
      {
        id: 'activity-2',
        type: 'lesson',
        description: 'New lesson started',
        timestamp: new Date(Date.now() - 7200000), // 2 hours ago
        studentCount: 25,
      },
    ],
    topPerformers: [
      {
        userId: 'student-1',
        userName: 'Alice Wang',
        avgScore: 95.5,
        skillLevel: 5,
        participation: 98,
      },
      {
        userId: 'student-2',
        userName: 'Bob Chen',
        avgScore: 92.0,
        skillLevel: 4,
        participation: 95,
      },
    ],
    needsAttention: [
      {
        userId: 'student-3',
        userName: 'Charlie Li',
        avgScore: 65.0,
        skillLevel: 2,
        participation: 70,
      },
    ],
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render loading state initially', () => {
    mockApiClient.get.mockImplementation(() => new Promise(() => {}))
    
    render(<CockpitDashboard classId="class-1" />)
    
    // Check for loading animation
    const loadingElement = document.querySelector('.animate-pulse')
    expect(loadingElement).toBeInTheDocument()
  })

  it('should display class overview metrics after loading', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockClassData,
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText(/Class Overview/)).toBeInTheDocument()
    })

    expect(screen.getByText('Test Class')).toBeInTheDocument()
    expect(screen.getByText('25')).toBeInTheDocument() // Student count
    expect(screen.getByText('85.5%')).toBeInTheDocument() // Avg performance
    expect(screen.getByText('78.5%')).toBeInTheDocument() // Completion rate
  })

  it('should display recent activities', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockClassData,
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText('Recent Activities')).toBeInTheDocument()
    })

    expect(screen.getByText('Quiz completed by 20 students')).toBeInTheDocument()
    expect(screen.getByText('New lesson started')).toBeInTheDocument()
  })

  it('should display students needing attention', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockClassData,
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText('Students Needing Attention')).toBeInTheDocument()
    })

    expect(screen.getByText('Charlie Li')).toBeInTheDocument()
    expect(screen.getByText('65.0%')).toBeInTheDocument()
  })

  it('should display top performers with rankings', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockClassData,
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText('Top Performers')).toBeInTheDocument()
    })

    expect(screen.getByText('Alice Wang')).toBeInTheDocument()
    expect(screen.getByText('Bob Chen')).toBeInTheDocument()
    expect(screen.getByText('95.5%')).toBeInTheDocument()
    expect(screen.getByText('92.0%')).toBeInTheDocument()
  })

  it('should show empty state when no activities', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: {
        ...mockClassData,
        recentActivities: [],
      },
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText('No recent activities')).toBeInTheDocument()
    })
  })

  it('should show success message when no students need attention', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: {
        ...mockClassData,
        needsAttention: [],
      },
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText('Great job!')).toBeInTheDocument()
      expect(screen.getByText('All students are on track')).toBeInTheDocument()
    })
  })

  it('should handle API errors gracefully', async () => {
    mockApiClient.get.mockRejectedValue(new Error('Network error'))

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText('Network error')).toBeInTheDocument()
    })

    expect(screen.getByText('Retry')).toBeInTheDocument()
  })

  it('should allow refreshing data', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockClassData,
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText(/Class Overview/)).toBeInTheDocument()
    })

    const refreshButton = screen.getByText('Refresh')
    fireEvent.click(refreshButton)

    await waitFor(() => {
      expect(mockApiClient.get).toHaveBeenCalledTimes(2)
    })
  })

  it('should fetch data when classId changes', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockClassData,
    })

    const { rerender } = render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(mockApiClient.get).toHaveBeenCalledWith('/teaching-cockpit/class/class-1')
    })

    rerender(<CockpitDashboard classId="class-2" />)

    await waitFor(() => {
      expect(mockApiClient.get).toHaveBeenCalledWith('/teaching-cockpit/class/class-2')
    })
  })

  it('should format activity timestamps correctly', async () => {
    const now = new Date()
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: {
        ...mockClassData,
        recentActivities: [
          {
            id: 'activity-1',
            type: 'assessment',
            description: 'Recent activity',
            timestamp: new Date(now.getTime() - 30 * 60000), // 30 minutes ago
          },
          {
            id: 'activity-2',
            type: 'lesson',
            description: 'Hour old activity',
            timestamp: new Date(now.getTime() - 90 * 60000), // 90 minutes ago
          },
        ],
      },
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText(/30m ago/)).toBeInTheDocument()
      expect(screen.getByText(/1h ago/)).toBeInTheDocument()
    })
  })

  it('should display correct activity icons based on type', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: {
        ...mockClassData,
        recentActivities: [
          {
            id: 'activity-1',
            type: 'assessment',
            description: 'Assessment activity',
            timestamp: new Date(),
          },
          {
            id: 'activity-2',
            type: 'lesson',
            description: 'Lesson activity',
            timestamp: new Date(),
          },
          {
            id: 'activity-3',
            type: 'practice',
            description: 'Practice activity',
            timestamp: new Date(),
          },
        ],
      },
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText('Assessment activity')).toBeInTheDocument()
      expect(screen.getByText('Lesson activity')).toBeInTheDocument()
      expect(screen.getByText('Practice activity')).toBeInTheDocument()
    })
  })

  it('should display student metrics correctly', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockClassData,
    })

    render(<CockpitDashboard classId="class-1" />)

    await waitFor(() => {
      expect(screen.getByText('Alice Wang')).toBeInTheDocument()
    })

    // Check for skill level display
    expect(screen.getByText('Level 5')).toBeInTheDocument()
    expect(screen.getByText('Level 4')).toBeInTheDocument()
    
    // Check for participation display
    expect(screen.getByText('98%')).toBeInTheDocument()
    expect(screen.getByText('95%')).toBeInTheDocument()
  })
})
