'use client'

import { ResourceManager } from '@/components/teacher/resource-manager'
import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function TeachingResourcesPage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header with back button */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.push('/teacher')}
            className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
              Teaching Resources
            </h1>
            <p className="text-gray-500 text-sm">
              Browse and manage teaching materials
            </p>
          </div>
        </div>

        {/* Resource Manager Component */}
        <ResourceManager />
      </div>
    </div>
  )
}
