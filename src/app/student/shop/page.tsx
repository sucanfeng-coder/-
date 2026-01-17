'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { ArrowLeft, Coins, Gift, Coffee, Star, ShoppingBag, Sparkles, Clock, Check, X, ChevronRight, Flame, Zap } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'

interface ShopItem {
  id: string
  name: string
  description: string
  imageUrl: string
  category: string
  price: number
  stock: number
  isHot: boolean
  isNew: boolean
}

interface ExchangeRecord {
  id: string
  quantity: number
  pointsCost: number
  status: string
  code: string
  createdAt: string
  item: ShopItem
}

const categoryConfig: Record<string, { label: string; icon: any; color: string; bg: string }> = {
  all: { label: '全部', icon: ShoppingBag, color: 'text-gray-600', bg: 'bg-gray-100' },
  SNACK: { label: '零食饮品', icon: Coffee, color: 'text-orange-600', bg: 'bg-orange-100' },
  GIFT: { label: '精美礼品', icon: Gift, color: 'text-pink-600', bg: 'bg-pink-100' },
  PRIVILEGE: { label: '学习特权', icon: Star, color: 'text-purple-600', bg: 'bg-purple-100' },
}

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: '待领取', color: 'text-amber-600 bg-amber-50' },
  confirmed: { label: '已确认', color: 'text-blue-600 bg-blue-50' },
  completed: { label: '已完成', color: 'text-green-600 bg-green-50' },
  cancelled: { label: '已取消', color: 'text-gray-600 bg-gray-50' },
}

