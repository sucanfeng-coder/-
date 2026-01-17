'use client'

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts'

interface ClassCompareChartProps {
  data: { name: string; preScore: number; postScore: number }[]
  title?: string
}

export function ClassCompareChart({ data, title }: ClassCompareChartProps) {
  return (
    <div className="w-full">
      {title && <h3 className="font-medium mb-3">{title}</h3>}
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} />
          <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 12 }} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
          />
          <Legend />
          <Bar dataKey="preScore" name="前测" fill="#f59e0b" radius={[4, 4, 0, 0]} />
          <Bar dataKey="postScore" name="后测" fill="#10b981" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

interface SkillDistributionChartProps {
  data: { level: string; count: number }[]
  title?: string
}

const COLORS = ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#10b981']

export function SkillDistributionChart({ data, title }: SkillDistributionChartProps) {
  return (
    <div className="w-full">
      {title && <h3 className="font-medium mb-3">{title}</h3>}
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="level" tick={{ fill: '#6b7280', fontSize: 12 }} />
          <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
            formatter={(value: number) => [`${value}人`, '学生数']}
          />
          <Bar dataKey="count" name="学生数" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
