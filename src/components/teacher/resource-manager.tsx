'use client'

import { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Video, 
  FileText, 
  Presentation, 
  Target,
  AlertCircle,
  Loader2,
  ExternalLink,
  Tag,
  Grid,
  List,
  X
} from 'lucide-react'
import { apiClient } from '@/lib/api'
import type { TeachingResource } from '@/lib/shared-types/teaching-cockpit'

interface ResourceManagerProps {
  className?: string
}

type ViewMode = 'grid' | 'list'
type ResourceType = 'video' | 'document' | 'presentation' | 'exercise' | 'all'

export function ResourceManager({ className = '' }: ResourceManagerProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [resources, setResources] = useState<TeachingResource[]>([])
  const [filteredResources, setFilteredResources] = useState<TeachingResource[]>([])
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedType, setSelectedType] = useState<ResourceType>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  
  // Derived data
  const [categories, setCategories] = useState<string[]>([])
  const [allTags, setAllTags] = useState<string[]>([])

  useEffect(() => {
    fetchResources()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [resources, searchQuery, selectedType, selectedCategory, selectedTags])

  const fetchResources = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await apiClient.get<TeachingResource[]>('/teaching-cockpit/resources')
      
      if (response.success && response.data) {
        setResources(response.data)
        
        // Extract unique categories and tags
        const uniqueCategories = Array.from(new Set(response.data.map(r => r.category)))
        const uniqueTags = Array.from(new Set(response.data.flatMap(r => r.tags)))
        
        setCategories(uniqueCategories.sort())
        setAllTags(uniqueTags.sort())
      } else {
        setError('Failed to load resources')
      }
    } catch (err: any) {
      console.error('Failed to fetch resources:', err)
      setError(err.message || 'Failed to load resources')
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...resources]
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(resource => 
        resource.title.toLowerCase().includes(query) ||
        resource.description.toLowerCase().includes(query) ||
        resource.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }
    
    // Filter by type
    if (selectedType !== 'all') {
      filtered = filtered.filter(resource => resource.type === selectedType)
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(resource => resource.category === selectedCategory)
    }
    
    // Filter by tags
    if (selectedTags.length > 0) {
      filtered = filtered.filter(resource => 
        selectedTags.every(tag => resource.tags.includes(tag))
      )
    }
    
    setFilteredResources(filtered)
  }

  const handleToggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    )
  }

  const handleClearFilters = () => {
    setSearchQuery('')
    setSelectedType('all')
    setSelectedCategory('all')
    setSelectedTags([])
  }

  const hasActiveFilters = searchQuery || selectedType !== 'all' || selectedCategory !== 'all' || selectedTags.length > 0

  if (loading) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-6"></div>
          <div className="h-12 bg-gray-100 rounded-lg mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-48 bg-gray-100 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={`${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <p className="text-red-700 font-medium">{error}</p>
          <button 
            onClick={fetchResources}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            📚 Teaching Resources
          </h2>
          <p className="text-gray-500 text-sm mt-1">
            {filteredResources.length} {filteredResources.length === 1 ? 'resource' : 'resources'} available
          </p>
        </div>
        
        {/* View Mode Toggle */}
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded transition-colors ${
              viewMode === 'grid' 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
            aria-label="Grid view"
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded transition-colors ${
              viewMode === 'list' 
                ? 'bg-white text-indigo-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-800'
            }`}
            aria-label="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search resources by title, description, or tags..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Type Filter */}
          <div>
            <label htmlFor="type-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Resource Type
            </label>
            <select
              id="type-filter"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as ResourceType)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="video">Videos</option>
              <option value="document">Documents</option>
              <option value="presentation">Presentations</option>
              <option value="exercise">Exercises</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Clear Filters */}
          <div className="flex items-end">
            <button
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              className="w-full px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 disabled:text-gray-400 disabled:hover:bg-transparent disabled:cursor-not-allowed rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <X className="w-4 h-4" />
              Clear Filters
            </button>
          </div>
        </div>

        {/* Tag Filter */}
        {allTags.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Tags
            </label>
            <div className="flex flex-wrap gap-2">
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => handleToggleTag(tag)}
                  className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                    selectedTags.includes(tag)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-indigo-400'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Resources Display */}
      {filteredResources.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
          <Filter className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No resources found</h3>
          <p className="text-gray-500 text-sm mb-4">
            {hasActiveFilters 
              ? 'Try adjusting your filters to see more results'
              : 'No teaching resources are available yet'
            }
          </p>
          {hasActiveFilters && (
            <button
              onClick={handleClearFilters}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Clear All Filters
            </button>
          )}
        </div>
      ) : (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
            : 'space-y-4'
        }>
          {filteredResources.map(resource => (
            <ResourceCard 
              key={resource.id} 
              resource={resource} 
              viewMode={viewMode}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// Resource Card Component
interface ResourceCardProps {
  resource: TeachingResource
  viewMode: ViewMode
}

function ResourceCard({ resource, viewMode }: ResourceCardProps) {
  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-5 h-5 text-red-600" />
      case 'document':
        return <FileText className="w-5 h-5 text-blue-600" />
      case 'presentation':
        return <Presentation className="w-5 h-5 text-orange-600" />
      case 'exercise':
        return <Target className="w-5 h-5 text-green-600" />
      default:
        return <FileText className="w-5 h-5 text-gray-600" />
    }
  }

  const getResourceColor = (type: string) => {
    switch (type) {
      case 'video':
        return 'bg-red-50 border-red-200 hover:border-red-300'
      case 'document':
        return 'bg-blue-50 border-blue-200 hover:border-blue-300'
      case 'presentation':
        return 'bg-orange-50 border-orange-200 hover:border-orange-300'
      case 'exercise':
        return 'bg-green-50 border-green-200 hover:border-green-300'
      default:
        return 'bg-gray-50 border-gray-200 hover:border-gray-300'
    }
  }

  if (viewMode === 'list') {
    return (
      <div className={`bg-white rounded-xl p-4 border-2 transition-all hover:shadow-md ${getResourceColor(resource.type)}`}>
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            {getResourceIcon(resource.type)}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4 mb-2">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 text-base mb-1">{resource.title}</h3>
                <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                  <span className="capitalize">{resource.type}</span>
                  <span>•</span>
                  <span>{resource.category}</span>
                </div>
              </div>
              <a
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-shrink-0 px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
              >
                View
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            
            <p className="text-sm text-gray-600 mb-3">{resource.description}</p>
            
            {resource.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {resource.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 bg-white text-xs text-gray-600 rounded-full border border-gray-300 flex items-center gap-1"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  // Grid view
  return (
    <div className={`bg-white rounded-xl p-5 border-2 transition-all hover:shadow-md ${getResourceColor(resource.type)}`}>
      <div className="flex items-start justify-between mb-3">
        {getResourceIcon(resource.type)}
        <span className="text-xs text-gray-500 capitalize">{resource.type}</span>
      </div>
      
      <h3 className="font-semibold text-gray-800 text-base mb-2 line-clamp-2">{resource.title}</h3>
      
      <p className="text-xs text-gray-500 mb-3">{resource.category}</p>
      
      <p className="text-sm text-gray-600 mb-4 line-clamp-3">{resource.description}</p>
      
      {resource.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-4">
          {resource.tags.slice(0, 3).map((tag, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 bg-white text-xs text-gray-600 rounded-full border border-gray-300"
            >
              {tag}
            </span>
          ))}
          {resource.tags.length > 3 && (
            <span className="px-2 py-0.5 text-xs text-gray-500">
              +{resource.tags.length - 3}
            </span>
          )}
        </div>
      )}
      
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
      >
        View Resource
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  )
}

export default ResourceManager
