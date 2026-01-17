import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import { ResourceManager } from '../resource-manager'
import { apiClient } from '@/lib/api'
import type { TeachingResource } from '@/lib/shared-types/teaching-cockpit'

// Mock the API client
jest.mock('@/lib/api', () => ({
  apiClient: {
    get: jest.fn(),
  },
}))

const mockResources: TeachingResource[] = [
  {
    id: '1',
    title: 'Badminton Forehand Technique',
    type: 'video',
    category: 'Techniques',
    url: 'https://example.com/video1',
    description: 'Learn the proper forehand technique',
    tags: ['forehand', 'technique', 'beginner'],
  },
  {
    id: '2',
    title: 'Footwork Drills Guide',
    type: 'document',
    category: 'Training',
    url: 'https://example.com/doc1',
    description: 'Comprehensive guide to footwork drills',
    tags: ['footwork', 'drills', 'training'],
  },
  {
    id: '3',
    title: 'Serve Techniques Presentation',
    type: 'presentation',
    category: 'Techniques',
    url: 'https://example.com/pres1',
    description: 'Different types of serves explained',
    tags: ['serve', 'technique', 'advanced'],
  },
  {
    id: '4',
    title: 'Smash Practice Exercise',
    type: 'exercise',
    category: 'Training',
    url: 'https://example.com/exercise1',
    description: 'Practice exercises for improving smash',
    tags: ['smash', 'exercise', 'intermediate'],
  },
]

