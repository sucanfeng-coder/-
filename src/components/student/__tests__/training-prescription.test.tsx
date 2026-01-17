import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { TrainingPrescription } from '../training-prescription'
import { TrainingPrescription as TrainingPrescriptionType } from '@/lib/shared-types/ai-coach'

describe('TrainingPrescription Component', () => {
  const mockPrescription: TrainingPrescriptionType = {
    id: 'prescription-1',
    studentId: 'student-1',
    generatedAt: new Date('2024-01-15T10:30:00'),
    focusAreas: ['步法训练', '挥拍技巧', '身体协调性'],
    duration: '30分钟',
    difficulty: 'intermediate',
    exercises: [
      {
        name: '米字步法练习',
        description: '通过米字步法提高场地移动能力和反应速度',
        videoUrl: 'https://example.com/exercise1.mp4',
        duration: 10,
        repetitions: 3,
        focusPoints: [
          '保持重心稳定',
          '步伐轻快有力',
          '注意回位速度'
        ]
      },
      {
        name: '正手挥拍练习',
        description: '强化正手击球动作的流畅性和准确性',
        duration: 15,
        repetitions: 20,
        focusPoints: [
          '手腕发力要自然',
          '击球点要准确',
          '随挥动作要完整'
        ]
      },
      {
        name: '核心力量训练',
        description: '增强核心肌群力量，提高身体稳定性',
        videoUrl: 'https://example.com/exercise3.mp4',
        duration: 5,
        focusPoints: [
          '保持呼吸均匀',
          '动作标准到位'
        ]
      }
    ]
  }

  const mockBeginnerPrescription: TrainingPrescriptionType = {
    id: 'prescription-2',
    studentId: 'student-2',
    generatedAt: new Date('2024-01-16T14:00:00'),
    focusAreas: ['基础姿势'],
    duration: '20分钟',
    difficulty: 'beginner',
    exercises: [
      {
        name: '基础站位练习',
        description: '学习正确的准备姿势',
        duration: 10,
        focusPoints: ['双脚与肩同宽', '膝盖微曲']
      }
    ]
  }

  const mockAdvancedPrescription: TrainingPrescriptionType = {
    id: 'prescription-3',
    studentId: 'student-3',
    generatedAt: new Date('2024-01-17T09:00:00'),
    focusAreas: ['高级技巧', '战术应用'],
    duration: '45分钟',
    difficulty: 'advanced',
    exercises: [
      {
        name: '组合技术训练',
        description: '多种技术的连贯应用',
        duration: 20,
        repetitions: 10,
        focusPoints: ['技术衔接流畅', '战术意识清晰']
      }
    ]
  }

  describe('Rendering', () => {
    it('should render prescription header with title', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('个性化训练方案')).toBeInTheDocument()
    })

    it('should display generated date', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText(/生成时间:/)).toBeInTheDocument()
      expect(screen.getByText(/2024/)).toBeInTheDocument()
    })

    it('should display difficulty level', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('中级')).toBeInTheDocument()
    })

    it('should display duration', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('30分钟')).toBeInTheDocument()
    })

    it('should display all focus areas', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('重点训练领域')).toBeInTheDocument()
      expect(screen.getByText('步法训练')).toBeInTheDocument()
      expect(screen.getByText('挥拍技巧')).toBeInTheDocument()
      expect(screen.getByText('身体协调性')).toBeInTheDocument()
    })

    it('should display exercises section with count', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('训练动作')).toBeInTheDocument()
      expect(screen.getByText('(3 个动作)')).toBeInTheDocument()
    })

    it('should render all exercises', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('米字步法练习')).toBeInTheDocument()
      expect(screen.getByText('正手挥拍练习')).toBeInTheDocument()
      expect(screen.getByText('核心力量训练')).toBeInTheDocument()
    })
  })

  describe('Difficulty Levels', () => {
    it('should display beginner difficulty with correct styling', () => {
      render(<TrainingPrescription prescription={mockBeginnerPrescription} />)
      
      const difficultyBadge = screen.getByText('初级')
      expect(difficultyBadge).toBeInTheDocument()
      expect(difficultyBadge).toHaveClass('bg-green-100', 'text-green-700')
    })

    it('should display intermediate difficulty with correct styling', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      const difficultyBadge = screen.getByText('中级')
      expect(difficultyBadge).toBeInTheDocument()
      expect(difficultyBadge).toHaveClass('bg-yellow-100', 'text-yellow-700')
    })

    it('should display advanced difficulty with correct styling', () => {
      render(<TrainingPrescription prescription={mockAdvancedPrescription} />)
      
      const difficultyBadge = screen.getByText('高级')
      expect(difficultyBadge).toBeInTheDocument()
      expect(difficultyBadge).toHaveClass('bg-red-100', 'text-red-700')
    })
  })

  describe('Exercise Details', () => {
    it('should display exercise numbers', () => {
      const { container } = render(<TrainingPrescription prescription={mockPrescription} />)
      
      // Check for numbered badges (they have specific styling)
      const badges = container.querySelectorAll('.bg-blue-600.text-white.rounded-full')
      expect(badges).toHaveLength(3)
      expect(badges[0]).toHaveTextContent('1')
      expect(badges[1]).toHaveTextContent('2')
      expect(badges[2]).toHaveTextContent('3')
    })

    it('should display exercise names and descriptions', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('米字步法练习')).toBeInTheDocument()
      expect(screen.getByText('通过米字步法提高场地移动能力和反应速度')).toBeInTheDocument()
    })

    it('should display exercise duration', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('10')).toBeInTheDocument()
      expect(screen.getByText('15')).toBeInTheDocument()
      expect(screen.getByText('5')).toBeInTheDocument()
    })

    it('should display repetitions when available', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      // First exercise has 3 repetitions
      const repetitionElements = screen.getAllByText('3')
      expect(repetitionElements.length).toBeGreaterThan(0)
      
      // Second exercise has 20 repetitions
      expect(screen.getByText('20')).toBeInTheDocument()
    })

    it('should display video button when videoUrl is available', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      const videoButtons = screen.getAllByText('观看视频')
      expect(videoButtons).toHaveLength(2) // Two exercises have video URLs
    })

    it('should not display video button when videoUrl is not available', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      // Second exercise doesn't have a video URL
      const videoButtons = screen.getAllByText('观看视频')
      expect(videoButtons).toHaveLength(2) // Not 3
    })

    it('should display focus points for each exercise', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      expect(screen.getByText('保持重心稳定')).toBeInTheDocument()
      expect(screen.getByText('步伐轻快有力')).toBeInTheDocument()
      expect(screen.getByText('注意回位速度')).toBeInTheDocument()
      expect(screen.getByText('手腕发力要自然')).toBeInTheDocument()
      expect(screen.getByText('击球点要准确')).toBeInTheDocument()
    })

    it('should display focus points section header', () => {
      render(<TrainingPrescription prescription={mockPrescription} />)
      
      const focusPointHeaders = screen.getAllByText('训练要点')
      expect(focusPointHeaders.length).toBeGreaterThan(0)
    })
  })

  describe('Interaction', () => {
    it('should open video in new tab when video button is clicked', () => {
      // Mock window.open
      const mockOpen = jest.fn()
      window.open = mockOpen

      render(<TrainingPrescription prescription={mockPrescription} />)
      
      const videoButtons = screen.getAllByText('观看视频')
      fireEvent.click(videoButtons[0])
      
      expect(mockOpen).toHaveBeenCalledWith('https://example.com/exercise1.mp4', '_blank')
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty focus areas', () => {
      const prescriptionNoFocus: TrainingPrescriptionType = {
        ...mockPrescription,
        focusAreas: []
      }
      
      render(<TrainingPrescription prescription={prescriptionNoFocus} />)
      
      expect(screen.queryByText('重点训练领域')).not.toBeInTheDocument()
    })

    it('should handle exercises without repetitions', () => {
      const prescriptionNoReps: TrainingPrescriptionType = {
        ...mockPrescription,
        exercises: [
          {
            name: '测试练习',
            description: '测试描述',
            duration: 10,
            focusPoints: ['测试要点']
          }
        ]
      }
      
      render(<TrainingPrescription prescription={prescriptionNoReps} />)
      
      expect(screen.getByText('测试练习')).toBeInTheDocument()
      expect(screen.getByText('10')).toBeInTheDocument()
    })

    it('should handle exercises without video URL', () => {
      const prescriptionNoVideo: TrainingPrescriptionType = {
        ...mockPrescription,
        exercises: [
          {
            name: '测试练习',
            description: '测试描述',
            duration: 10,
            focusPoints: ['测试要点']
          }
        ]
      }
      
      render(<TrainingPrescription prescription={prescriptionNoVideo} />)
      
      expect(screen.queryByText('观看视频')).not.toBeInTheDocument()
    })

    it('should handle exercises with empty focus points', () => {
      const prescriptionNoFocusPoints: TrainingPrescriptionType = {
        ...mockPrescription,
        exercises: [
          {
            name: '测试练习',
            description: '测试描述',
            duration: 10,
            focusPoints: []
          }
        ]
      }
      
      render(<TrainingPrescription prescription={prescriptionNoFocusPoints} />)
      
      expect(screen.getByText('测试练习')).toBeInTheDocument()
      expect(screen.queryByText('训练要点')).not.toBeInTheDocument()
    })

    it('should apply custom className', () => {
      const { container } = render(
        <TrainingPrescription prescription={mockPrescription} className="custom-class" />
      )
      
      const rootElement = container.firstChild
      expect(rootElement).toHaveClass('custom-class')
    })

    it('should handle single exercise', () => {
      render(<TrainingPrescription prescription={mockBeginnerPrescription} />)
      
      expect(screen.getByText('(1 个动作)')).toBeInTheDocument()
      expect(screen.getByText('基础站位练习')).toBeInTheDocument()
    })

    it('should handle single focus area', () => {
      render(<TrainingPrescription prescription={mockBeginnerPrescription} />)
      
      expect(screen.getByText('基础姿势')).toBeInTheDocument()
    })
  })

  describe('Visual Elements', () => {
    it('should render with gradient background for header', () => {
      const { container } = render(<TrainingPrescription prescription={mockPrescription} />)
      
      const gradientElement = container.querySelector('.from-blue-50.to-indigo-50')
      expect(gradientElement).toBeInTheDocument()
    })

    it('should render exercise cards with proper styling', () => {
      const { container } = render(<TrainingPrescription prescription={mockPrescription} />)
      
      const exerciseCards = container.querySelectorAll('.from-gray-50.to-gray-100')
      expect(exerciseCards.length).toBe(3)
    })

    it('should display numbered badges for exercises', () => {
      const { container } = render(<TrainingPrescription prescription={mockPrescription} />)
      
      const badges = container.querySelectorAll('.bg-blue-600.text-white.rounded-full')
      expect(badges.length).toBe(3)
    })
  })
})
