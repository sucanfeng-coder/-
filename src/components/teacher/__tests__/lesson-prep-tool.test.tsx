import React from 'react'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import '@testing-library/jest-dom'
import { LessonPrepTool } from '../lesson-prep-tool'
import { apiClient } from '@/lib/api'

// Mock the API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    post: jest.fn(),
  },
}))

const mockApiClient = apiClient as jest.Mocked<typeof apiClient>

describe('LessonPrepTool', () => {
  const defaultProps = {
    classId: 'class-123',
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  afterEach(() => {
    cleanup()
  })

  describe('Initial Render', () => {
    it('should render the component with title and form', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      expect(screen.getByText('Lesson Preparation Tool')).toBeInTheDocument()
      expect(screen.getByText('Generate comprehensive lesson plans with activities and resources')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('e.g., Badminton Forehand Technique')).toBeInTheDocument()
    })

    it('should render all form inputs', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      expect(screen.getByLabelText(/Topic \/ Lesson Title/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Duration \(minutes\)/i)).toBeInTheDocument()
      expect(screen.getByLabelText(/Class Level/i)).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Add a learning objective...')).toBeInTheDocument()
    })

    it('should have generate button disabled when topic is empty', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      expect(generateButton).toBeDisabled()
    })
  })

  describe('Form Interactions', () => {
    it('should enable generate button when topic is entered', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Badminton Basics' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      expect(generateButton).not.toBeDisabled()
    })

    it('should update duration when selected', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const durationSelect = screen.getByLabelText(/Duration \(minutes\)/i)
      fireEvent.change(durationSelect, { target: { value: '60' } })
      
      expect(durationSelect).toHaveValue('60')
    })

    it('should update class level when selected', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const levelSelect = screen.getByLabelText(/Class Level/i)
      fireEvent.change(levelSelect, { target: { value: 'advanced' } })
      
      expect(levelSelect).toHaveValue('advanced')
    })

    it('should add custom learning objective', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const objectiveInput = screen.getByPlaceholderText('Add a learning objective...')
      const addButton = screen.getByRole('button', { name: /Add/i })
      
      fireEvent.change(objectiveInput, { target: { value: 'Master forehand grip' } })
      fireEvent.click(addButton)
      
      expect(screen.getByText('Master forehand grip')).toBeInTheDocument()
      expect(objectiveInput).toHaveValue('')
    })

    it('should add objective on Enter key press', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const objectiveInput = screen.getByPlaceholderText('Add a learning objective...')
      
      fireEvent.change(objectiveInput, { target: { value: 'Improve footwork' } })
      fireEvent.keyPress(objectiveInput, { key: 'Enter', code: 'Enter', charCode: 13 })
      
      expect(screen.getByText('Improve footwork')).toBeInTheDocument()
    })

    it('should remove custom learning objective', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const objectiveInput = screen.getByPlaceholderText('Add a learning objective...')
      const addButton = screen.getByRole('button', { name: /Add/i })
      
      fireEvent.change(objectiveInput, { target: { value: 'Test objective' } })
      fireEvent.click(addButton)
      
      const removeButton = screen.getByRole('button', { name: /Remove/i })
      fireEvent.click(removeButton)
      
      expect(screen.queryByText('Test objective')).not.toBeInTheDocument()
    })

    it('should not add duplicate objectives', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const objectiveInput = screen.getByPlaceholderText('Add a learning objective...')
      const addButton = screen.getByRole('button', { name: /Add/i })
      
      fireEvent.change(objectiveInput, { target: { value: 'Same objective' } })
      fireEvent.click(addButton)
      
      fireEvent.change(objectiveInput, { target: { value: 'Same objective' } })
      fireEvent.click(addButton)
      
      const objectives = screen.getAllByText('Same objective')
      expect(objectives).toHaveLength(1)
    })
  })

  describe('Lesson Plan Generation', () => {
    it('should not allow generation without topic', () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      
      // Button should be disabled when topic is empty
      expect(generateButton).toBeDisabled()
      
      // Add whitespace-only topic
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: '   ' } })
      
      // Button should still be disabled
      expect(generateButton).toBeDisabled()
    })

    it('should call API with correct parameters', async () => {
      mockApiClient.post.mockResolvedValue({
        success: true,
        data: {
          topicId: 'badminton-basics',
          duration: 45,
          objectives: ['Learn basic grip', 'Understand court positions'],
          activities: [
            {
              name: 'Warm-up',
              duration: 10,
              description: 'Basic stretching exercises',
              materials: ['Rackets', 'Shuttlecocks'],
            },
          ],
          resources: [
            {
              id: 'res-1',
              title: 'Badminton Basics Video',
              type: 'video' as const,
              category: 'tutorial',
              url: 'https://example.com/video',
              description: 'Introduction to badminton',
              tags: ['beginner', 'basics'],
            },
          ],
          assessmentSuggestions: ['Observe grip technique', 'Check footwork'],
        },
      })

      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Badminton Basics' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(mockApiClient.post).toHaveBeenCalledWith('/teaching-cockpit/lesson-prep', {
          classId: 'class-123',
          topicId: 'Badminton Basics',
          duration: 45,
          classLevel: 'beginner',
          learningObjectives: undefined,
        })
      })
    })

    it('should display loading state during generation', async () => {
      mockApiClient.post.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))

      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Test Topic' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      expect(screen.getByText('Generating Lesson Plan...')).toBeInTheDocument()
      expect(generateButton).toBeDisabled()
    })

    it('should display generated lesson plan', async () => {
      mockApiClient.post.mockResolvedValue({
        success: true,
        data: {
          topicId: 'badminton-basics',
          duration: 45,
          objectives: ['Learn basic grip', 'Understand court positions'],
          activities: [
            {
              name: 'Warm-up',
              duration: 10,
              description: 'Basic stretching exercises',
              materials: ['Rackets', 'Shuttlecocks'],
            },
          ],
          resources: [
            {
              id: 'res-1',
              title: 'Badminton Basics Video',
              type: 'video' as const,
              category: 'tutorial',
              url: 'https://example.com/video',
              description: 'Introduction to badminton',
              tags: ['beginner', 'basics'],
            },
          ],
          assessmentSuggestions: ['Observe grip technique', 'Check footwork'],
        },
      })

      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Badminton Basics' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(screen.getByText('Learning Objectives')).toBeInTheDocument()
        expect(screen.getByText('Learn basic grip')).toBeInTheDocument()
        expect(screen.getByText('Understand court positions')).toBeInTheDocument()
      })

      expect(screen.getByText('Lesson Activities (45 minutes total)')).toBeInTheDocument()
      expect(screen.getByText('Warm-up')).toBeInTheDocument()
      expect(screen.getByText('Basic stretching exercises')).toBeInTheDocument()

      expect(screen.getByText('Recommended Resources')).toBeInTheDocument()
      expect(screen.getByText('Badminton Basics Video')).toBeInTheDocument()

      expect(screen.getByText('Assessment Suggestions')).toBeInTheDocument()
      expect(screen.getByText('Observe grip technique')).toBeInTheDocument()
    })

    it('should handle API error gracefully', async () => {
      mockApiClient.post.mockRejectedValue(new Error('Network error'))

      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Test Topic' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(screen.getByText('Network error')).toBeInTheDocument()
      })
    })

    it('should handle unsuccessful API response', async () => {
      mockApiClient.post.mockResolvedValue({
        success: false,
        data: null,
      })

      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Test Topic' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(screen.getByText('Failed to generate lesson plan')).toBeInTheDocument()
      })
    })
  })

  describe('Lesson Plan Actions', () => {
    beforeEach(async () => {
      mockApiClient.post.mockResolvedValue({
        success: true,
        data: {
          topicId: 'test-topic',
          duration: 45,
          objectives: ['Objective 1'],
          activities: [
            {
              name: 'Activity 1',
              duration: 20,
              description: 'Test activity',
              materials: ['Material 1'],
            },
          ],
          resources: [
            {
              id: 'res-1',
              title: 'Resource 1',
              type: 'video' as const,
              category: 'tutorial',
              url: 'https://example.com/resource',
              description: 'Test resource',
              tags: ['tag1'],
            },
          ],
          assessmentSuggestions: ['Assessment 1'],
        },
      })
    })

    it('should show action buttons after plan generation', async () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Test Topic' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /Export Plan/i })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /Share/i })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: /New Plan/i })).toBeInTheDocument()
      })
    })

    it('should reset form when clicking New Plan', async () => {
      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Test Topic' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /New Plan/i })).toBeInTheDocument()
      })

      const newPlanButton = screen.getByRole('button', { name: /New Plan/i })
      fireEvent.click(newPlanButton)
      
      expect(screen.getByPlaceholderText('e.g., Badminton Forehand Technique')).toHaveValue('')
      expect(screen.queryByText('Learning Objectives')).not.toBeInTheDocument()
    })
  })

  describe('Empty States', () => {
    it('should show empty state for objectives when none generated', async () => {
      mockApiClient.post.mockResolvedValue({
        success: true,
        data: {
          topicId: 'test-topic',
          duration: 45,
          objectives: [],
          activities: [],
          resources: [],
          assessmentSuggestions: [],
        },
      })

      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Test Topic' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(screen.getByText('No objectives generated yet')).toBeInTheDocument()
        expect(screen.getByText('No activities generated yet')).toBeInTheDocument()
        expect(screen.getByText('No resources available')).toBeInTheDocument()
        expect(screen.getByText('No assessment suggestions available')).toBeInTheDocument()
      })
    })
  })

  describe('Edge Cases', () => {
    it('should trim whitespace from topic input', async () => {
      mockApiClient.post.mockResolvedValue({
        success: true,
        data: {
          topicId: 'test-topic',
          duration: 45,
          objectives: [],
          activities: [],
          resources: [],
          assessmentSuggestions: [],
        },
      })

      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: '  Test Topic  ' } })
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(mockApiClient.post).toHaveBeenCalledWith('/teaching-cockpit/lesson-prep', 
          expect.objectContaining({
            topicId: 'Test Topic',
          })
        )
      })
    })

    it('should include custom objectives in API call', async () => {
      mockApiClient.post.mockResolvedValue({
        success: true,
        data: {
          topicId: 'test-topic',
          duration: 45,
          objectives: [],
          activities: [],
          resources: [],
          assessmentSuggestions: [],
        },
      })

      render(<LessonPrepTool {...defaultProps} />)
      
      const topicInput = screen.getByPlaceholderText('e.g., Badminton Forehand Technique')
      fireEvent.change(topicInput, { target: { value: 'Test Topic' } })
      
      const objectiveInput = screen.getByPlaceholderText('Add a learning objective...')
      const addButton = screen.getByRole('button', { name: /Add/i })
      
      fireEvent.change(objectiveInput, { target: { value: 'Custom Objective 1' } })
      fireEvent.click(addButton)
      
      fireEvent.change(objectiveInput, { target: { value: 'Custom Objective 2' } })
      fireEvent.click(addButton)
      
      const generateButton = screen.getByRole('button', { name: /Generate Lesson Plan/i })
      fireEvent.click(generateButton)
      
      await waitFor(() => {
        expect(mockApiClient.post).toHaveBeenCalledWith('/teaching-cockpit/lesson-prep', 
          expect.objectContaining({
            learningObjectives: ['Custom Objective 1', 'Custom Objective 2'],
          })
        )
      })
    })
  })
})