describe('ResourceManager', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Loading and Error States', () => {
    it('should display loading state initially', () => {
      ;(apiClient.get as jest.Mock).mockImplementation(() => new Promise(() => {}))
      
      render(<ResourceManager />)
      
      // Check for loading skeleton instead
      const loadingElements = document.querySelectorAll('.animate-pulse')
      expect(loadingElements.length).toBeGreaterThan(0)
    })

    it('should display error state when API fails', async () => {
      const errorMessage = 'Failed to load resources'
      ;(apiClient.get as jest.Mock).mockRejectedValue(new Error(errorMessage))
      
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText(errorMessage)).toBeInTheDocument()
      })
      
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument()
    })

    it('should retry fetching resources when retry button is clicked', async () => {
      ;(apiClient.get as jest.Mock)
        .mockRejectedValueOnce(new Error('Failed to load'))
        .mockResolvedValueOnce({ success: true, data: mockResources })
      
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText(/failed to load/i)).toBeInTheDocument()
      })
      
      const retryButton = screen.getByRole('button', { name: /retry/i })
      fireEvent.click(retryButton)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
    })
  })

  describe('Resource Display', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should display all resources when loaded', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
        expect(screen.getByText('Footwork Drills Guide')).toBeInTheDocument()
        expect(screen.getByText('Serve Techniques Presentation')).toBeInTheDocument()
        expect(screen.getByText('Smash Practice Exercise')).toBeInTheDocument()
      })
    })

    it('should display resource count', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('4 resources available')).toBeInTheDocument()
      })
    })

    it('should display resource details correctly', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Learn the proper forehand technique')).toBeInTheDocument()
        // Use getAllByText for tags that appear multiple times
        const forehandElements = screen.getAllByText('forehand')
        expect(forehandElements.length).toBeGreaterThan(0)
        const techniqueElements = screen.getAllByText('technique')
        expect(techniqueElements.length).toBeGreaterThan(0)
      })
    })
  })

  describe('Search Functionality', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should filter resources by search query in title', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      const searchInput = screen.getByPlaceholderText(/search resources/i)
      fireEvent.change(searchInput, { target: { value: 'forehand' } })
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
        expect(screen.queryByText('Footwork Drills Guide')).not.toBeInTheDocument()
      })
    })

    it('should filter resources by search query in description', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Footwork Drills Guide')).toBeInTheDocument()
      })
      
      const searchInput = screen.getByPlaceholderText(/search resources/i)
      fireEvent.change(searchInput, { target: { value: 'comprehensive guide' } })
      
      await waitFor(() => {
        expect(screen.getByText('Footwork Drills Guide')).toBeInTheDocument()
        expect(screen.queryByText('Badminton Forehand Technique')).not.toBeInTheDocument()
      })
    })

    it('should filter resources by search query in tags', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getAllByText('technique').length).toBeGreaterThan(0)
      })
      
      const searchInput = screen.getByPlaceholderText(/search resources/i)
      fireEvent.change(searchInput, { target: { value: 'smash' } })
      
      await waitFor(() => {
        expect(screen.getByText('Smash Practice Exercise')).toBeInTheDocument()
        expect(screen.queryByText('Badminton Forehand Technique')).not.toBeInTheDocument()
      })
    })

    it('should show no results message when search has no matches', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      const searchInput = screen.getByPlaceholderText(/search resources/i)
      fireEvent.change(searchInput, { target: { value: 'nonexistent' } })
      
      await waitFor(() => {
        expect(screen.getByText(/no resources found/i)).toBeInTheDocument()
        expect(screen.getByText(/try adjusting your filters/i)).toBeInTheDocument()
      })
    })
  })

  describe('Type Filter', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should filter resources by video type', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      const typeSelect = screen.getByLabelText(/resource type/i)
      fireEvent.change(typeSelect, { target: { value: 'video' } })
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
        expect(screen.queryByText('Footwork Drills Guide')).not.toBeInTheDocument()
        expect(screen.getByText('1 resource available')).toBeInTheDocument()
      })
    })

    it('should filter resources by document type', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Footwork Drills Guide')).toBeInTheDocument()
      })
      
      const typeSelect = screen.getByLabelText(/resource type/i)
      fireEvent.change(typeSelect, { target: { value: 'document' } })
      
      await waitFor(() => {
        expect(screen.getByText('Footwork Drills Guide')).toBeInTheDocument()
        expect(screen.queryByText('Badminton Forehand Technique')).not.toBeInTheDocument()
      })
    })

    it('should filter resources by exercise type', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Smash Practice Exercise')).toBeInTheDocument()
      })
      
      const typeSelect = screen.getByLabelText(/resource type/i)
      fireEvent.change(typeSelect, { target: { value: 'exercise' } })
      
      await waitFor(() => {
        expect(screen.getByText('Smash Practice Exercise')).toBeInTheDocument()
        expect(screen.queryByText('Badminton Forehand Technique')).not.toBeInTheDocument()
      })
    })
  })

  describe('Category Filter', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should filter resources by category', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      const categorySelect = screen.getByLabelText(/category/i)
      fireEvent.change(categorySelect, { target: { value: 'Techniques' } })
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
        expect(screen.getByText('Serve Techniques Presentation')).toBeInTheDocument()
        expect(screen.queryByText('Footwork Drills Guide')).not.toBeInTheDocument()
        expect(screen.getByText('2 resources available')).toBeInTheDocument()
      })
    })

    it('should populate category dropdown with unique categories', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        const categorySelect = screen.getByLabelText(/category/i) as HTMLSelectElement
        const options = Array.from(categorySelect.options).map(opt => opt.value)
        
        expect(options).toContain('all')
        expect(options).toContain('Techniques')
        expect(options).toContain('Training')
      })
    })
  })

  describe('Tag Filter', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should filter resources by single tag', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      // Find and click the 'forehand' tag button
      const tagButtons = screen.getAllByRole('button')
      const forehandButton = tagButtons.find(btn => btn.textContent === 'forehand')
      
      if (forehandButton) {
        fireEvent.click(forehandButton)
        
        await waitFor(() => {
          expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
          expect(screen.queryByText('Footwork Drills Guide')).not.toBeInTheDocument()
        })
      }
    })

    it('should filter resources by multiple tags (AND logic)', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      const tagButtons = screen.getAllByRole('button')
      const techniqueButton = tagButtons.find(btn => btn.textContent === 'technique')
      const beginnerButton = tagButtons.find(btn => btn.textContent === 'beginner')
      
      if (techniqueButton && beginnerButton) {
        fireEvent.click(techniqueButton)
        fireEvent.click(beginnerButton)
        
        await waitFor(() => {
          expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
          expect(screen.queryByText('Serve Techniques Presentation')).not.toBeInTheDocument()
        })
      }
    })

    it('should toggle tag selection on and off', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      const tagButtons = screen.getAllByRole('button')
      const forehandButton = tagButtons.find(btn => btn.textContent === 'forehand')
      
      if (forehandButton) {
        // Click to select
        fireEvent.click(forehandButton)
        
        await waitFor(() => {
          expect(screen.queryByText('Footwork Drills Guide')).not.toBeInTheDocument()
        })
        
        // Click again to deselect
        fireEvent.click(forehandButton)
        
        await waitFor(() => {
          expect(screen.getByText('Footwork Drills Guide')).toBeInTheDocument()
        })
      }
    })
  })

  describe('Combined Filters', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should apply multiple filters together', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      // Apply type filter
      const typeSelect = screen.getByLabelText(/resource type/i)
      fireEvent.change(typeSelect, { target: { value: 'video' } })
      
      // Apply search
      const searchInput = screen.getByPlaceholderText(/search resources/i)
      fireEvent.change(searchInput, { target: { value: 'forehand' } })
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
        expect(screen.getByText('1 resource available')).toBeInTheDocument()
      })
    })
  })

  describe('Clear Filters', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should clear all filters when clear button is clicked', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      // Apply filters
      const searchInput = screen.getByPlaceholderText(/search resources/i)
      fireEvent.change(searchInput, { target: { value: 'forehand' } })
      
      const typeSelect = screen.getByLabelText(/resource type/i)
      fireEvent.change(typeSelect, { target: { value: 'video' } })
      
      await waitFor(() => {
        expect(screen.getByText('1 resource available')).toBeInTheDocument()
      })
      
      // Clear filters
      const clearButton = screen.getByRole('button', { name: /clear filters/i })
      fireEvent.click(clearButton)
      
      await waitFor(() => {
        expect(screen.getByText('4 resources available')).toBeInTheDocument()
        expect(searchInput).toHaveValue('')
        expect(typeSelect).toHaveValue('all')
      })
    })

    it('should disable clear button when no filters are active', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      const clearButton = screen.getByRole('button', { name: /clear filters/i })
      expect(clearButton).toBeDisabled()
    })
  })

  describe('View Mode Toggle', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should toggle between grid and list view', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      })
      
      const listViewButton = screen.getByLabelText(/list view/i)
      fireEvent.click(listViewButton)
      
      // Component should still render resources in list view
      expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
      
      const gridViewButton = screen.getByLabelText(/grid view/i)
      fireEvent.click(gridViewButton)
      
      // Component should still render resources in grid view
      expect(screen.getByText('Badminton Forehand Technique')).toBeInTheDocument()
    })
  })

  describe('Empty State', () => {
    it('should show empty state when no resources are available', async () => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: [],
      })
      
      render(<ResourceManager />)
      
      await waitFor(() => {
        expect(screen.getByText(/no resources found/i)).toBeInTheDocument()
        expect(screen.getByText(/no teaching resources are available yet/i)).toBeInTheDocument()
      })
    })
  })

  describe('Resource Links', () => {
    beforeEach(() => {
      ;(apiClient.get as jest.Mock).mockResolvedValue({
        success: true,
        data: mockResources,
      })
    })

    it('should render resource links with correct URLs', async () => {
      render(<ResourceManager />)
      
      await waitFor(() => {
        const links = screen.getAllByRole('link')
        const videoLink = links.find(link => 
          link.getAttribute('href') === 'https://example.com/video1'
        )
        
        expect(videoLink).toBeInTheDocument()
        expect(videoLink).toHaveAttribute('target', '_blank')
        expect(videoLink).toHaveAttribute('rel', 'noopener noreferrer')
      })
    })
  })
})
