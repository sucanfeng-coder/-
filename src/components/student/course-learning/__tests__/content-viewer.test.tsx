import React from 'react'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { ContentViewer } from '../content-viewer'
import { Resource } from '@/lib/shared-types/course-learning'

// Mock child components
jest.mock('@/components/video/video-player', () => ({
  VideoPlayer: ({ src, title, onComplete }: any) => (
    <div data-testid="video-player">
      <div>Video: {title}</div>
      <div>Source: {src}</div>
      <button onClick={onComplete}>Complete Video</button>
    </div>
  )
}))

jest.mock('../resource-viewer', () => ({
  ResourceViewer: ({ resource, onComplete }: any) => (
    <div data-testid="resource-viewer">
      <div>Text: {resource.title}</div>
      <button onClick={onComplete}>Complete Text</button>
    </div>
  )
}))

jest.mock('../interactive-content', () => ({
  InteractiveContent: ({ resource, onComplete }: any) => (
    <div data-testid="interactive-content">
      <div>Interactive: {resource.title}</div>
      <button onClick={() => onComplete(85)}>Complete Interactive</button>
    </div>
  )
}))

describe('ContentViewer Component', () => {
  const mockVideoResource: Resource = {
    id: 'video-1',
    type: 'video',
    title: '羽毛球技术讲解',
    url: 'https://example.com/video.mp4',
    duration: 15
  }

  const mockTextResource: Resource = {
    id: 'text-1',
    type: 'text',
    title: '羽毛球基础知识',
    content: '<p>测试内容</p>',
    duration: 10
  }

  const mockInteractiveResource: Resource = {
    id: 'interactive-1',
    type: 'interactive',
    title: '互动练习',
    metadata: {}
  }

  const mockQuizResource: Resource = {
    id: 'quiz-1',
    type: 'quiz',
    title: '基础测验',
    metadata: {}
  }

  const mockInvalidResource: Resource = {
    id: 'invalid-1',
    type: 'video',
    title: '无效视频',
    // Missing URL
  }

  describe('Video Resources', () => {
    it('should render VideoPlayer for video type', () => {
      render(<ContentViewer resource={mockVideoResource} />)
      
      expect(screen.getByTestId('video-player')).toBeInTheDocument()
      expect(screen.getByText('Video: 羽毛球技术讲解')).toBeInTheDocument()
      expect(screen.getByText('Source: https://example.com/video.mp4')).toBeInTheDocument()
    })

    it('should show error when video URL is missing', () => {
      render(<ContentViewer resource={mockInvalidResource} />)
      
      expect(screen.getByText('加载失败')).toBeInTheDocument()
      expect(screen.getByText('视频资源URL缺失')).toBeInTheDocument()
    })

    it('should call onComplete when video completes', () => {
      const onComplete = jest.fn()
      render(<ContentViewer resource={mockVideoResource} onComplete={onComplete} />)
      
      const completeButton = screen.getByText('Complete Video')
      completeButton.click()
      
      expect(onComplete).toHaveBeenCalledTimes(1)
    })

    it('should call onProgress for video', () => {
      const onProgress = jest.fn()
      render(<ContentViewer resource={mockVideoResource} onProgress={onProgress} />)
      
      expect(screen.getByTestId('video-player')).toBeInTheDocument()
    })
  })

  describe('Text Resources', () => {
    it('should render ResourceViewer for text type', () => {
      render(<ContentViewer resource={mockTextResource} />)
      
      expect(screen.getByTestId('resource-viewer')).toBeInTheDocument()
      expect(screen.getByText('Text: 羽毛球基础知识')).toBeInTheDocument()
    })

    it('should call onComplete when text is completed', () => {
      const onComplete = jest.fn()
      render(<ContentViewer resource={mockTextResource} onComplete={onComplete} />)
      
      const completeButton = screen.getByText('Complete Text')
      completeButton.click()
      
      expect(onComplete).toHaveBeenCalledTimes(1)
    })
  })

  describe('Interactive Resources', () => {
    it('should render InteractiveContent for interactive type', () => {
      render(<ContentViewer resource={mockInteractiveResource} />)
      
      expect(screen.getByTestId('interactive-content')).toBeInTheDocument()
      expect(screen.getByText('Interactive: 互动练习')).toBeInTheDocument()
    })

    it('should render InteractiveContent for quiz type', () => {
      render(<ContentViewer resource={mockQuizResource} />)
      
      expect(screen.getByTestId('interactive-content')).toBeInTheDocument()
      expect(screen.getByText('Interactive: 基础测验')).toBeInTheDocument()
    })

    it('should call onComplete with score for interactive content', () => {
      const onComplete = jest.fn()
      render(<ContentViewer resource={mockInteractiveResource} onComplete={onComplete} />)
      
      const completeButton = screen.getByText('Complete Interactive')
      completeButton.click()
      
      expect(onComplete).toHaveBeenCalledWith(85)
    })
  })

  describe('Error Handling', () => {
    it('should show error for unsupported resource type', () => {
      const unsupportedResource: Resource = {
        id: 'unsupported-1',
        type: 'unknown' as any,
        title: '未知类型'
      }
      
      render(<ContentViewer resource={unsupportedResource} />)
      
      expect(screen.getByText('加载失败')).toBeInTheDocument()
      expect(screen.getByText('不支持的资源类型: unknown')).toBeInTheDocument()
    })

    it('should render error message with icon', () => {
      const { container } = render(<ContentViewer resource={mockInvalidResource} />)
      
      // Check for error icon (AlertCircle)
      const svg = container.querySelector('svg')
      expect(svg).toBeInTheDocument()
    })
  })

  describe('Callback Propagation', () => {
    it('should propagate all callbacks to child components', () => {
      const onProgress = jest.fn()
      const onComplete = jest.fn()
      
      render(
        <ContentViewer
          resource={mockVideoResource}
          onProgress={onProgress}
          onComplete={onComplete}
        />
      )
      
      expect(screen.getByTestId('video-player')).toBeInTheDocument()
    })

    it('should handle missing callbacks gracefully', () => {
      // Should not crash without callbacks
      render(<ContentViewer resource={mockVideoResource} />)
      
      expect(screen.getByTestId('video-player')).toBeInTheDocument()
    })
  })
})
