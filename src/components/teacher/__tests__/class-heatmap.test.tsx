import React from 'react'
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ClassHeatmap } from '../class-heatmap'
import { apiClient } from '@/lib/api'

// Mock the API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    get: jest.fn(),
  },
}))

const mockApiClient = apiClient as jest.Mocked<typeof apiClient>

describe('ClassHeatmap', () => {
  const mockClassId = 'class-123'
  const mockStudentIds = ['student-1', 'student-2', 'student-3']
  const mockStudentNames = [
    { id: 'student-1', name: '张三' },
    { id: 'student-2', name: '李四' },
    { id: 'student-3', name: '王五' },
  ]

  const mockHeatmapData = {
    skills: ['正手发球', '反手发球', '高远球'],
    students: ['student-1', 'student-2', 'student-3'],
    data: [
      [0.8, 0.6, 0.9],
      [0.5, 0.7, 0.6],
      [0.3, 0.4, 0.5],
    ],
    weakSkills: ['反手发球'],
    skillDetails: {
      '正手发球': {
        avgMastery: 0.75,
        studentCount: 3,
        commonMistakes: [],
      },
      '反手发球': {
        avgMastery: 0.45,
        studentCount: 3,
        commonMistakes: [
          { id: '1', name: '动作不规范', category: '技术', description: '需要纠正' },
        ],
      },
    },
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render loading state initially', () => {
    mockApiClient.get.mockImplementation(() => new Promise(() => {}))
    
    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    expect(screen.getByText('加载热力图数据...')).toBeInTheDocument()
  })

  it('should render heatmap data successfully', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('班级技能热力图')).toBeInTheDocument()
    })

    // Check if student names are displayed
    expect(screen.getByText('张三')).toBeInTheDocument()
    expect(screen.getByText('李四')).toBeInTheDocument()
    expect(screen.getByText('王五')).toBeInTheDocument()

    // Check if skills are displayed (using getAllByText since skills appear in multiple places)
    expect(screen.getAllByText('正手发球').length).toBeGreaterThan(0)
    expect(screen.getAllByText('反手发球').length).toBeGreaterThan(0)
    expect(screen.getAllByText('高远球').length).toBeGreaterThan(0)
  })

  it('should display error message when API fails', async () => {
    mockApiClient.get.mockRejectedValue(new Error('API Error'))

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('获取班级热力图数据失败')).toBeInTheDocument()
    })
  })

  it('should display error when classId or studentIds are missing', async () => {
    render(
      <ClassHeatmap
        classId=""
        studentIds={[]}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('缺少班级或学生信息')).toBeInTheDocument()
    })
  })

  it('should support different metric views', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
        metric="performance"
      />
    )

    await waitFor(() => {
      expect(screen.getByText('班级技能热力图')).toBeInTheDocument()
    })

    // Check if metric buttons are displayed
    expect(screen.getByText('学习表现')).toBeInTheDocument()
    expect(screen.getByText('参与度')).toBeInTheDocument()
    expect(screen.getByText('进步幅度')).toBeInTheDocument()
  })

  it('should switch metrics when metric button is clicked', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('班级技能热力图')).toBeInTheDocument()
    })

    // Click on engagement metric
    const engagementButton = screen.getByText('参与度')
    fireEvent.click(engagementButton)

    // Verify API was called with new metric
    await waitFor(() => {
      expect(mockApiClient.get).toHaveBeenCalledWith(
        expect.stringContaining('metric=engagement')
      )
    })
  })

  it('should handle skill click and display skill details', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    const onSkillClick = jest.fn()

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
        onSkillClick={onSkillClick}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('班级技能热力图')).toBeInTheDocument()
    })

    // Click on a skill (use the first occurrence in the header)
    const skillButtons = screen.getAllByText('反手发球')
    const skillButton = skillButtons[0] // Get the header button
    fireEvent.click(skillButton)

    // Verify callback was called
    expect(onSkillClick).toHaveBeenCalledWith('反手发球', mockHeatmapData.skillDetails['反手发球'])

    // Verify skill details are displayed
    await waitFor(() => {
      expect(screen.getByText('反手发球 详情')).toBeInTheDocument()
    })
  })

  it('should handle cell click for interactive cells', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    const onCellClick = jest.fn()

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
        onCellClick={onCellClick}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('班级技能热力图')).toBeInTheDocument()
    })

    // Find and click a cell (value 80 for student-1, skill 正手发球)
    const cell = screen.getByText('80')
    fireEvent.click(cell)

    // Verify callback was called with correct parameters
    expect(onCellClick).toHaveBeenCalledWith('student-1', '正手发球', 0.8)
  })

  it('should display weak skills section', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('需要重点关注的薄弱技能')).toBeInTheDocument()
    })

    // Check if weak skill is displayed
    const weakSkillBadges = screen.getAllByText('反手发球')
    expect(weakSkillBadges.length).toBeGreaterThan(0)
  })

  it('should refresh data when refresh button is clicked', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('班级技能热力图')).toBeInTheDocument()
    })

    // Clear previous calls
    mockApiClient.get.mockClear()

    // Click refresh button
    const refreshButton = screen.getByTitle('刷新数据')
    fireEvent.click(refreshButton)

    // Verify API was called again
    await waitFor(() => {
      expect(mockApiClient.get).toHaveBeenCalled()
    })
  })

  it('should display statistics cards', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('学生数')).toBeInTheDocument()
      expect(screen.getByText('技能数')).toBeInTheDocument()
      expect(screen.getByText('平均掌握')).toBeInTheDocument()
      expect(screen.getByText('薄弱技能')).toBeInTheDocument()
    })
  })

  it('should fallback to knowledge-graph API if teaching-cockpit fails', async () => {
    // First call fails (teaching-cockpit)
    mockApiClient.get
      .mockRejectedValueOnce(new Error('Teaching cockpit error'))
      // Second call succeeds (knowledge-graph)
      .mockResolvedValueOnce({
        success: true,
        data: mockHeatmapData,
      })

    render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('班级技能热力图')).toBeInTheDocument()
    })

    // Verify both APIs were called
    expect(mockApiClient.get).toHaveBeenCalledTimes(2)
    expect(mockApiClient.get).toHaveBeenNthCalledWith(
      1,
      expect.stringContaining('teaching-cockpit/heatmap')
    )
    expect(mockApiClient.get).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('knowledge-graph/class-heatmap')
    )
  })

  it('should display color-coded cells based on values', async () => {
    mockApiClient.get.mockResolvedValue({
      success: true,
      data: mockHeatmapData,
    })

    const { container } = render(
      <ClassHeatmap
        classId={mockClassId}
        studentIds={mockStudentIds}
        studentNames={mockStudentNames}
      />
    )

    await waitFor(() => {
      expect(screen.getByText('班级技能热力图')).toBeInTheDocument()
    })

    // Check if cells have appropriate color classes
    const highValueCell = screen.getByText('90') // 0.9 value
    expect(highValueCell).toHaveClass('bg-green-500')

    const mediumValueCells = screen.getAllByText('60') // 0.6 value (multiple cells)
    expect(mediumValueCells[0]).toHaveClass('bg-green-400')

    const lowValueCell = screen.getByText('30') // 0.3 value (20-40% range = orange)
    expect(lowValueCell).toHaveClass('bg-orange-400')
  })
})
