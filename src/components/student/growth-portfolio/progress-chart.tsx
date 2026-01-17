'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import type { PerformanceData } from '@/lib/shared-types/growth-portfolio'

interface ProgressChartProps {
  data: PerformanceData[]
  title?: string
}

export function ProgressChart({ data, title = '学习进度' }: ProgressChartProps) {
  // Transform data for chart
  const chartData = data.map((item) => ({
    date: new Date(item.date).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }),
    score: item.score,
    activities: item.activitiesCompleted,
    timeSpent: item.timeSpent,
  }))

  return (
    <div className="w-full">
      {title && <h3 className="font-medium mb-3">{title}</h3>}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            tick={{ fill: '#6b7280', fontSize: 12 }} 
          />
          <YAxis 
            yAxisId="left"
            domain={[0, 100]} 
            tick={{ fill: '#6b7280', fontSize: 12 }}
            label={{ value: '分数', angle: -90, position: 'insideLeft', style: { fill: '#6b7280' } }}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            tick={{ fill: '#6b7280', fontSize: 12 }}
            label={{ value: '活动数', angle: 90, position: 'insideRight', style: { fill: '#6b7280' } }}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              border: '1px solid #e5e7eb', 
              borderRadius: '8px',
              padding: '8px 12px'
            }}
            labelStyle={{ fontWeight: 'bold', marginBottom: '4px' }}
          />
          <Legend />
          <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="score" 
            name="平均分数" 
            stroke="#3b82f6" 
            strokeWidth={2} 
            dot={{ fill: '#3b82f6', r: 4 }} 
            activeDot={{ r: 6 }}
          />
          <Line 
            yAxisId="right"
            type="monotone" 
            dataKey="activities" 
            name="完成活动" 
            stroke="#10b981" 
            strokeWidth={2} 
            dot={{ fill: '#10b981', r: 4 }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
