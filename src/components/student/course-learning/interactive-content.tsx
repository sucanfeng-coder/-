'use client'

import { useState } from 'react'
import { Card, Button } from '@/lib/shared-ui'
import { CheckCircle, XCircle, HelpCircle, Lightbulb, Target } from 'lucide-react'
import { Resource } from '@/lib/shared-types/course-learning'

interface InteractiveContentProps {
  resource: Resource
  onComplete?: (score: number) => void
}

interface QuizQuestion {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation?: string
}

interface InteractiveExercise {
  id: string
  type: 'quiz' | 'practice' | 'simulation'
  title: string
  description: string
  questions?: QuizQuestion[]
  content?: any
}

export function InteractiveContent({ resource, onComplete }: InteractiveContentProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({})
  const [showResults, setShowResults] = useState(false)
  const [score, setScore] = useState(0)

  // Parse interactive content from resource metadata
  const interactiveData: InteractiveExercise = resource.metadata?.interactive || {
    id: resource.id,
    type: 'quiz',
    title: resource.title,
    description: '完成以下练习来巩固你的学习',
    questions: [
      {
        id: '1',
        question: '示例问题：羽毛球的标准重量是多少？',
        options: ['4.74-5.50克', '5.50-6.00克', '6.00-6.50克', '6.50-7.00克'],
        correctAnswer: 0,
        explanation: '标准羽毛球的重量应在4.74-5.50克之间。'
      }
    ]
  }

  const questions = interactiveData.questions || []
  const currentQuestion = questions[currentQuestionIndex]

  const handleSelectAnswer = (questionId: string, answerIndex: number) => {
    if (showResults) return
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: answerIndex
    }))
  }

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1)
    }
  }

  const handleSubmit = () => {
    let correctCount = 0
    questions.forEach(q => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correctCount++
      }
    })
    const finalScore = (correctCount / questions.length) * 100
    setScore(finalScore)
    setShowResults(true)
    onComplete?.(finalScore)
  }

  const isAnswered = currentQuestion && selectedAnswers[currentQuestion.id] !== undefined
  const allAnswered = questions.every(q => selectedAnswers[q.id] !== undefined)

  if (questions.length === 0) {
    return (
      <Card className="p-8 text-center">
        <HelpCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">暂无互动内容</h3>
        <p className="text-gray-600">此资源的互动练习正在准备中</p>
      </Card>
    )
  }

  if (showResults) {
    return (
      <Card className="p-6">
        <div className="text-center mb-6">
          <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
            score >= 80 ? 'bg-green-100' : score >= 60 ? 'bg-yellow-100' : 'bg-red-100'
          }`}>
            {score >= 80 ? (
              <CheckCircle className="w-10 h-10 text-green-600" />
            ) : (
              <Target className="w-10 h-10 text-yellow-600" />
            )}
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">练习完成！</h2>
          <p className="text-3xl font-bold text-blue-600 mb-2">{score.toFixed(0)}分</p>
          <p className="text-gray-600">
            你答对了 {questions.filter(q => selectedAnswers[q.id] === q.correctAnswer).length} / {questions.length} 题
          </p>
        </div>

        {/* Results breakdown */}
        <div className="space-y-4 mb-6">
          {questions.map((question, index) => {
            const userAnswer = selectedAnswers[question.id]
            const isCorrect = userAnswer === question.correctAnswer
            
            return (
              <div key={question.id} className={`p-4 rounded-lg border-2 ${
                isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
              }`}>
                <div className="flex items-start space-x-3 mb-2">
                  {isCorrect ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 mb-2">
                      问题 {index + 1}: {question.question}
                    </p>
                    <p className="text-sm text-gray-700 mb-1">
                      你的答案: <span className={isCorrect ? 'text-green-700 font-medium' : 'text-red-700 font-medium'}>
                        {question.options[userAnswer]}
                      </span>
                    </p>
                    {!isCorrect && (
                      <p className="text-sm text-gray-700 mb-1">
                        正确答案: <span className="text-green-700 font-medium">
                          {question.options[question.correctAnswer]}
                        </span>
                      </p>
                    )}
                    {question.explanation && (
                      <div className="mt-2 p-3 bg-white rounded border border-gray-200">
                        <div className="flex items-start space-x-2">
                          <Lightbulb className="w-4 h-4 text-yellow-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-700">{question.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex justify-center space-x-4">
          <Button
            variant="outline"
            onClick={() => {
              setShowResults(false)
              setCurrentQuestionIndex(0)
              setSelectedAnswers({})
              setScore(0)
            }}
          >
            重新练习
          </Button>
          <Button
            variant="primary"
            onClick={() => onComplete?.(score)}
          >
            继续学习
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="mb-6 pb-4 border-b">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold text-gray-900">{interactiveData.title}</h2>
          <span className="text-sm text-gray-600">
            问题 {currentQuestionIndex + 1} / {questions.length}
          </span>
        </div>
        <p className="text-gray-600">{interactiveData.description}</p>
        
        {/* Progress bar */}
        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      {currentQuestion && (
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {currentQuestion.question}
          </h3>
          
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedAnswers[currentQuestion.id] === index
              
              return (
                <button
                  key={index}
                  onClick={() => handleSelectAnswer(currentQuestion.id, index)}
                  className={`w-full p-4 text-left rounded-lg border-2 transition-all ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-600'
                        : 'border-gray-300'
                    }`}>
                      {isSelected && (
                        <CheckCircle className="w-4 h-4 text-white" />
                      )}
                    </div>
                    <span className={`${isSelected ? 'text-gray-900 font-medium' : 'text-gray-700'}`}>
                      {option}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between pt-4 border-t">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
        >
          上一题
        </Button>
        
        <div className="flex space-x-2">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestionIndex(index)}
              className={`w-8 h-8 rounded-full text-sm font-medium transition-all ${
                index === currentQuestionIndex
                  ? 'bg-blue-600 text-white'
                  : selectedAnswers[questions[index].id] !== undefined
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {index + 1}
            </button>
          ))}
        </div>
        
        {currentQuestionIndex === questions.length - 1 && allAnswered ? (
          <Button
            variant="primary"
            onClick={handleSubmit}
          >
            提交答案
          </Button>
        ) : (
          <Button
            variant="primary"
            onClick={handleNext}
            disabled={currentQuestionIndex === questions.length - 1}
          >
            下一题
          </Button>
        )}
      </div>
    </Card>
  )
}
