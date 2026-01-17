'use client'

import { Card, Button } from '@/lib/shared-ui'
import { Target, CheckCircle } from 'lucide-react'

interface ObjectiveDisplayProps {
  content: {
    title: string
    objectives: string[]
    expectedOutcomes?: string[]
  }
  onComplete: () => void
}

/**
 * ObjectiveDisplay Component - Second stage of BOPPPS model
 * Shows learning goals and expected outcomes
 */
export function ObjectiveDisplay({ content, onComplete }: ObjectiveDisplayProps) {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <Target className="w-8 h-8 text-blue-500" />
          <h2 className="text-2xl font-bold text-gray-900">学习目标 Objective</h2>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-4">{content.title}</h3>
            
            <div className="space-y-3">
              <p className="text-gray-700 font-medium">通过本关学习，你将能够：</p>
              <ul className="space-y-2">
                {content.objectives.map((objective, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700">{objective}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {content.expectedOutcomes && content.expectedOutcomes.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-900 font-medium mb-2">预期成果：</p>
              <ul className="space-y-1">
                {content.expectedOutcomes.map((outcome, index) => (
                  <li key={index} className="text-green-800 text-sm">
                    • {outcome}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={onComplete} size="lg">
          开始评估
        </Button>
      </div>
    </div>
  )
}
