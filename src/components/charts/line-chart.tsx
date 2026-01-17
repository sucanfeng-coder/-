'use client'

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

interface ScoreTrendChartProps {
  data: { week: string; preScore: number; postScore: number }[]
  title?: string
}

export function ScoreTrendChart({ data, title }: ScoreTrendChartProps) {
  return (
    <div className="w-full">
      {title && <h3 className="font-medium mb-3">{title}</h3>}
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 12 }} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
            labelStyle={{ fontWeight: 'bold' }}
          />
          <Legend />
          <Line type="monotone" dataKey="preScore" name="前测" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b' }} />
          <Line type="monotone" dataKey="postScore" name="后测" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

interface SkillProgressChartProps {
  data: { week: string; level: number }[]
  title?: string
}

export function SkillProgressChart({ data, title }: SkillProgressChartProps) {
  return (
    <div className="w-full">
      {title && <h3 className="font-medium mb-3">{title}</h3>}
      <ResponsiveContainer width="100%" height={200}>
        <LineChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 12 }} />
          <YAxis domain={[0, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fill: '#6b7280', fontSize: 12 }} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
            formatter={(value: number) => [`${value}级`, '技术等级']}
          />
          <Line type="monotone" dataKey="level" name="技术等级" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: '#8b5cf6', r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
