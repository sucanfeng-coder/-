import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ResourceViewer } from '../resource-viewer'
import { Resource } from '@/lib/shared-types/course-learning'

describe('ResourceViewer Component', () => {
  const mockTextResource: Resource = {
    id: 'resource-1',
    type: 'text',
    title: '羽毛球基础知识',
    content: '<h3>测试标题</h3><p>测试内容</p>',
    duration: 10,
    metadata: {
      author: '张教练',
      difficulty: '初级'
    }
  }

  const mockEmptyResource: Resource = {
    id: 'resource-2',
    type: 'text',
    title: '空资源',
  }

  describe('Rendering', () => {
    it('should render resource title and duration', () => {
      render(<ResourceViewer resource={mockTextResource} />)
      
      expect(screen.getByText('羽毛球基础知识')).toBeInTheDocument()
      expect(screen.getByText(/预计阅读时间:.*10.*分钟/)).toBeInTheDocument()
    })

    it('should render text content with HTML', () => {
      render(<ResourceViewer resource={mockTextResource} />)
      
      expect(screen.getByText('测试标题')).toBeInTheDocument()
      expect(screen.getByText('测试内容')).toBeInTheDocument()
    })

    it('should show empty state when no content', () => {
      render(<ResourceViewer resource={mockEmptyResource} />)
      
      expect(screen.getByText('暂无内容')).toBeInTheDocument()
    })

    it('should render metadata when available', () => {
      render(<ResourceViewer resource={mockTextResource} />)
      
      expect(screen.getByText('附加信息')).toBeInTheDocument()
      expect(screen.getByText(/author:/)).toBeInTheDocument()
      expect(screen.getByText('张教练')).toBeInTheDocument()
      expect(screen.getByText(/difficulty:/)).toBeInTheDocument()
      expect(screen.getByText('初级')).toBeInTheDocument()
    })

    it('should not render metadata section when empty', () => {
      render(<ResourceViewer resource={mockEmptyResource} />)
      
      expect(screen.queryByText('附加信息')).not.toBeInTheDocument()
    })

    it('should show mark complete button initially', () => {
      render(<ResourceViewer resource={mockTextResource} />)
      
      expect(screen.getByText('标记为已完成')).toBeInTheDocument()
    })
  })

  describe('Interaction', () => {
    it('should call onComplete when mark complete button is clicked', () => {
      const onComplete = jest.fn()
      render(<ResourceViewer resource={mockTextResource} onComplete={onComplete} />)
      
      const completeButton = screen.getByText('标记为已完成')
      fireEvent.click(completeButton)
      
      expect(onComplete).toHaveBeenCalledTimes(1)
    })

    it('should show completed state after marking complete', () => {
      render(<ResourceViewer resource={mockTextResource} />)
      
      const completeButton = screen.getByText('标记为已完成')
      fireEvent.click(completeButton)
      
      expect(screen.getByText('已完成')).toBeInTheDocument()
      expect(screen.queryByText('标记为已完成')).not.toBeInTheDocument()
    })
  })

  describe('Edge Cases', () => {
    it('should handle resource without duration', () => {
      const resourceNoDuration: Resource = {
        ...mockTextResource,
        duration: undefined
      }
      
      render(<ResourceViewer resource={resourceNoDuration} />)
      
      expect(screen.queryByText(/预计阅读时间/)).not.toBeInTheDocument()
    })

    it('should handle resource with empty metadata', () => {
      const resourceEmptyMetadata: Resource = {
        ...mockTextResource,
        metadata: {}
      }
      
      render(<ResourceViewer resource={resourceEmptyMetadata} />)
      
      expect(screen.queryByText('附加信息')).not.toBeInTheDocument()
    })

    it('should handle resource without metadata', () => {
      const resourceNoMetadata: Resource = {
        ...mockTextResource,
        metadata: undefined
      }
      
      render(<ResourceViewer resource={resourceNoMetadata} />)
      
      expect(screen.queryByText('附加信息')).not.toBeInTheDocument()
    })
  })
})
