'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Play, Clock, Eye, Star, Search, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { VideoPlayer } from '@/components/video/video-player'
import { VideoCardSkeleton } from '@/components/ui/skeleton'
import { apiClient } from '@/lib/api'

interface Video {
  id: string
  title: string
  description: string | null
  thumbnail?: string
  duration: string | null
  views: number
  rating: number
  category: string
  technique: string
  fileUrl: string
  difficulty: string
}

export default function StudentVideosPage() {
  const router = useRouter()
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null)
  const [selectedCategory, setSelectedCategory] = useState('全部')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [videos, setVideos] = useState<Video[]>([])

  const categories = ['全部', '基础技术', '进阶技术', '战术讲解', '比赛分析']

  useEffect(() => {
    fetchVideos()
  }, [])

  const fetchVideos = async () => {
    setLoading(true)
    try {
      const res = await apiClient.get<{ videos: Video[] }>('/videos')
      if (res.success && res.data?.videos) {
        setVideos(res.data.videos)
      } else {
        // 使用默认数据
        setVideos(defaultVideos)
      }
    } catch {
      setVideos(defaultVideos)
    } finally {
      setLoading(false)
    }
  }

  // 默认视频数据（当 API 无数据时显示）
  const defaultVideos: Video[] = [
    { id: '1', title: '正手高远球完整教学', description: '从握拍到击球的完整动作分解，适合初学者', thumbnail: '🏸', duration: '12:35', views: 2580, rating: 4.9, category: '基础技术', technique: '正手高远球', fileUrl: 'https://www.w3schools.com/html/mov_bbb.mp4', difficulty: '初级' },
    { id: '2', title: '反手高远球技术要点', description: '反手击球的发力技巧和常见错误纠正', thumbnail: '🎯', duration: '10:20', views: 1890, rating: 4.8, category: '基础技术', technique: '反手高远球', fileUrl: '', difficulty: '初级' },
    { id: '3', title: '发球技术全解析', description: '正手发高远球、发网前球、反手发球详解', thumbnail: '🎾', duration: '15:45', views: 3200, rating: 4.9, category: '基础技术', technique: '发球', fileUrl: '', difficulty: '初级' },
    { id: '4', title: '杀球技术与时机选择', description: '如何打出有威胁的杀球，时机判断很重要', thumbnail: '⚡', duration: '11:30', views: 2100, rating: 4.7, category: '进阶技术', technique: '杀球', fileUrl: '', difficulty: '中级' },
    { id: '5', title: '吊球与假动作', description: '吊球的手法变化和假动作运用', thumbnail: '🎭', duration: '9:15', views: 1650, rating: 4.6, category: '进阶技术', technique: '吊球', fileUrl: '', difficulty: '中级' },
    { id: '6', title: '网前技术：搓球与勾球', description: '网前小球技术的细节处理', thumbnail: '🕸️', duration: '13:20', views: 1420, rating: 4.8, category: '进阶技术', technique: '网前技术', fileUrl: '', difficulty: '中级' },
    { id: '7', title: '米字步法训练', description: '羽毛球基础步法的系统训练方法', thumbnail: '👟', duration: '14:50', views: 2800, rating: 4.9, category: '基础技术', technique: '步法', fileUrl: '', difficulty: '初级' },
    { id: '8', title: '单打战术基础', description: '单打比赛中的基本战术思路', thumbnail: '🧠', duration: '18:30', views: 1980, rating: 4.7, category: '战术讲解', technique: '战术', fileUrl: '', difficulty: '高级' },
    { id: '9', title: '双打配合与站位', description: '双打比赛中的轮转和配合要点', thumbnail: '👥', duration: '16:45', views: 1560, rating: 4.6, category: '战术讲解', technique: '双打', fileUrl: '', difficulty: '高级' },
    { id: '10', title: '2024全英赛精彩回顾', description: '顶级选手的技术动作分析', thumbnail: '🏆', duration: '22:10', views: 4500, rating: 4.9, category: '比赛分析', technique: '比赛', fileUrl: '', difficulty: '高级' },
  ]
  
  // 根据技术类型获取 emoji
  const getTechniqueEmoji = (technique: string) => {
    const emojiMap: Record<string, string> = {
      '正手高远球': '🏸', '反手高远球': '🎯', '发球': '🎾', '杀球': '⚡',
      '吊球': '🎭', '网前技术': '🕸️', '步法': '👟', '战术': '🧠',
      '双打': '👥', '比赛': '🏆', '综合': '📚',
    }
    return emojiMap[technique] || '🏸'
  }

  const filteredVideos = (loading ? [] : videos).filter(v => {
    const matchCategory = selectedCategory === '全部' || v.category === selectedCategory
    const matchSearch = v.title.toLowerCase().includes(searchQuery.toLowerCase()) || v.technique.toLowerCase().includes(searchQuery.toLowerCase())
    return matchCategory && matchSearch
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 overflow-y-auto pb-8">
      <div className="container mx-auto px-4 py-6">
        {/* 顶部导航 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button onClick={() => router.push('/student')} 
              className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                教学视频库
                <Sparkles className="w-5 h-5 text-blue-500" />
              </h1>
              <p className="text-gray-500 text-sm">观看专业教学视频，提升技术水平</p>
            </div>
          </div>
        </div>

        {/* 视频播放器 */}
        {selectedVideo && (
          <div className="mb-6 animate-fadeIn">
            <div className="bg-black rounded-2xl overflow-hidden shadow-2xl">
              {selectedVideo.fileUrl ? (
                <VideoPlayer 
                  src={selectedVideo.fileUrl} 
                  title={selectedVideo.title}
                  onComplete={() => console.log('Video completed')}
                />
              ) : (
                <div className="aspect-video flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                  <div className="text-center">
                    <span className="text-6xl mb-4 block">{selectedVideo.thumbnail || getTechniqueEmoji(selectedVideo.technique)}</span>
                    <p className="text-white text-xl font-medium">{selectedVideo.title}</p>
                    <p className="text-gray-400 mt-2">视频演示区域</p>
                    <p className="text-gray-500 text-sm mt-1">（实际部署时接入真实视频源）</p>
                  </div>
                </div>
              )}
            </div>
            <div className="bg-white rounded-2xl p-5 mt-4 shadow-sm border border-gray-100">
              <h2 className="text-xl font-bold text-gray-800">{selectedVideo.title}</h2>
              <p className="text-gray-600 mt-2">{selectedVideo.description}</p>
              <div className="flex items-center space-x-4 mt-4 text-sm text-gray-500">
                <span className="flex items-center"><Eye className="w-4 h-4 mr-1" />{selectedVideo.views} 次观看</span>
                <span className="flex items-center"><Star className="w-4 h-4 mr-1 text-yellow-500" />{selectedVideo.rating}</span>
                <span className="flex items-center"><Clock className="w-4 h-4 mr-1" />{selectedVideo.duration}</span>
                <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">{selectedVideo.technique}</span>
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">{selectedVideo.difficulty}</span>
              </div>
            </div>
          </div>
        )}

        {/* 搜索和筛选 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl p-4 mb-6 shadow-sm border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" placeholder="搜索视频..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {categories.map(cat => (
                <button key={cat} onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                    selectedCategory === cat 
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 视频列表 */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loading ? (
            // 骨架屏
            Array.from({ length: 6 }).map((_, i) => (
              <VideoCardSkeleton key={i} />
            ))
          ) : filteredVideos.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">没有找到相关视频</p>
            </div>
          ) : filteredVideos.map(video => (
            <div key={video.id} onClick={() => setSelectedVideo(video)}
              className={`bg-white rounded-2xl overflow-hidden shadow-sm border transition-all cursor-pointer hover:shadow-lg group ${
                selectedVideo?.id === video.id ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100'
              }`}>
              <div className="aspect-video bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center relative">
                <span className="text-5xl group-hover:scale-110 transition-transform">{video.thumbnail || getTechniqueEmoji(video.technique)}</span>
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                    <Play className="w-6 h-6 text-gray-800 ml-1" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">{video.duration}</span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-800 line-clamp-1">{video.title}</h3>
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{video.description}</p>
                <div className="flex items-center justify-between mt-3 text-xs text-gray-400">
                  <span className="flex items-center"><Eye className="w-3 h-3 mr-1" />{video.views}</span>
                  <span className="flex items-center"><Star className="w-3 h-3 mr-1 text-yellow-500" />{video.rating}</span>
                  <span className="px-2 py-0.5 bg-gray-100 rounded-full">{video.category}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// 移除未使用的 Filter import

