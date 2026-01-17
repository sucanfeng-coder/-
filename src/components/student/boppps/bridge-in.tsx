'use client'

import Image from 'next/image'
import { Card, Button } from '@/lib/shared-ui'
import { Lightbulb } from 'lucide-react'

interface BridgeInProps {
  content: {
    title: string
    introduction: string
    hookQuestion?: string
    videoUrl?: string
    imageUrl?: string
  }
  onComplete: () => void
}

/**
 * BridgeIn Component - First stage of BOPPPS model
 * Introduces the topic and captures student interest
 */
export function BridgeIn({ content, onComplete }: BridgeInProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Lightbulb className="w-8 h-8 text-yellow-500" />
          <h2 className="text-2xl font-bold text-gray-900">引入 Bridge-in</h2>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-semibold mb-2">{content.title}</h3>
            <p className="text-gray-700 leading-relaxed">{content.introduction}</p>
          </div>

          {content.videoUrl && (
            <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
              <video
                src={content.videoUrl}
                controls
                className="w-full h-full rounded-lg"
              >
                您的浏览器不支持视频播放
              </video>
            </div>
          )}

          {content.imageUrl && (
            <div className="rounded-lg overflow-hidden relative w-full h-64">
              <Image
                src={content.imageUrl}
                alt={content.title}
                fill
                sizes="(max-width: 768px) 100vw, 768px"
                className="object-contain"
              />
            </div>
          )}

          {content.hookQuestion && (
            <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
              <p className="text-blue-900 font-medium">思考问题：</p>
              <p className="text-blue-800 mt-1">{content.hookQuestion}</p>
            </div>
          )}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={onComplete} size="lg">
          继续学习
        </Button>
      </div>
    </div>
  )
}
