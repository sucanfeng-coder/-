'use client'

import { useState, useRef, useEffect } from 'react'
import { Play, Pause, Volume2, VolumeX, Maximize, SkipBack, SkipForward, Settings } from 'lucide-react'

interface VideoPlayerProps {
  src: string
  poster?: string
  title?: string
  onProgress?: (progress: number) => void
  onComplete?: () => void
}

export function VideoPlayer({ src, poster, title, onProgress, onComplete }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [progress, setProgress] = useState(0)
  const [showControls, setShowControls] = useState(true)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [showSettings, setShowSettings] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video || !src) return

    setIsLoading(true)
    setError(null)
    setIsPlaying(false)

    // 直接使用原生播放
    video.src = src

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime)
      const prog = (video.currentTime / video.duration) * 100
      setProgress(isNaN(prog) ? 0 : prog)
      onProgress?.(prog)
    }

    const handleLoadedMetadata = () => {
      setDuration(video.duration)
      setIsLoading(false)
    }

    const handleEnded = () => {
      setIsPlaying(false)
      onComplete?.()
    }

    const handleError = () => {
      console.error('Video error:', video.error)
      setError(`视频加载失败`)
      setIsLoading(false)
    }

    const handleCanPlay = () => {
      setIsLoading(false)
      setError(null)
    }

    video.addEventListener('timeupdate', handleTimeUpdate)
    video.addEventListener('loadedmetadata', handleLoadedMetadata)
    video.addEventListener('ended', handleEnded)
    video.addEventListener('error', handleError)
    video.addEventListener('canplay', handleCanPlay)

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate)
      video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      video.removeEventListener('ended', handleEnded)
      video.removeEventListener('error', handleError)
      video.removeEventListener('canplay', handleCanPlay)
    }
  }, [src, onProgress, onComplete])

  const togglePlay = () => {
    const video = videoRef.current
    if (!video) return
    if (isPlaying) {
      video.pause()
    } else {
      video.play().catch(e => console.error('Play error:', e))
    }
    setIsPlaying(!isPlaying)
  }

  const toggleMute = () => {
    const video = videoRef.current
    if (!video) return
    video.muted = !isMuted
    setIsMuted(!isMuted)
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const video = videoRef.current
    if (!video) return
    const time = (parseFloat(e.target.value) / 100) * duration
    video.currentTime = time
    setProgress(parseFloat(e.target.value))
  }

  const skip = (seconds: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = Math.max(0, Math.min(duration, video.currentTime + seconds))
  }

  const toggleFullscreen = async () => {
    const video = videoRef.current
    const container = containerRef.current
    if (!video || !container) return

    try {
      // 检查是否已全屏
      const isFullscreen = document.fullscreenElement || (document as any).webkitFullscreenElement
      
      if (isFullscreen) {
        // 退出全屏
        if (document.exitFullscreen) {
          await document.exitFullscreen()
        } else if ((document as any).webkitExitFullscreen) {
          (document as any).webkitExitFullscreen()
        }
      } else {
        // 优先使用视频元素的原生全屏（更好的兼容性）
        if ((video as any).webkitEnterFullscreen) {
          // iOS Safari
          (video as any).webkitEnterFullscreen()
        } else if (video.requestFullscreen) {
          await video.requestFullscreen()
        } else if ((video as any).webkitRequestFullscreen) {
          (video as any).webkitRequestFullscreen()
        } else if (container.requestFullscreen) {
          await container.requestFullscreen()
        } else if ((container as any).webkitRequestFullscreen) {
          (container as any).webkitRequestFullscreen()
        }
      }
    } catch (e) {
      console.error('Fullscreen error:', e)
    }
  }

  const changePlaybackRate = (rate: number) => {
    const video = videoRef.current
    if (!video) return
    video.playbackRate = rate
    setPlaybackRate(rate)
    setShowSettings(false)
  }

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00'
    const mins = Math.floor(time / 60)
    const secs = Math.floor(time % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div 
      ref={containerRef}
      className="relative bg-black rounded-2xl overflow-hidden group"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => !isPlaying || setShowControls(false)}
    >
      <video 
        ref={videoRef} 
        poster={poster} 
        className="w-full aspect-video" 
        onClick={togglePlay} 
        onDoubleClick={toggleFullscreen}
        playsInline 
        preload="auto"
        webkit-playsinline="true"
      />

      {isLoading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <div className="text-center text-white p-4">
            <p className="text-red-400 mb-2">⚠️ {error}</p>
            <button onClick={() => window.open(src, '_blank')} className="px-4 py-2 bg-blue-600 rounded-lg text-sm">下载观看</button>
          </div>
        </div>
      )}

      {!isPlaying && !isLoading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer" onClick={togglePlay}>
          <div className="w-20 h-20 bg-white/90 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform">
            <Play className="w-10 h-10 text-gray-800 ml-1" />
          </div>
        </div>
      )}

      {title && showControls && (
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/70 to-transparent">
          <h3 className="text-white font-medium">{title}</h3>
        </div>
      )}

      <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        <div className="mb-3">
          <input type="range" min="0" max="100" value={progress} onChange={handleSeek}
            className="w-full h-1 bg-white/30 rounded-full appearance-none cursor-pointer"
            style={{ background: `linear-gradient(to right, #3b82f6 ${progress}%, rgba(255,255,255,0.3) ${progress}%)` }} />
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button onClick={() => skip(-10)} className="text-white/80 hover:text-white"><SkipBack className="w-5 h-5" /></button>
            <button onClick={togglePlay} className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center">
              {isPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white ml-0.5" />}
            </button>
            <button onClick={() => skip(10)} className="text-white/80 hover:text-white"><SkipForward className="w-5 h-5" /></button>
            <button onClick={toggleMute} className="text-white/80 hover:text-white">{isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}</button>
            <span className="text-white/80 text-sm">{formatTime(currentTime)} / {formatTime(duration)}</span>
          </div>
          <div className="flex items-center space-x-3">
            <div className="relative">
              <button onClick={() => setShowSettings(!showSettings)} className="text-white/80 hover:text-white"><Settings className="w-5 h-5" /></button>
              {showSettings && (
                <div className="absolute bottom-full right-0 mb-2 bg-gray-900 rounded-lg p-2 min-w-[100px]">
                  <p className="text-xs text-gray-400 mb-1 px-2">播放速度</p>
                  {[0.5, 0.75, 1, 1.25, 1.5, 2].map(rate => (
                    <button key={rate} onClick={() => changePlaybackRate(rate)}
                      className={`block w-full text-left px-3 py-1.5 text-sm rounded ${playbackRate === rate ? 'bg-blue-600 text-white' : 'text-white/80 hover:bg-white/10'}`}>{rate}x</button>
                  ))}
                </div>
              )}
            </div>
            <button onClick={toggleFullscreen} className="text-white/80 hover:text-white"><Maximize className="w-5 h-5" /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
