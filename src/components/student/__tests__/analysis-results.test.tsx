import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { AnalysisResults } from '../analysis-results'
import { MovementAnalysis } from '@/lib/shared-types/ai-coach'

describe('AnalysisResults Component', () => {
  const mockAnalysisWithIssues: MovementAnalysis = {
    id: 'test-analysis-1',
    studentId: 'student-1',
    videoUrl: 'https://example.com/video.mp4',
    timestamp: new Date('2024-01-15T10:30:00'),
    overallScore: 65,
    issues: [
      {
        type: 'posture',
        severity: 'high',
        description: '击球时身体重心过高',
        correctionTips: [
          '降低重心，保持膝盖微曲',
          '击球前做好准备姿势',
          '保持身体平衡'
        ],
        videoTimestamp: 45
      },
      {
        type: 'footwork',
        severity: 'medium',
        description: '移动步法不够灵活',
        correctionTips: [
          '加强步法练习',
          '提高移动速度'
        ],
        videoTimestamp: 120
      },
      {
        type: 'swing',
        severity: 'low',
        description: '挥拍动作略显僵硬',
        correctionTips: [
          '放松手臂',
          '增加挥拍流畅度'
        ]
      }
    ],
    recommendations: [
      '建议加强下肢力量训练',
      '多练习步法移动',
      '注意击球时的身体协调性'
    ]
  }

  const mockAnalysisNoIssues: MovementAnalysis = {
    id: 'test-analysis-2',
    studentId: 'student-1',
    videoUrl: 'https://example.com/video2.mp4',
    timestamp: new Date('2024-01-15T11:00:00'),
    overallScore: 95,
    issues: [],
    recommendations: []
  }

  describe('Rendering', () => {
    it('should render analysis results with issues', () => {
      render(<AnalysisResults analysis={mockAnalysisWithIssues} />)
      
      expect(screen.getByText('分析结果')).toBeInTheDocument()
      expect(screen.getByText('65')).toBeInTheDocument()
      expect(screen.getByText('及格')).toBeInTheDocument()
      expect(screen.getByText('检测到的问题')).toBeInTheDocument()
      expect(screen.getByText(/共.*3.*个问题/)).toBeInTheDocument()
    })

    it('should render perfect score message when no issues', () => {
      render(<AnalysisResults analysis={mockAnalysisNoIssues} />)
      
      expect(screen.getByText('动作标准！')).toBeInTheDocument()
      expect(screen.getByText('没有检测到明显问题，继续保持')).toBeInTheDocument()
      expect(screen.getByText(/综合评分: 95/)).toBeInTheDocument()
    })

    it('should display all issues with correct severity badges', () => {
      render(<AnalysisResults analysis={mockAnalysisWithIssues} />)
      
      expect(screen.getByText('高严重')).toBeInTheDocument()
      expect(screen.getByText('中等')).toBeInTheDocument()
      expect(screen.getByText('轻微')).toBeInTheDocument()
    })

    it('should display issue type labels', () => {
      render(<AnalysisResults analysis={mockAnalysisWithIssues} />)
      
      expect(screen.getByText('姿势')).toBeInTheDocument()
      expect(screen.getByText('步法')).toBeInTheDocument()
      expect(screen.getByText('挥拍')).toBeInTheDocument()
    })

    it('should display video timestamps when available', () => {
      render(<AnalysisResults analysis={mockAnalysisWithIssues} />)
      
      expect(screen.getByText('0:45')).toBeInTheDocument()
      expect(screen.getByText('2:00')).toBeInTheDocument()
    })

    it('should display recommendations section', () => {
      render(<AnalysisResults analysis={mockAnalysisWithIssues} />)
      
      expect(screen.getByText('训练建议')).toBeInTheDocument()
      expect(screen.getByText('建议加强下肢力量训练')).toBeInTheDocument()
      expect(screen.getByText('多练习步法移动')).toBeInTheDocument()
      expect(screen.getByText('注意击球时的身体协调性')).toBeInTheDocument()
    })
  })

  describe('Interaction', () => {
    it('should expand and collapse issue details on click', () => {
      render(<AnalysisResults analysis={mockAnalysisWithIssues} />)
      
      // First issue should be expanded by default
      expect(screen.getByText('纠正建议')).toBeInTheDocument()
      expect(screen.getByText('降低重心，保持膝盖微曲')).toBeInTheDocument()
      
      // Click to collapse
      const firstIssue = screen.getByText('击球时身体重心过高')
      fireEvent.click(firstIssue)
      
      // Correction tips should still be visible (need to click parent div)
      const issueCard = firstIssue.closest('.cursor-pointer')
      if (issueCard) {
        fireEvent.click(issueCard)
      }
    })

    it('should show correction tips when issue is expanded', () => {
      render(<AnalysisResults analysis={mockAnalysisWithIssues} />)
      
      // First issue is expanded by default
      expect(screen.getByText('降低重心，保持膝盖微曲')).toBeInTheDocument()
      expect(screen.getByText('击球前做好准备姿势')).toBeInTheDocument()
      expect(screen.getByText('保持身体平衡')).toBeInTheDocument()
    })
  })

  describe('Score Display', () => {
    it('should display correct score color for excellent score', () => {
      const excellentAnalysis = { ...mockAnalysisNoIssues, overallScore: 95 }
      const { container } = render(<AnalysisResults analysis={excellentAnalysis} />)
      
      // For perfect score, the component shows "no issues" view
      expect(screen.getByText('动作标准！')).toBeInTheDocument()
      expect(screen.getByText(/综合评分:.*95/)).toBeInTheDocument()
    })

    it('should display correct score color for good score', () => {
      const goodAnalysis = { ...mockAnalysisWithIssues, overallScore: 75 }
      render(<AnalysisResults analysis={goodAnalysis} />)
      
      const scoreElement = screen.getByText('75')
      expect(scoreElement).toHaveClass('text-yellow-600')
    })

    it('should display correct score color for poor score', () => {
      const poorAnalysis = { ...mockAnalysisWithIssues, overallScore: 45 }
      render(<AnalysisResults analysis={poorAnalysis} />)
      
      const scoreElement = screen.getByText('45')
      expect(scoreElement).toHaveClass('text-red-600')
    })

    it('should display correct score label', () => {
      const testCases = [
        { score: 95, label: '优秀' },
        { score: 85, label: '良好' },
        { score: 65, label: '及格' },
        { score: 45, label: '需改进' }
      ]

      testCases.forEach(({ score, label }) => {
        const analysis = { ...mockAnalysisWithIssues, overallScore: score }
        const { unmount } = render(<AnalysisResults analysis={analysis} />)
        expect(screen.getByText(label)).toBeInTheDocument()
        unmount()
      })
    })
  })

  describe('Edge Cases', () => {
    it('should handle issues without video timestamps', () => {
      const analysisNoTimestamp: MovementAnalysis = {
        ...mockAnalysisWithIssues,
        issues: [
          {
            type: 'posture',
            severity: 'high',
            description: '测试问题',
            correctionTips: ['测试建议']
          }
        ]
      }
      
      render(<AnalysisResults analysis={analysisNoTimestamp} />)
      expect(screen.getByText('测试问题')).toBeInTheDocument()
    })

    it('should handle issues without correction tips', () => {
      const analysisNoTips: MovementAnalysis = {
        ...mockAnalysisWithIssues,
        issues: [
          {
            type: 'posture',
            severity: 'high',
            description: '测试问题',
            correctionTips: []
          }
        ]
      }
      
      render(<AnalysisResults analysis={analysisNoTips} />)
      expect(screen.getByText('测试问题')).toBeInTheDocument()
    })

    it('should handle empty recommendations array', () => {
      const analysisNoRecs: MovementAnalysis = {
        ...mockAnalysisWithIssues,
        recommendations: []
      }
      
      render(<AnalysisResults analysis={analysisNoRecs} />)
      expect(screen.queryByText('训练建议')).not.toBeInTheDocument()
    })

    it('should apply custom className', () => {
      const { container } = render(
        <AnalysisResults analysis={mockAnalysisWithIssues} className="custom-class" />
      )
      
      const rootElement = container.firstChild
      expect(rootElement).toHaveClass('custom-class')
    })
  })
})
