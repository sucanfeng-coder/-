'use client'

import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend, Tooltip } from 'recharts'
import type { SkillMastery } from '@/lib/shared-types/growth-portfolio'

interface SkillRadarProps {
  data: SkillMastery[]
  title?: string
}

export function SkillRadar({ data, title = '技能掌握度' }: SkillRadarProps) {
  // Transform data for radar chart
  const chartData = data.map((skill) => ({
    subject: skill.skillName,
    value: skill.masteryLevel,
    fullMark: 100,
    category: skill.category,
    trend: skill.trend,
  }))

  // Custom tooltip to show additional info
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900">{data.subject}</p>
          <p className="text-sm text-gray-600">掌握度: {data.value}%</p>
          <p className="text-sm text-gray-600">分类: {data.category}</p>
          <p className="text-sm">
            趋势: 
            <span className={`ml-1 font-medium ${
              data.trend === 'improving' ? 'text-green-600' : 
              data.trend === 'declining' ? 'text-red-600' : 
              'text-gray-600'
            }`}>
              {data.trend === 'improving' ? '↑ 提升中' : 
               data.trend === 'declining' ? '↓ 下降' : 
               '→ 稳定'}
            </span>
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="w-full">
      {title && <h3 className="text-center font-medium mb-2">{title}</h3>}
      <ResponsiveContainer width="100%" height={350}>
        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#6b7280', fontSize: 11 }}
          />
          <PolarRadiusAxis 
            angle={30} 
            domain={[0, 100]} 
            tick={{ fill: '#9ca3af', fontSize: 10 }}
            tickCount={6}
          />
          <Radar 
            name="掌握度" 
            dataKey="value" 
            stroke="#8b5cf6" 
            fill="#8b5cf6" 
            fillOpacity={0.5}
            strokeWidth={2}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
        </RadarChart>
      </ResponsiveContainer>
      
      {/* Trend Legend */}
      <div className="mt-4 flex justify-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <span className="text-green-600">↑</span>
          <span className="text-gray-600">提升中</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-gray-600">→</span>
          <span className="text-gray-600">稳定</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-red-600">↓</span>
          <span className="text-gray-600">下降</span>
        </div>
      </div>
    </div>
  )
}
