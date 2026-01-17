'use client'

import { useState } from 'react'
import { Card, Button } from '@/lib/shared-ui'
import { ClipboardCheck, AlertCircle } from 'lucide-react'

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: number
}

interface PostAssessmentProps {
  content: {
    title: string
    description: string
    questions: Question[]
  }
  onComplete: (answers: Record<string, number>) => void
}

/**
 * PostAssessment Component - Fifth stage of BOPPPS model
 * Measures learning outcomes after participatory learning
 */
export function PostAssessment({ content, onComplete }: PostAssessmentProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [showWarning, setShowWarning] = useState(false)

  const handleAnswerSelect = (questionId: string, answerIndex: number) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }))
    setShowWarning(false)
  }

  const handleSubmit = () => {
    // Check if all questions are answered
    const allAnswered = content.questions.every(q => answers[q.id] !== undefined)
    
    if (!allAnswered) {
      setShowWarning(true)
      return
    }

    onComplete(answers)
  }

  const answeredCount = Object.keys(answers).length
  const totalQuestions = content.questions.length

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="p-6">
        <div className="flex items-center space-x-3 mb-4">
          <ClipboardCheck className="w-8 h-8 text-orange-500" />
          <h2 className="text-2xl font-bold text-gray-900">后测 Post-assessment</h2>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-2">{content.title}</h3>
            <p className="text-gray-600">{content.description}</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-900 text-sm">
              已完成 {answeredCount} / {totalQuestions} 题
            </p>
          </div>

          {showWarning && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <p className="text-yellow-800 text-sm">
                请回答所有问题后再提交
              </p>
            </div>
          )}

          <div className="space-y-6">
            {content.questions.map((question, qIndex) => (
              <div key={question.id} className="border border-gray-200 rounded-lg p-4">
                <p className="font-medium text-gray-900 mb-3">
                  {qIndex + 1}. {question.question}
                </p>
                <div className="space-y-2">
                  {question.options.map((option, oIndex) => (
                    <label
                      key={oIndex}
                      className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        answers[question.id] === oIndex
                          ? 'border-orange-500 bg-orange-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        checked={answers[question.id] === oIndex}
                        onChange={() => handleAnswerSelect(question.id, oIndex)}
                        className="w-4 h-4 text-orange-600"
                      />
                      <span className="text-gray-700">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSubmit} size="lg">
          提交答案
        </Button>
      </div>
    </div>
  )
}
