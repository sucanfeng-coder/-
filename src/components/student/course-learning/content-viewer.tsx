'use client'

import { Resource } from '@/lib/shared-types/course-learning'
import { VideoPlayer } from '@/components/video/video-player'
import { ResourceViewer } from './resource-viewer'
import { InteractiveContent } from './interactive-content'
import { Card } from '@/lib/shared-ui'
import { AlertCircle } from 'lucide-react'

interface ContentViewerProps {
  resource: Resource
  onProgress?: (progress: number) => void
  onComplete?: (score?: number) => void
}

export function ContentViewer({ resource, onProgress, onComplete }: ContentViewerProps) {
  const renderContent = () => {
    switch (resource.type) {
      case 'video':
        if (!resource.url) {
          return <ErrorMessage message="视频资源URL缺失" />
        }
        return (
          <VideoPlayer
            src={resource.url}
            title={resource.title}
            onProgress={onProgress}
            onComplete={() => onComplete?.()}
          />
        )

      case 'text':
        return (
          <ResourceViewer
            resource={resource}
            onComplete={() => onComplete?.()}
          />
        )

      case 'interactive':
      case 'quiz':
        return (
          <InteractiveContent
            resource={resource}
            onComplete={(score) => onComplete?.(score)}
          />
        )

      default:
        return <ErrorMessage message={`不支持的资源类型: ${resource.type}`} />
    }
  }

  return (
    <div className="w-full">
      {renderContent()}
    </div>
  )
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <Card className="p-8 text-center">
      <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
      <h3 className="text-lg font-semibold text-gray-900 mb-2">加载失败</h3>
      <p className="text-gray-600">{message}</p>
    </Card>
  )
}