export default function ShopPage() {
  const router = useRouter()
  const [items, setItems] = useState<ShopItem[]>([])
  const [exchanges, setExchanges] = useState<ExchangeRecord[]>([])
  const [points, setPoints] = useState(0)
  const [totalPoints, setTotalPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('all')
  const [showExchangeModal, setShowExchangeModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null)
  const [exchanging, setExchanging] = useState(false)
  const [showRecords, setShowRecords] = useState(false)
  const [exchangeSuccess, setExchangeSuccess] = useState<{ code: string; item: string } | null>(null)

  useEffect(() => {
    fetchData()
  }, [category])

  const fetchData = async () => {
    try {
      const [itemsRes, pointsRes, exchangesRes] = await Promise.all([
        apiClient.get<{ items: ShopItem[] }>(`/shop/items?category=${category}`),
        apiClient.get<{ points: number; totalPoints: number }>('/shop/my-points'),
        apiClient.get<{ exchanges: ExchangeRecord[] }>('/shop/my-exchanges'),
      ])

      if (itemsRes.success) setItems(itemsRes.data?.items || [])
      if (pointsRes.success) {
        setPoints(pointsRes.data?.points || 0)
        setTotalPoints(pointsRes.data?.totalPoints || 0)
      }
      if (exchangesRes.success) setExchanges(exchangesRes.data?.exchanges || [])
    } catch (error) {
      console.error('Failed to fetch shop data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExchange = async () => {
    if (!selectedItem || exchanging) return

    setExchanging(true)
    try {
      const res = await apiClient.post<{ exchange: { code: string } }>('/shop/exchange', {
        itemId: selectedItem.id,
        quantity: 1,
      })

      if (res.success) {
        setExchangeSuccess({ code: res.data?.exchange.code || '', item: selectedItem.name })
        setPoints(prev => prev - selectedItem.price)
        setShowExchangeModal(false)
        fetchData()
      } else {
        alert(res.message || '兑换失败')
      }
    } catch (error: any) {
      alert(error.message || '兑换失败')
    } finally {
      setExchanging(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-8 overflow-y-auto">
      {/* 顶部区域 */}
      <div className="bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-700 rounded-b-[2rem]">
        <div className="px-5 pt-12 pb-6">
          <div className="flex items-center justify-between mb-6">
            <button onClick={() => router.back()} className="p-2 bg-white/20 backdrop-blur rounded-xl">
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <h1 className="text-lg font-bold text-white">积分商城</h1>
            <button onClick={() => setShowRecords(true)} className="p-2 bg-white/20 backdrop-blur rounded-xl">
              <Clock className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* 积分卡片 */}
          <div className="bg-white/10 backdrop-blur rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-sm mb-1">我的积分</p>
                <div className="flex items-baseline">
                  <span className="text-4xl font-bold text-white">{points}</span>
                  <Coins className="w-6 h-6 text-yellow-300 ml-2" />
                </div>
                <p className="text-purple-300 text-xs mt-2">累计获得 {totalPoints} 积分</p>
              </div>
              <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 -mt-4">
        {/* 分类标签 */}
        <div className="bg-white rounded-2xl p-3 shadow-sm mb-4 flex space-x-2 overflow-x-auto">
          {Object.entries(categoryConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setCategory(key)}
              className={`flex items-center px-4 py-2 rounded-xl whitespace-nowrap transition-all ${category === key
                ? 'bg-purple-600 text-white shadow-lg'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              <config.icon className="w-4 h-4 mr-1.5" />
              <span className="text-sm font-medium">{config.label}</span>
            </button>
          ))}
        </div>

        {/* 商品列表 */}
        <div className="grid grid-cols-2 gap-3">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                setSelectedItem(item)
                setShowExchangeModal(true)
              }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm cursor-pointer hover:shadow-md active:scale-[0.98] transition-all"
            >
              {/* 商品图片 */}
              <div className="relative h-32 flex items-center justify-center overflow-hidden">
                {item.imageUrl?.startsWith('http') ? (
                  <Image src={item.imageUrl} alt={item.name} fill sizes="(max-width: 768px) 50vw, 200px" className="object-cover" />
                ) : (
                  <div className={`w-full h-full flex flex-col items-center justify-center ${item.category === 'SNACK' ? 'bg-gradient-to-br from-orange-400 to-red-500' :
                    item.category === 'GIFT' ? 'bg-gradient-to-br from-pink-400 to-purple-500' :
                      'bg-gradient-to-br from-indigo-400 to-blue-500'
                    }`}>
                    <span className="text-white text-2xl font-black tracking-tight text-center px-2 leading-tight drop-shadow-lg">
                      {item.name.length > 6 ? item.name.slice(0, 6) : item.name}
                    </span>
                    {item.name.length > 6 && (
                      <span className="text-white/80 text-xs mt-1">{item.name.slice(6)}</span>
                    )}
                  </div>
                )}

                {/* 标签 */}
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                  {item.isHot && (
                    <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full flex items-center">
                      <Flame className="w-3 h-3 mr-0.5" />热门
                    </span>
                  )}
                  {item.isNew && (
                    <span className="px-2 py-0.5 bg-green-500 text-white text-xs rounded-full flex items-center">
                      <Zap className="w-3 h-3 mr-0.5" />新品
                    </span>
                  )}
                </div>

                {/* 库存 */}
                {item.stock !== -1 && item.stock <= 10 && (
                  <span className="absolute top-2 right-2 px-2 py-0.5 bg-amber-500 text-white text-xs rounded-full">
                    仅剩{item.stock}
                  </span>
                )}
              </div>

              {/* 商品信息 */}
              <div className="p-3">
                <h3 className="font-semibold text-gray-800 text-sm line-clamp-1">{item.name}</h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-1">{item.description}</p>
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center text-purple-600">
                    <Coins className="w-4 h-4 mr-1" />
                    <span className="font-bold">{item.price}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${categoryConfig[item.category]?.bg} ${categoryConfig[item.category]?.color}`}>
                    {categoryConfig[item.category]?.label}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {items.length === 0 && (
          <div className="text-center py-12">
            <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">暂无商品</p>
          </div>
        )}
      </div>

      {/* 兑换确认弹窗 */}
      {showExchangeModal && selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={() => setShowExchangeModal(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-lg p-6 animate-slideUp" onClick={e => e.stopPropagation()}>
            <div className="flex items-start space-x-4 mb-6">
              <div className="w-20 h-20 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                {selectedItem.imageUrl?.startsWith('http') ? (
                  <Image src={selectedItem.imageUrl} alt={selectedItem.name} fill sizes="80px" className="object-cover" />
                ) : (
                  <div className={`w-full h-full flex items-center justify-center ${selectedItem.category === 'SNACK' ? 'bg-gradient-to-br from-orange-400 to-red-500' :
                    selectedItem.category === 'GIFT' ? 'bg-gradient-to-br from-pink-400 to-purple-500' :
                      'bg-gradient-to-br from-indigo-400 to-blue-500'
                    }`}>
                    <span className="text-white text-sm font-bold text-center px-1 leading-tight">
                      {selectedItem.name.slice(0, 4)}
                    </span>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-gray-800 text-lg">{selectedItem.name}</h3>
                <p className="text-gray-500 text-sm mt-1">{selectedItem.description}</p>
                <div className="flex items-center mt-2 text-purple-600">
                  <Coins className="w-5 h-5 mr-1" />
                  <span className="font-bold text-xl">{selectedItem.price}</span>
                  <span className="text-gray-400 text-sm ml-1">积分</span>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">当前积分</span>
                <span className="font-medium">{points}</span>
              </div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-500">消耗积分</span>
                <span className="font-medium text-red-500">-{selectedItem.price}</span>
              </div>
              <div className="border-t border-gray-200 pt-2 mt-2 flex justify-between">
                <span className="text-gray-500">剩余积分</span>
                <span className={`font-bold ${points >= selectedItem.price ? 'text-green-600' : 'text-red-500'}`}>
                  {points - selectedItem.price}
                </span>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowExchangeModal(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-600 rounded-xl font-medium"
              >
                取消
              </button>
              <button
                onClick={handleExchange}
                disabled={points < selectedItem.price || exchanging || (selectedItem.stock !== -1 && selectedItem.stock <= 0)}
                className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center ${points >= selectedItem.price && !exchanging && (selectedItem.stock === -1 || selectedItem.stock > 0)
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
              >
                {exchanging ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : points < selectedItem.price ? (
                  '积分不足'
                ) : selectedItem.stock !== -1 && selectedItem.stock <= 0 ? (
                  '已售罄'
                ) : (
                  '确认兑换'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 兑换成功弹窗 */}
      {exchangeSuccess && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-6">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 text-center animate-scaleIn">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-10 h-10 text-green-600" />
            </div>
            <h3 className="font-bold text-xl text-gray-800 mb-2">兑换成功！</h3>
            <p className="text-gray-500 mb-4">{exchangeSuccess.item}</p>

            <div className="bg-purple-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-purple-600 mb-2">兑换码</p>
              <p className="text-2xl font-bold text-purple-700 font-mono">{exchangeSuccess.code}</p>
              <p className="text-xs text-purple-500 mt-2">请凭此码到指定地点领取</p>
            </div>

            <button
              onClick={() => setExchangeSuccess(null)}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-medium"
            >
              我知道了
            </button>
          </div>
        </div>
      )}

      {/* 兑换记录弹窗 */}
      {showRecords && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50" onClick={() => setShowRecords(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-lg max-h-[80vh] overflow-hidden animate-slideUp" onClick={e => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h3 className="font-bold text-lg">兑换记录</h3>
              <button onClick={() => setShowRecords(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="overflow-y-auto p-6 space-y-3">
              {exchanges.length === 0 ? (
                <div className="text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500">暂无兑换记录</p>
                </div>
              ) : (
                exchanges.map((record) => (
                  <div key={record.id} className="bg-gray-50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-800">{record.item.name}</h4>
                      <span className={`text-xs px-2 py-1 rounded-full ${statusConfig[record.status]?.color}`}>
                        {statusConfig[record.status]?.label}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">兑换码: <span className="font-mono text-purple-600">{record.code}</span></span>
                      <span className="text-purple-600 font-medium">-{record.pointsCost}积分</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(record.createdAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slideUp {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes scaleIn {
          from { transform: scale(0.9); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-slideUp { animation: slideUp 0.3s ease-out; }
        .animate-scaleIn { animation: scaleIn 0.2s ease-out; }
      `}</style>
    </div>
  )
}
