import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { InteractiveContent } from '../interactive-content'
import { Resource } from '@/lib/shared-types/course-learning'

describe('InteractiveContent Component', () => {
  const mockQuizResource: Resource = {
    id: 'quiz-1',
    type: 'interactive',
    title: '羽毛球基础测验',
    metadata: {
      interactive: {
        id: 'quiz-1',
        type: 'quiz',
        title: '羽毛球基础测验',
        description: '测试你的基础知识',
        questions: [
          {
            id: 'q1',
            question: '羽毛球场地长度是多少？',
            options: ['12.40米', '13.40米', '14.40米', '15.40米'],
            correctAnswer: 1,
            explanation: '标准场地长度为13.40米'
          },
          {
            id: 'q2',
            question: '球网中央高度是多少？',
            options: ['1.424米', '1.524米', '1.624米', '1.724米'],
            correctAnswer: 1,
            explanation: '球网中央高度为1.524米'
          }
        ]
      }
    }
  }

  const mockEmptyQuizResource: Resource = {
    id: 'quiz-2',
    type: 'interactive',
    title: '空测验',
    metadata: {
      interactive: {
        id: 'quiz-2',
        type: 'quiz',
        title: '空测验',
        description: '测试描述',
        questions: []
      }
    }
  }

  describe('Rendering', () => {
    it('should render quiz title and description', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      expect(screen.getByText('羽毛球基础测验')).toBeInTheDocument()
      expect(screen.getByText('测试你的基础知识')).toBeInTheDocument()
    })

    it('should show question counter', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      expect(screen.getByText('问题 1 / 2')).toBeInTheDocument()
    })

    it('should render first question', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      expect(screen.getByText('羽毛球场地长度是多少？')).toBeInTheDocument()
    })

    it('should render all answer options', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      expect(screen.getByText('12.40米')).toBeInTheDocument()
      expect(screen.getByText('13.40米')).toBeInTheDocument()
      expect(screen.getByText('14.40米')).toBeInTheDocument()
      expect(screen.getByText('15.40米')).toBeInTheDocument()
    })

    it('should show progress bar', () => {
      const { container } = render(<InteractiveContent resource={mockQuizResource} />)
      
      const progressBar = container.querySelector('.bg-blue-600')
      expect(progressBar).toBeInTheDocument()
    })

    it('should show empty state when no questions', () => {
      render(<InteractiveContent resource={mockEmptyQuizResource} />)
      
      expect(screen.getByText('暂无互动内容')).toBeInTheDocument()
      expect(screen.getByText('此资源的互动练习正在准备中')).toBeInTheDocument()
    })

    it('should render question number indicators', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      const indicators = screen.getAllByRole('button').filter(btn => 
        btn.textContent === '1' || btn.textContent === '2'
      )
      expect(indicators).toHaveLength(2)
    })
  })

  describe('Interaction', () => {
    it('should select answer when option is clicked', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      const option = screen.getByText('13.40米')
      fireEvent.click(option)
      
      // Check if the option is visually selected (has blue styling)
      const optionButton = option.closest('button')
      expect(optionButton).toHaveClass('border-blue-600')
    })

    it('should navigate to next question', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Answer first question
      fireEvent.click(screen.getByText('13.40米'))
      
      // Click next button
      const nextButton = screen.getByText('下一题')
      fireEvent.click(nextButton)
      
      // Should show second question
      expect(screen.getByText('球网中央高度是多少？')).toBeInTheDocument()
      expect(screen.getByText('问题 2 / 2')).toBeInTheDocument()
    })

    it('should navigate to previous question', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Answer and go to second question
      fireEvent.click(screen.getByText('13.40米'))
      fireEvent.click(screen.getByText('下一题'))
      
      // Click previous button
      const prevButton = screen.getByText('上一题')
      fireEvent.click(prevButton)
      
      // Should show first question again
      expect(screen.getByText('羽毛球场地长度是多少？')).toBeInTheDocument()
      expect(screen.getByText('问题 1 / 2')).toBeInTheDocument()
    })

    it('should disable previous button on first question', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      const prevButton = screen.getByText('上一题')
      expect(prevButton).toBeDisabled()
    })

    it('should disable next button on last question', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Navigate to last question
      fireEvent.click(screen.getByText('13.40米'))
      fireEvent.click(screen.getByText('下一题'))
      
      const nextButton = screen.getByText('下一题')
      expect(nextButton).toBeDisabled()
    })

    it('should show submit button when all questions answered', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Answer first question
      fireEvent.click(screen.getByText('13.40米'))
      fireEvent.click(screen.getByText('下一题'))
      
      // Answer second question
      fireEvent.click(screen.getByText('1.524米'))
      
      // Submit button should appear
      expect(screen.getByText('提交答案')).toBeInTheDocument()
    })

    it('should jump to specific question using indicators', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Click on question 2 indicator
      const indicators = screen.getAllByRole('button').filter(btn => btn.textContent === '2')
      fireEvent.click(indicators[0])
      
      // Should show second question
      expect(screen.getByText('球网中央高度是多少？')).toBeInTheDocument()
    })
  })

  describe('Results', () => {
    it('should show results after submission', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Answer both questions correctly
      fireEvent.click(screen.getByText('13.40米'))
      fireEvent.click(screen.getByText('下一题'))
      fireEvent.click(screen.getByText('1.524米'))
      fireEvent.click(screen.getByText('提交答案'))
      
      // Should show results
      expect(screen.getByText('练习完成！')).toBeInTheDocument()
      expect(screen.getByText('100分')).toBeInTheDocument()
      expect(screen.getByText(/你答对了.*2.*\/.*2.*题/)).toBeInTheDocument()
    })

    it('should calculate correct score', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Answer first correctly, second incorrectly
      fireEvent.click(screen.getByText('13.40米'))
      fireEvent.click(screen.getByText('下一题'))
      fireEvent.click(screen.getByText('1.424米')) // Wrong answer
      fireEvent.click(screen.getByText('提交答案'))
      
      // Should show 50% score
      expect(screen.getByText('50分')).toBeInTheDocument()
      expect(screen.getByText(/你答对了.*1.*\/.*2.*题/)).toBeInTheDocument()
    })

    it('should show explanations for all questions', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Answer and submit
      fireEvent.click(screen.getByText('13.40米'))
      fireEvent.click(screen.getByText('下一题'))
      fireEvent.click(screen.getByText('1.524米'))
      fireEvent.click(screen.getByText('提交答案'))
      
      // Should show explanations
      expect(screen.getByText('标准场地长度为13.40米')).toBeInTheDocument()
      expect(screen.getByText('球网中央高度为1.524米')).toBeInTheDocument()
    })

    it('should show correct answers for wrong answers', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Answer incorrectly
      fireEvent.click(screen.getByText('12.40米')) // Wrong
      fireEvent.click(screen.getByText('下一题'))
      fireEvent.click(screen.getByText('1.424米')) // Wrong
      fireEvent.click(screen.getByText('提交答案'))
      
      // Should show correct answers
      expect(screen.getAllByText(/正确答案:/)).toHaveLength(2)
    })

    it('should call onComplete with score', () => {
      const onComplete = jest.fn()
      render(<InteractiveContent resource={mockQuizResource} onComplete={onComplete} />)
      
      // Answer and submit
      fireEvent.click(screen.getByText('13.40米'))
      fireEvent.click(screen.getByText('下一题'))
      fireEvent.click(screen.getByText('1.524米'))
      fireEvent.click(screen.getByText('提交答案'))
      
      expect(onComplete).toHaveBeenCalledWith(100)
    })

    it('should allow retrying the quiz', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Complete quiz
      fireEvent.click(screen.getByText('13.40米'))
      fireEvent.click(screen.getByText('下一题'))
      fireEvent.click(screen.getByText('1.524米'))
      fireEvent.click(screen.getByText('提交答案'))
      
      // Click retry
      fireEvent.click(screen.getByText('重新练习'))
      
      // Should show first question again
      expect(screen.getByText('羽毛球场地长度是多少？')).toBeInTheDocument()
      expect(screen.getByText('问题 1 / 2')).toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle questions without explanations', () => {
      const resourceNoExplanation: Resource = {
        ...mockQuizResource,
        metadata: {
          interactive: {
            ...mockQuizResource.metadata?.interactive,
            questions: [
              {
                id: 'q1',
                question: '测试问题',
                options: ['A', 'B', 'C', 'D'],
                correctAnswer: 0
              }
            ]
          }
        }
      }
      
      render(<InteractiveContent resource={resourceNoExplanation} />)
      
      fireEvent.click(screen.getByText('A'))
      fireEvent.click(screen.getByText('提交答案'))
      
      // Should not crash without explanation
      expect(screen.getByText('练习完成！')).toBeInTheDocument()
    })

    it('should preserve selected answers when navigating', () => {
      render(<InteractiveContent resource={mockQuizResource} />)
      
      // Select answer for first question
      fireEvent.click(screen.getByText('13.40米'))
      
      // Navigate to second question and back
      fireEvent.click(screen.getByText('下一题'))
      fireEvent.click(screen.getByText('上一题'))
      
      // First answer should still be selected
      const selectedOption = screen.getByText('13.40米').closest('button')
      expect(selectedOption).toHaveClass('border-blue-600')
    })
  })
})
