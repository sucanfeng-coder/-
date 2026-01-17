'use client'

import { useState } from 'react'
import { FileText, BookOpen, CheckCircle, Clock } from 'lucide-react'
import { Card } from '@/lib/shared-ui'
import { Resource } from '@/lib/shared-types/course-learning'

interface ResourceViewerProps {
  resource: Resource
  onComplete?: () => void
}

export function ResourceViewer({ resource, onComplete }: ResourceViewerProps) {
  const [isCompleted, setIsCompleted] = useState(false)

  const handleMarkComplete = () => {
    setIsCompleted(true)
    onComplete?.()
  }

  const renderTextContent = () => {
    if (!resource.content) {
      return (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>暂无内容</p>
        </div>
      )
    }

    return (
      <div className="prose prose-lg max-w-none">
        <div 
          className="text-gray-800 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: resource.content }}
        />
      </div>
    )
  }

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 pb-4 border-b">
        <div className="flex items-start space-x-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              {resource.title}
            </h2>
            {resource.duration && (
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="w-4 h-4 mr-1" />
                <span>预计阅读时间: {resource.duration} 分钟</span>
              </div>
            )}
          </div>
        </div>
        
        {!isCompleted && (
          <button
            onClick={handleMarkComplete}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <CheckCircle className="w-4 h-4" />
            <span>标记为已完成</span>
          </button>
        )}
        
        {isCompleted && (
          <div className="flex items-center space-x-2 text-green-600 bg-green-50 px-4 py-2 rounded-lg">
            <CheckCircle className="w-5 h-5" />
            <span className="font-medium">已完成</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg">
        {renderTextContent()}
      </div>

      {/* Metadata */}
      {resource.metadata && Object.keys(resource.metadata).length > 0 && (
        <div className="mt-6 pt-4 border-t">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">附加信息</h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(resource.metadata).map(([key, value]) => (
              <div key={key} className="text-sm">
                <span className="text-gray-600">{key}: </span>
                <span className="text-gray-900 font-medium">{String(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}
