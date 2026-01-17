'use client'

import { useState } from 'react'
import { Calendar, Filter } from 'lucide-react'

export interface FilterOptions {
  period: 'week' | 'month' | 'year' | 'all'
  startDate?: string
  endDate?: string
  skillCategory?: string
}

interface FilterControlsProps {
  onFilterChange: (filters: FilterOptions) => void
  skillCategories?: string[]
}

export function FilterControls({ onFilterChange, skillCategories = [] }: FilterControlsProps) {
  const [period, setPeriod] = useState<FilterOptions['period']>('month')
  const [skillCategory, setSkillCategory] = useState<string>('all')
  const [showCustomDate, setShowCustomDate] = useState(false)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const handlePeriodChange = (newPeriod: FilterOptions['period']) => {
    setPeriod(newPeriod)
    setShowCustomDate(newPeriod === 'all')
    
    if (newPeriod !== 'all') {
      onFilterChange({
        period: newPeriod,
        skillCategory: skillCategory === 'all' ? undefined : skillCategory,
      })
    }
  }

  const handleSkillCategoryChange = (category: string) => {
    setSkillCategory(category)
    onFilterChange({
      period,
      startDate: showCustomDate ? startDate : undefined,
      endDate: showCustomDate ? endDate : undefined,
      skillCategory: category === 'all' ? undefined : category,
    })
  }

  const handleCustomDateApply = () => {
    if (startDate && endDate) {
      onFilterChange({
        period: 'all',
        startDate,
        endDate,
        skillCategory: skillCategory === 'all' ? undefined : skillCategory,
      })
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Filter className="w-5 h-5 text-gray-600" />
        <h3 className="text-lg font-semibold text-gray-900">筛选条件</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Time Period Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Calendar className="w-4 h-4 inline mr-1" />
            时间范围
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handlePeriodChange('week')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                period === 'week'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              最近一周
            </button>
            <button
              onClick={() => handlePeriodChange('month')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                period === 'month'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              最近一月
            </button>
            <button
              onClick={() => handlePeriodChange('year')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                period === 'year'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              最近一年
            </button>
            <button
              onClick={() => handlePeriodChange('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                period === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              自定义
            </button>
          </div>

          {/* Custom Date Range */}
          {showCustomDate && (
            <div className="mt-3 space-y-2">
              <div className="flex gap-2 items-center">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="开始日期"
                />
                <span className="text-gray-500">至</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="结束日期"
                />
              </div>
              <button
                onClick={handleCustomDateApply}
                disabled={!startDate || !endDate}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
              >
                应用日期范围
              </button>
            </div>
          )}
        </div>

        {/* Skill Category Filter */}
        {skillCategories.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              技能类别
            </label>
            <select
              value={skillCategory}
              onChange={(e) => handleSkillCategoryChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">全部类别</option>
              {skillCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </div>
  )
}
