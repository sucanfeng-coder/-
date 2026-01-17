'use client'

import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Upload, Search, Trash2, Edit2, Check, X as XIcon, FolderUp, Sparkles, Play, Eye, HardDrive } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { VideoPlayer } from '@/components/video/video-player'

interface Video {
  id: string
  title: string
  description: string | null
  filename: string
  fileUrl: string
  category: string
  technique: string
  difficulty: string
  views: number
  rating: number
  fileSize: string | null
  duration: string | null
  status: string
  createdAt: string
}

interface UploadResult {
  success: { id: string; filename: string; title: string; category: string; technique: string; difficulty: string }[]
  failed: { filename: string; error: string }[]
}

export default function TeacherVideosPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedVideos, setSelectedVideos] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [showUploadResult, setShowUploadResult] = useState<UploadResult | null>(null)
  const [editingVideo, setEditingVideo] = useState<Video | null>(null)
  const [playingVideo, setPlayingVideo] = useState<Video | null>(null)

  const categories = ['全部', '基础技术', '进阶技术', '战术讲解', '比赛分析']
  const techniques = ['正手高远球', '反手高远球', '发球', '杀球', '吊球', '网前技术', '步法', '战术', '双打', '比赛', '综合']
  const difficulties = ['初级', '中级', '高级']

  useEffect(() => { fetchVideos() }, [filterCategory, searchQuery])

  const fetchVideos = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filterCategory && filterCategory !== '全部') params.append('category', filterCategory)
      if (searchQuery) params.append('search', searchQuery)
      
      const res = await apiClient.get<{ videos: Video[] }>(`/videos?${params}`)
      if (res.success && res.data) {
        setVideos(res.data.videos)
      }
    } catch (error) {
      console.error('Failed to fetch videos:', error)
    } finally {
      setLoading(false)
    }
  }


  // 批量上传（支持文件和文件夹）
  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    // 过滤出视频文件
    const videoFiles = Array.from(files).filter(file => 
      file.type.startsWith('video/') || 
      /\.(mp4|mov|webm|avi)$/i.test(file.name)
    )
    
    if (videoFiles.length === 0) {
      alert('未找到视频文件，请选择 MP4/MOV/WebM 格式的视频')
      return
    }

    setUploading(true)
    setUploadProgress(0)

    const formData = new FormData()
    videoFiles.forEach(file => formData.append('videos', file))

    try {
      const token = localStorage.getItem('auth_token')
      const xhr = new XMLHttpRequest()
      
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100))
        }
      }

      xhr.onload = () => {
        const res = JSON.parse(xhr.responseText)
        if (res.success) {
          setShowUploadResult(res.data)
          fetchVideos()
        } else {
          alert(res.message || '上传失败')
        }
        setUploading(false)
        setUploadProgress(0)
      }

      xhr.onerror = () => {
        alert('上传失败，请重试')
        setUploading(false)
        setUploadProgress(0)
      }

      xhr.open('POST', '/api/videos/batch-upload')
      xhr.setRequestHeader('Authorization', `Bearer ${token}`)
      xhr.send(formData)
    } catch (error) {
      alert('上传失败')
      setUploading(false)
    }

    if (fileInputRef.current) fileInputRef.current.value = ''
    if (folderInputRef.current) folderInputRef.current.value = ''
  }

  // 批量删除
  const handleBatchDelete = async () => {
    if (selectedVideos.length === 0) return
    if (!confirm(`确定删除选中的 ${selectedVideos.length} 个视频吗？`)) return

    try {
      await apiClient.delete('/videos/batch', { videoIds: selectedVideos })
      setSelectedVideos([])
      fetchVideos()
    } catch (error) {
      alert('删除失败')
    }
  }

  // 批量更新分类
  const handleBatchUpdateCategory = async (category: string) => {
    if (selectedVideos.length === 0) return
    try {
      await apiClient.put('/videos/batch-update', { videoIds: selectedVideos, category })
      setSelectedVideos([])
      fetchVideos()
    } catch (error) {
      alert('更新失败')
    }
  }

  // 更新单个视频
  const handleUpdateVideo = async () => {
    if (!editingVideo) return
    try {
      await apiClient.put(`/videos/${editingVideo.id}`, {
        title: editingVideo.title,
        description: editingVideo.description,
        category: editingVideo.category,
        technique: editingVideo.technique,
        difficulty: editingVideo.difficulty,
      })
      setEditingVideo(null)
      fetchVideos()
    } catch (error) {
      alert('更新失败')
    }
  }

  // 删除单个视频
  const handleDeleteVideo = async (id: string) => {
    if (!confirm('确定删除这个视频吗？')) return
    try {
      await apiClient.delete(`/videos/${id}`)
      fetchVideos()
    } catch (error) {
      alert('删除失败')
    }
  }

  const toggleSelect = (id: string) => {
    setSelectedVideos(prev => prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id])
  }

  const toggleSelectAll = () => {
    if (selectedVideos.length === videos.length) {
      setSelectedVideos([])
    } else {
      setSelectedVideos(videos.map(v => v.id))
    }
  }

  const getDifficultyColor = (d: string) => {
    const colors: Record<string, string> = {
      '初级': 'bg-green-100 text-green-700',
      '中级': 'bg-yellow-100 text-yellow-700',
      '高级': 'bg-red-100 text-red-700',
    }
    return colors[d] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <button onClick={() => router.push('/teacher')} className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
                视频库管理 <Sparkles className="w-5 h-5 text-blue-500" />
              </h1>
              <p className="text-gray-500 text-sm">批量上传、AI自动分类</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {/* 文件选择 */}
            <input ref={fileInputRef} type="file" accept="video/*" multiple onChange={handleBatchUpload} className="hidden" />
            {/* 文件夹选择 */}
            <input 
              ref={folderInputRef} 
              type="file" 
              accept="video/*" 
              onChange={handleBatchUpload} 
              className="hidden"
              {...{ webkitdirectory: '', directory: '' } as any}
            />
            <button onClick={() => folderInputRef.current?.click()} disabled={uploading}
              className="flex items-center space-x-2 px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all disabled:opacity-50">
              <FolderUp className="w-4 h-4" />
              <span className="hidden sm:inline">上传文件夹</span>
            </button>
            <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
              className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50">
              <Upload className="w-4 h-4" />
              <span>{uploading ? `${uploadProgress}%` : '选择文件'}</span>
            </button>
          </div>
        </div>


        {/* 上传结果弹窗 */}
        {showUploadResult && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto">
              <h3 className="text-lg font-bold mb-4 flex items-center">
                <Check className="w-5 h-5 text-green-500 mr-2" />
                上传完成
              </h3>
              
              {showUploadResult.success.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-green-600 mb-2">✅ 成功 {showUploadResult.success.length} 个</p>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {showUploadResult.success.map((v, i) => (
                      <div key={i} className="text-sm bg-green-50 p-2 rounded-lg">
                        <p className="font-medium truncate">{v.title}</p>
                        <p className="text-xs text-gray-500">{v.category} · {v.technique} · {v.difficulty}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {showUploadResult.failed.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-red-600 mb-2">❌ 失败 {showUploadResult.failed.length} 个</p>
                  <div className="space-y-2">
                    {showUploadResult.failed.map((v, i) => (
                      <div key={i} className="text-sm bg-red-50 p-2 rounded-lg">
                        <p className="font-medium truncate">{v.filename}</p>
                        <p className="text-xs text-red-500">{v.error}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="bg-blue-50 p-3 rounded-xl mb-4">
                <p className="text-sm text-blue-700 font-medium">💡 命名规范提示</p>
                <p className="text-xs text-blue-600 mt-1">文件名格式：技术_难度_标题.mp4</p>
                <p className="text-xs text-blue-600">例如：正手高远球_初级_握拍姿势.mp4</p>
              </div>
              
              <button onClick={() => setShowUploadResult(null)} className="w-full py-2.5 bg-blue-600 text-white rounded-xl">
                确定
              </button>
            </div>
          </div>
        )}

        {/* 编辑弹窗 */}
        {editingVideo && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full">
              <h3 className="text-lg font-bold mb-4">编辑视频信息</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600">标题</label>
                  <input type="text" value={editingVideo.title} onChange={e => setEditingVideo({ ...editingVideo, title: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
                </div>
                <div>
                  <label className="text-sm text-gray-600">描述</label>
                  <textarea value={editingVideo.description || ''} onChange={e => setEditingVideo({ ...editingVideo, description: e.target.value })}
                    className="w-full mt-1 px-3 py-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20" rows={2} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-sm text-gray-600">分类</label>
                    <select value={editingVideo.category} onChange={e => setEditingVideo({ ...editingVideo, category: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border rounded-xl">
                      {categories.filter(c => c !== '全部').map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">技术</label>
                    <select value={editingVideo.technique} onChange={e => setEditingVideo({ ...editingVideo, technique: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border rounded-xl">
                      {techniques.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">难度</label>
                    <select value={editingVideo.difficulty} onChange={e => setEditingVideo({ ...editingVideo, difficulty: e.target.value })}
                      className="w-full mt-1 px-3 py-2 border rounded-xl">
                      {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button onClick={() => setEditingVideo(null)} className="flex-1 py-2.5 border rounded-xl text-gray-600">取消</button>
                <button onClick={handleUpdateVideo} className="flex-1 py-2.5 bg-blue-600 text-white rounded-xl">保存</button>
              </div>
            </div>
          </div>
        )}

        {/* 视频播放弹窗 */}
        {playingVideo && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl overflow-hidden max-w-4xl w-full max-h-[90vh] flex flex-col">
              <div className="flex items-center justify-between p-4 border-b">
                <h3 className="font-bold text-lg truncate">{playingVideo.title}</h3>
                <button onClick={() => setPlayingVideo(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 bg-black">
                <VideoPlayer 
                  src={playingVideo.fileUrl} 
                  title={playingVideo.title}
                />
              </div>
              <div className="p-4 border-t">
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">{playingVideo.category}</span>
                  <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full">{playingVideo.technique}</span>
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">{playingVideo.difficulty}</span>
                  <span className="flex items-center"><Eye className="w-4 h-4 mr-1" />{playingVideo.views} 次观看</span>
                </div>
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
                <button key={cat} onClick={() => setFilterCategory(cat === '全部' ? '' : cat)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                    (cat === '全部' && !filterCategory) || filterCategory === cat
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 批量操作栏 */}
        {selectedVideos.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-4 flex items-center justify-between">
            <span className="text-sm text-blue-700">已选择 {selectedVideos.length} 个视频</span>
            <div className="flex items-center space-x-2">
              <select onChange={e => e.target.value && handleBatchUpdateCategory(e.target.value)} defaultValue=""
                className="px-3 py-1.5 text-sm border rounded-lg">
                <option value="">批量修改分类</option>
                {categories.filter(c => c !== '全部').map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={handleBatchDelete} className="px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg flex items-center space-x-1">
                <Trash2 className="w-4 h-4" />
                <span>删除</span>
              </button>
            </div>
          </div>
        )}


        {/* 视频列表 */}
        <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* 表头 */}
          <div className="hidden md:grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b text-sm font-medium text-gray-600">
            <div className="col-span-1 flex items-center">
              <input type="checkbox" checked={selectedVideos.length === videos.length && videos.length > 0} onChange={toggleSelectAll}
                className="w-4 h-4 rounded border-gray-300" />
            </div>
            <div className="col-span-4">视频信息</div>
            <div className="col-span-2">分类</div>
            <div className="col-span-2">技术/难度</div>
            <div className="col-span-2">数据</div>
            <div className="col-span-1">操作</div>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">加载中...</p>
            </div>
          ) : videos.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-4">暂无视频</p>
              <button onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm">
                上传视频
              </button>
            </div>
          ) : (
            <div className="divide-y">
              {videos.map(video => (
                <div key={video.id} className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 hover:bg-gray-50 transition-colors items-center">
                  {/* 选择框 */}
                  <div className="hidden md:flex col-span-1 items-center">
                    <input type="checkbox" checked={selectedVideos.includes(video.id)} onChange={() => toggleSelect(video.id)}
                      className="w-4 h-4 rounded border-gray-300" />
                  </div>
                  
                  {/* 视频信息 */}
                  <div className="col-span-1 md:col-span-4 flex items-center space-x-3">
                    <div 
                      onClick={() => setPlayingVideo(video)}
                      className="w-20 h-14 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center flex-shrink-0 relative group cursor-pointer hover:from-blue-100 hover:to-blue-200 transition-all"
                    >
                      <Play className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                      {video.duration && (
                        <span className="absolute bottom-1 right-1 bg-black/70 text-white text-xs px-1 rounded">{video.duration}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-gray-800 truncate cursor-pointer hover:text-blue-600" onClick={() => setPlayingVideo(video)}>{video.title}</p>
                      <p className="text-xs text-gray-400 truncate">{video.filename}</p>
                    </div>
                  </div>
                  
                  {/* 分类 */}
                  <div className="col-span-1 md:col-span-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">{video.category}</span>
                  </div>
                  
                  {/* 技术/难度 */}
                  <div className="col-span-1 md:col-span-2 flex flex-wrap gap-1">
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">{video.technique}</span>
                    <span className={`px-2 py-0.5 rounded text-xs ${getDifficultyColor(video.difficulty)}`}>{video.difficulty}</span>
                  </div>
                  
                  {/* 数据 */}
                  <div className="col-span-1 md:col-span-2 flex items-center space-x-3 text-xs text-gray-500">
                    <span className="flex items-center"><Eye className="w-3 h-3 mr-1" />{video.views}</span>
                    {video.fileSize && <span className="flex items-center"><HardDrive className="w-3 h-3 mr-1" />{video.fileSize}</span>}
                  </div>
                  
                  {/* 操作 */}
                  <div className="col-span-1 md:col-span-1 flex items-center space-x-2">
                    <button onClick={() => setEditingVideo(video)} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDeleteVideo(video.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 上传提示 */}
        <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-5 border border-blue-100">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
            <Sparkles className="w-5 h-5 mr-2 text-blue-500" />
            AI 自动分类说明
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
            <div>
              <p className="font-medium text-gray-700 mb-2">📁 支持格式</p>
              <p>MP4、MOV、WebM，单文件最大 500MB</p>
            </div>
            <div>
              <p className="font-medium text-gray-700 mb-2">📝 命名规范（推荐）</p>
              <p>技术_难度_标题.mp4</p>
              <p className="text-xs text-gray-400 mt-1">例：正手高远球_初级_握拍姿势.mp4</p>
            </div>
            <div>
              <p className="font-medium text-gray-700 mb-2">🤖 自动分类</p>
              <p>系统会根据文件名自动识别技术类型、难度和分类</p>
            </div>
            <div>
              <p className="font-medium text-gray-700 mb-2">✏️ 手动调整</p>
              <p>上传后可随时编辑视频信息和分类</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
