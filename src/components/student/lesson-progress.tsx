'use client'

import { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Step {
  id: string
  name: string
  icon: LucideIcon
  completed: boolean
}

interface LessonProgressProps {
  steps: Step[]
  currentStep: string
  onStepClick: (stepId: string) => void
}

export function LessonProgress({ steps, currentStep, onStepClick }: LessonProgressProps) {
  const currentIndex = steps.findIndex(s => s.id === currentStep)

  return (
    <div className="relative">
      {/* 进度线 - 移动端隐藏 */}
      <div className="hidden sm:block absolute top-5 left-6 right-6 h-0.5 bg-gray-200">
        <div 
          className="h-full bg-blue-500 transition-all duration-500"
          style={{ width: `${(currentIndex / (steps.length - 1)) * 100}%` }}
        />
      </div>

      {/* 步骤节点 - 移动端优化为更紧凑的布局 */}
      <div className="flex justify-between sm:grid sm:grid-cols-6 gap-1 sm:gap-2">
        {steps.map((step, index) => {
          const Icon = step.icon
          const isActive = step.id === currentStep
          const isCompleted = step.completed
          const isPast = currentIndex > index

          return (
            <div key={step.id} className="flex flex-col items-center flex-1">
              <button
                onClick={() => onStepClick(step.id)}
                className={cn(
                  'w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all relative z-10',
                  {
                    'bg-blue-500 text-white shadow-lg shadow-blue-500/30': isActive,
                    'bg-green-500 text-white': isCompleted,
                    'bg-blue-100 text-blue-600': isPast && !isCompleted,
                    'bg-gray-100 text-gray-400': !isActive && !isCompleted && !isPast,
                  }
                )}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
              
              <div className="mt-1.5 sm:mt-2 text-center">
                <p className={cn(
                  'text-xs font-medium',
                  {
                    'text-blue-600': isActive,
                    'text-green-600': isCompleted,
                    'text-gray-700': isPast && !isCompleted,
                    'text-gray-400': !isActive && !isCompleted && !isPast,
                  }
                )}>
                  {step.name}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
