'use client'

import { useState, useRef, useEffect } from 'react'
import { ArrowLeft, Send, Newspaper, Loader2, Sparkles, Bot, User, ExternalLink, Clock, Tag, History, Plus, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { useChatHistory, ChatMessage } from '@/hooks/use-chat-history'

export default function NewsPage() {
  const router = useRouter()
  const [selectedNews, setSelectedNews] = useState<number | null>(null)
  const [chatMessage, setChatMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)
  
  // 使用聊天历史 hook
  const { 
    sessions, 
    currentSession, 
    createSession, 
    addMessage, 
    deleteSession, 
    switchSession,
    clearAll 
  } = useChatHistory()
  
  const chatHistory = currentSession?.messages || []

  const news = [
    { id: 1, title: '2024全英公开赛：安赛龙夺冠', date: '2024-03-15', category: '赛事', emoji: '🏆', color: 'from-yellow-400 to-orange-500', summary: '丹麦名将安赛龙在决赛中战胜对手，成功卫冕全英公开赛男单冠军。安赛龙展现了出色的进攻能力和稳定的心理素质。' },
    { id: 2, title: '羽毛球技术解析：高远球的奥秘', date: '2024-03-14', category: '技术', emoji: '🎯', color: 'from-blue-400 to-indigo-500', summary: '高远球是羽毛球最基础也是最重要的技术之一，掌握好高远球对于控制比赛节奏至关重要。' },
    { id: 3, title: '林丹：永不言弃的体育精神', date: '2024-03-13', category: '人物', emoji: '⭐', color: 'from-purple-400 to-pink-500', summary: '回顾林丹的职业生涯，他展现出的永不言弃精神激励着无数羽毛球爱好者。超级丹的传奇故事值得每个人学习。' },
    { id: 4, title: '初学者必看：羽毛球装备选购指南', date: '2024-03-12', category: '装备', emoji: '🏸', color: 'from-green-400 to-emerald-500', summary: '选择合适的球拍、球鞋和羽毛球对于初学者来说非常重要，本文将详细介绍如何选购适合自己的装备。' },
    { id: 5, title: '世界羽联最新排名：国羽多项领跑', date: '2024-03-11', category: '排名', emoji: '📊', color: 'from-red-400 to-rose-500', summary: '最新世界羽联排名出炉，中国队在女单、女双、混双项目保持领先优势，展现强大实力。' },
    { id: 6, title: '羽毛球运动损伤预防与康复', date: '2024-03-10', category: '健康', emoji: '💪', color: 'from-teal-400 to-cyan-500', summary: '羽毛球运动中常见的膝盖、肩部损伤如何预防？专业运动医学专家为你详细解答。' },
  ]

  const quickQuestions = [
    { text: '高远球怎么打？', icon: '🎯' },
    { text: '发球规则是什么？', icon: '📋' },
    { text: '如何选球拍？', icon: '🏸' },
    { text: '步伐训练方法', icon: '👟' },
    { text: '杀球技巧', icon: '⚡' },
  ]

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatHistory])

  const handleSendMessage = async () => {
    if (!chatMessage.trim() || isLoading) return
    
    const userMessage = chatMessage.trim()
    setChatMessage('')
    addMessage(userMessage, 'user')
    setIsLoading(true)

    try {
      const selectedNewsItem = selectedNews ? news.find(n => n.id === selectedNews) : null
      const context = selectedNewsItem ? `${selectedNewsItem.title}: ${selectedNewsItem.summary}` : undefined

      const res = await apiClient.post<{ response: string }>('/ai/chat', {
        message: userMessage,
        context,
      })

      if (res.success && res.data) {
        addMessage(res.data.response, 'assistant', 'assistant')
      } else {
        addMessage('抱歉，暂时无法回答，请稍后再试。', 'assistant')
      }
    } catch (error) {
      addMessage('网络错误，请检查连接后重试。', 'assistant')
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleNewChat = () => {
    createSession()
    setShowHistory(false)
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      '赛事': 'bg-yellow-100 text-yellow-700',
      '技术': 'bg-blue-100 text-blue-700',
      '人物': 'bg-purple-100 text-purple-700',
      '装备': 'bg-green-100 text-green-700',
      '排名': 'bg-red-100 text-red-700',
      '健康': 'bg-teal-100 text-teal-700',
    }
    return colors[category] || 'bg-gray-100 text-gray-700'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="container mx-auto px-4 py-6">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-8 animate-fadeIn">
          <div className="flex items-center space-x-4">
            <button onClick={() => router.back()} 
              className="p-2.5 bg-white/80 backdrop-blur hover:bg-white rounded-xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent flex items-center">
                <span className="mr-2">🦅</span> 羽球资讯
              </h1>
              <p className="text-gray-500 text-sm">了解羽毛球文化和最新动态</p>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded-xl shadow-lg">
            <Sparkles className="w-4 h-4" />
            <span className="text-sm font-medium">AI 驱动</span>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* 资讯列表 */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-lg font-semibold flex items-center text-gray-800">
              <Newspaper className="w-5 h-5 mr-2 text-blue-500" />
              羽球早报
              <span className="ml-2 text-xs text-gray-400">每日更新</span>
            </h2>
            
            <div className="grid sm:grid-cols-2 gap-4">
              {news.map((item, idx) => (
                <div key={item.id} onClick={() => setSelectedNews(selectedNews === item.id ? null : item.id)}
                  className={`bg-white/80 backdrop-blur rounded-2xl p-4 cursor-pointer transition-all duration-300 border-2 hover:shadow-lg animate-fadeIn ${
                    selectedNews === item.id 
                      ? 'border-blue-400 shadow-lg scale-[1.02]' 
                      : 'border-transparent hover:border-gray-200'
                  }`}
                  style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="flex space-x-4">
                    <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-xl flex-shrink-0 flex items-center justify-center shadow-lg`}>
                      <span className="text-2xl">{item.emoji}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                          {item.category}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-800 text-sm line-clamp-2 mb-1">{item.title}</h3>
                      <div className="flex items-center text-xs text-gray-400">
                        <Clock className="w-3 h-3 mr-1" />
                        {item.date}
                      </div>
                    </div>
                  </div>
                  {selectedNews === item.id && (
                    <div className="mt-3 pt-3 border-t border-gray-100 animate-fadeIn">
                      <p className="text-sm text-gray-600 leading-relaxed">{item.summary}</p>
                      <button className="mt-2 text-xs text-blue-600 hover:text-blue-700 flex items-center">
                        阅读全文 <ExternalLink className="w-3 h-3 ml-1" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* AI问答 */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur rounded-2xl shadow-sm border border-gray-100 p-5 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold flex items-center text-gray-800">
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center mr-2 shadow-lg">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  AI羽球助手
                </h2>
                <div className="flex items-center space-x-2">
                  <button onClick={() => setShowHistory(!showHistory)} 
                    className={`p-1.5 rounded-lg transition-colors ${showHistory ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                    title="历史记录">
                    <History className="w-4 h-4" />
                  </button>
                  <button onClick={handleNewChat} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg" title="新对话">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              {/* 历史会话列表 */}
              {showHistory && sessions.length > 0 && (
                <div className="mb-4 bg-gray-50 rounded-xl p-3 animate-fadeIn max-h-40 overflow-y-auto">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-500 font-medium">历史对话</p>
                    <button onClick={clearAll} className="text-xs text-red-400 hover:text-red-500">清空全部</button>
                  </div>
                  <div className="space-y-1">
                    {sessions.slice(0, 10).map(session => (
                      <div key={session.id} 
                        onClick={() => { switchSession(session.id); setShowHistory(false) }}
                        className={`flex items-center justify-between p-2 rounded-lg cursor-pointer group ${
                          currentSession?.id === session.id ? 'bg-blue-100' : 'hover:bg-gray-100'
                        }`}>
                        <span className="text-xs text-gray-700 truncate flex-1">{session.title}</span>
                        <button onClick={(e) => { e.stopPropagation(); deleteSession(session.id) }}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-opacity">
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* 快捷问题 */}
              {chatHistory.length === 0 && (
                <div className="mb-4 animate-fadeIn">
                  <p className="text-xs text-gray-500 mb-2 flex items-center">
                    <Sparkles className="w-3 h-3 mr-1" />
                    快捷提问
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickQuestions.map((q, i) => (
                      <button key={i} onClick={() => setChatMessage(q.text)}
                        className="text-xs px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600 rounded-full hover:from-blue-100 hover:to-indigo-100 transition-all border border-blue-100 flex items-center space-x-1">
                        <span>{q.icon}</span>
                        <span>{q.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 聊天区域 */}
              <div className="h-80 overflow-y-auto mb-4 space-y-3 pr-1 scroll-smooth">
                {chatHistory.length === 0 ? (
                  <div className="text-center py-12 animate-fadeIn">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Bot className="w-8 h-8 text-blue-500" />
                    </div>
                    <p className="text-gray-600 font-medium">👋 你好！我是羽智AI助手</p>
                    <p className="text-gray-400 text-sm mt-1">可以问我任何羽毛球相关问题</p>
                    {selectedNews && (
                      <p className="text-xs text-blue-500 mt-3 bg-blue-50 px-3 py-1.5 rounded-full inline-block">
                        📰 已关联：{news.find(n => n.id === selectedNews)?.title}
                      </p>
                    )}
                  </div>
                ) : (
                  chatHistory.map((msg: ChatMessage, i: number) => (
                    <div key={msg.id || i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}>
                      <div className={`max-w-[85%] ${msg.role === 'user' ? 'order-2' : 'order-1'}`}>
                        <div className={`flex items-end space-x-2 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                          <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                            msg.role === 'user' 
                              ? 'bg-gradient-to-br from-blue-500 to-indigo-600' 
                              : 'bg-gradient-to-br from-gray-100 to-gray-200'
                          }`}>
                            {msg.role === 'user' 
                              ? <User className="w-4 h-4 text-white" />
                              : <Bot className="w-4 h-4 text-gray-600" />
                            }
                          </div>
                          <div className={`p-3 rounded-2xl ${
                            msg.role === 'user' 
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-br-md' 
                              : 'bg-gray-100 text-gray-800 rounded-bl-md'
                          }`}>
                            <p className="text-sm whitespace-pre-line leading-relaxed">{msg.content}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
                {isLoading && (
                  <div className="flex justify-start animate-fadeIn">
                    <div className="flex items-end space-x-2">
                      <div className="w-7 h-7 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                        <Bot className="w-4 h-4 text-gray-600" />
                      </div>
                      <div className="p-3 rounded-2xl rounded-bl-md bg-gray-100">
                        <div className="flex items-center space-x-2">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                          </div>
                          <span className="text-sm text-gray-500">思考中</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
              
              {/* 输入框 */}
              <div className="flex space-x-2">
                <input type="text" value={chatMessage} onChange={e => setChatMessage(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
                  disabled={isLoading}
                  placeholder="输入你的问题..." 
                  className="flex-1 px-4 py-3 bg-gray-50 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all disabled:bg-gray-100 text-sm" />
                <button onClick={handleSendMessage} disabled={isLoading || !chatMessage.trim()}
                  className={`p-3 rounded-xl transition-all duration-200 ${
                    isLoading || !chatMessage.trim()
                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg hover:shadow-xl hover:scale-105'
                  }`}>
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>
              
              {selectedNews && chatHistory.length > 0 && (
                <p className="text-xs text-gray-400 mt-3 flex items-center">
                  <Tag className="w-3 h-3 mr-1" />
                  已关联：{news.find(n => n.id === selectedNews)?.title}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
