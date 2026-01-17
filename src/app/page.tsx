'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sparkles, Target, Brain, BarChart3, Users, BookOpen,
  ChevronRight, Play, CheckCircle2, ArrowRight
} from 'lucide-react'

export default function LandingPage() {
  const router = useRouter()
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('auth_token')
    if (storedUser && token) {
      setIsLoggedIn(true)
    }
  }, [])

  const handleGetStarted = () => {
    const storedUser = localStorage.getItem('user')
    const token = localStorage.getItem('auth_token')
    if (storedUser && token) {
      const userData = JSON.parse(storedUser)
      router.push(userData.role === 'TEACHER' ? '/teacher' : '/student')
    } else {
      router.push('/auth')
    }
  }

  const steps = [
    { num: '01', title: '观看教学视频', desc: '学习标准动作' },
    { num: '02', title: '完成知识测试', desc: '检验理论掌握' },
    { num: '03', title: '上传动作视频', desc: 'AI 智能分析' },
    { num: '04', title: '获取练习处方', desc: '个性化训练' },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* 导航栏 - 浮动设计 (Requirements 3.1) */}
      <nav className="fixed top-4 left-4 right-4 z-50" aria-label="主导航">
        <div className="max-w-6xl mx-auto bg-white/80 backdrop-blur-xl rounded-2xl border border-gray-100 shadow-md">
          <div className="px-6 py-4 flex items-center justify-between">
            {/* Logo 和品牌名 */}
            <div className="flex items-center gap-3">
              <div 
                className="w-10 h-10 bg-primary-500 rounded-xl flex items-center justify-center"
                aria-hidden="true"
              >
                <span className="text-xl">🏸</span>
              </div>
              <span className="text-lg font-bold text-gray-900">羽智课堂</span>
            </div>
            
            {/* CTA 按钮 */}
            <button
              onClick={handleGetStarted}
              className="btn-primary text-sm py-2.5 px-5 rounded-lg"
              aria-label={isLoggedIn ? '进入系统' : '开始使用'}
            >
              {isLoggedIn ? '进入系统' : '开始使用'}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero 区域 - Requirements 3.2, 3.3, 3.9 */}
      <section className="pt-32 pb-20 px-4" aria-labelledby="hero-title">
        <div className="max-w-4xl mx-auto text-center">
          {/* 标签 - Requirements 3.2 */}
          <div 
            className="inline-flex items-center gap-2 bg-primary-50 text-primary-600 px-4 py-2 rounded-full text-sm font-medium mb-8 animate-fade-in"
            style={{ animationDelay: '0ms' }}
            role="status"
            aria-label="平台特色"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>AI 驱动的智能教学平台</span>
          </div>

          {/* 主标题 - Requirements 3.2, 6.1, 6.9 */}
          <h1 
            id="hero-title"
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight tracking-tight animate-slide-up"
            style={{ animationDelay: '75ms' }}
          >
            让羽毛球教学
            <br />
            <span className="text-primary-500">更智能、更高效</span>
          </h1>

          {/* 副标题 - Requirements 3.2, 6.8 */}
          <p 
            className="text-lg md:text-xl text-gray-500 mb-10 max-w-2xl mx-auto leading-relaxed animate-slide-up"
            style={{ animationDelay: '150ms' }}
          >
            基于 BOPPPS 教学模型，融合 AI 动作分析与个性化推荐，
            为体育教学提供全新的数字化解决方案
          </p>

          {/* 双 CTA 按钮布局 - Requirements 3.2, 8.5 */}
          <div 
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up"
            style={{ animationDelay: '225ms' }}
            role="group"
            aria-label="主要操作"
          >
            <button
              onClick={handleGetStarted}
              className="btn-primary text-base py-4 px-8 rounded-xl group min-h-[48px] min-w-[160px]"
              aria-label={isLoggedIn ? '进入系统' : '免费开始使用'}
            >
              <span>{isLoggedIn ? '进入系统' : '免费开始使用'}</span>
              <ArrowRight 
                className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-150" 
                aria-hidden="true"
              />
            </button>
            <button 
              className="btn-secondary text-base py-4 px-8 rounded-xl min-h-[48px] min-w-[160px]"
              aria-label="观看产品演示视频"
            >
              <Play className="w-5 h-5 text-primary-500" aria-hidden="true" />
              <span>观看演示</span>
            </button>
          </div>

          {/* 统计数据展示 - Requirements 3.3 */}
          <div 
            className="grid grid-cols-3 gap-8 max-w-md mx-auto animate-slide-up"
            style={{ animationDelay: '300ms' }}
            role="region"
            aria-label="平台统计数据"
          >
            <div className="text-center">
              <p 
                className="text-3xl md:text-4xl font-bold text-gray-900 mb-1"
                aria-label="活跃学生数量"
              >
                500+
              </p>
              <p className="text-gray-500 text-sm">活跃学生</p>
            </div>
            <div className="text-center border-l border-r border-gray-100">
              <p 
                className="text-3xl md:text-4xl font-bold text-gray-900 mb-1"
                aria-label="教学课时数量"
              >
                18
              </p>
              <p className="text-gray-500 text-sm">教学课时</p>
            </div>
            <div className="text-center">
              <p 
                className="text-3xl md:text-4xl font-bold text-gray-900 mb-1"
                aria-label="用户满意度"
              >
                95%
              </p>
              <p className="text-gray-500 text-sm">满意度</p>
            </div>
          </div>
        </div>
      </section>

      {/* 功能特点 - Bento Grid (Requirements 3.4) */}
      <section 
        className="py-20 px-4 bg-gray-50" 
        aria-labelledby="features-title"
        style={{ marginTop: '80px' }} // Requirements 3.10 - minimum 80px between sections
      >
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 
              id="features-title"
              className="text-3xl font-bold text-gray-900 mb-4"
            >
              核心功能
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              融合教育学理论与人工智能技术,打造全方位的智能教学体验
            </p>
          </div>

          {/* Bento Grid Layout - 4 feature cards with varying sizes */}
          <div 
            className="grid grid-cols-1 md:grid-cols-4 gap-5 auto-rows-fr"
            role="list"
            aria-label="核心功能列表"
          >
            {/* Feature 1: BOPPPS 教学 - Large card (spans 2 columns) */}
            <div
              className="card-interactive p-8 md:col-span-2 animate-slide-up"
              style={{ animationDelay: '0ms' }}
              role="listitem"
            >
              <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mb-6">
                <Target className="w-7 h-7 text-primary-500" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                BOPPPS 教学
              </h3>
              <p className="text-gray-500 text-base leading-relaxed">
                科学的六步教学流程，包含导入、目标、前测、参与式学习、后测和总结，确保教学效果最大化
              </p>
            </div>

            {/* Feature 2: AI 分析 - Regular card */}
            <div
              className="card-interactive p-8 md:col-span-2 animate-slide-up"
              style={{ animationDelay: '75ms' }}
              role="listitem"
            >
              <div className="w-14 h-14 bg-success-50 rounded-xl flex items-center justify-center mb-6">
                <Brain className="w-7 h-7 text-success-500" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                AI 智能分析
              </h3>
              <p className="text-gray-500 text-base leading-relaxed">
                基于计算机视觉的动作识别与分析，实时反馈技术动作的准确性，提供个性化改进建议
              </p>
            </div>

            {/* Feature 3: 全过程评价 - Regular card */}
            <div
              className="card-interactive p-8 md:col-span-2 animate-slide-up"
              style={{ animationDelay: '150ms' }}
              role="listitem"
            >
              <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center mb-6">
                <BarChart3 className="w-7 h-7 text-primary-500" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                全过程评价
              </h3>
              <p className="text-gray-500 text-base leading-relaxed">
                OBE 导向的学习追踪系统，记录每个学习环节的表现，生成完整的学习成长档案
              </p>
            </div>

            {/* Feature 4: 班级管理 - Large card (spans 2 columns) */}
            <div
              className="card-interactive p-8 md:col-span-2 animate-slide-up"
              style={{ animationDelay: '225ms' }}
              role="listitem"
            >
              <div className="w-14 h-14 bg-warning-50 rounded-xl flex items-center justify-center mb-6">
                <Users className="w-7 h-7 text-warning-600" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                智能班级管理
              </h3>
              <p className="text-gray-500 text-base leading-relaxed">
                精准掌握学情数据，可视化呈现班级整体表现，AI 辅助教师制定针对性教学策略
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 学习流程 - Timeline Layout (Requirements 3.5) */}
      <section 
        className="py-20 px-4" 
        aria-labelledby="learning-process-title"
        style={{ marginTop: '80px' }} // Requirements 3.10 - minimum 80px between sections
      >
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 
              id="learning-process-title"
              className="text-3xl font-bold text-gray-900 mb-4"
            >
              学习流程
            </h2>
            <p className="text-gray-500">简单四步，开启智能学习之旅</p>
          </div>

          {/* Timeline Layout - 4 steps with connecting lines */}
          <div 
            className="relative"
            role="list"
            aria-label="学习流程步骤"
          >
            {/* Desktop: Horizontal Timeline */}
            <div className="hidden md:block">
              {/* Connecting Line */}
              <div 
                className="absolute top-12 left-0 right-0 h-0.5 bg-gradient-to-r from-primary-200 via-primary-300 to-primary-200"
                aria-hidden="true"
                style={{ 
                  left: 'calc(12.5% + 32px)', 
                  right: 'calc(12.5% + 32px)' 
                }}
              />
              
              {/* Steps Grid */}
              <div className="grid grid-cols-4 gap-6">
                {steps.map((step, i) => (
                  <div
                    key={i}
                    className="relative animate-slide-up"
                    style={{ animationDelay: `${i * 75}ms` }}
                    role="listitem"
                  >
                    {/* Step Number Circle */}
                    <div className="flex justify-center mb-8">
                      <div 
                        className="w-24 h-24 bg-primary-500 rounded-full flex items-center justify-center shadow-lg relative z-10"
                        aria-label={`步骤 ${step.num}`}
                      >
                        <span className="text-3xl font-bold text-white">
                          {step.num}
                        </span>
                      </div>
                    </div>

                    {/* Step Content Card */}
                    <div className="card p-6 text-center">
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">
                        {step.title}
                      </h3>
                      <p className="text-gray-500 text-sm leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile: Vertical Timeline */}
            <div className="md:hidden space-y-8">
              {steps.map((step, i) => (
                <div
                  key={i}
                  className="relative flex gap-6 animate-slide-up"
                  style={{ animationDelay: `${i * 75}ms` }}
                  role="listitem"
                >
                  {/* Left: Step Number and Connecting Line */}
                  <div className="flex flex-col items-center">
                    {/* Step Number Circle */}
                    <div 
                      className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center shadow-lg flex-shrink-0"
                      aria-label={`步骤 ${step.num}`}
                    >
                      <span className="text-xl font-bold text-white">
                        {step.num}
                      </span>
                    </div>
                    
                    {/* Connecting Line (except for last step) */}
                    {i < steps.length - 1 && (
                      <div 
                        className="w-0.5 h-full bg-gradient-to-b from-primary-300 to-primary-200 mt-2"
                        aria-hidden="true"
                        style={{ minHeight: '60px' }}
                      />
                    )}
                  </div>

                  {/* Right: Step Content Card */}
                  <div className="card p-5 flex-1">
                    <h3 className="text-base font-semibold text-gray-900 mb-2">
                      {step.title}
                    </h3>
                    <p className="text-gray-500 text-sm leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 角色选择区域 - Requirements 3.6 */}
      <section 
        className="py-20 px-4 bg-gray-900" 
        aria-labelledby="role-selection-title"
        style={{ marginTop: '80px' }} // Requirements 3.10 - minimum 80px between sections
      >
        <div className="max-w-5xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 
              id="role-selection-title"
              className="text-3xl md:text-4xl font-bold text-white mb-4"
            >
              选择你的角色
            </h2>
            <p className="text-gray-400 text-lg">
              为学生和教师提供专属的功能体验
            </p>
          </div>

          {/* Role Cards Grid */}
          <div 
            className="grid md:grid-cols-2 gap-6 md:gap-8"
            role="list"
            aria-label="角色选择列表"
          >
            {/* 学生入口卡片 */}
            <div
              className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-200 cursor-pointer group animate-slide-up"
              style={{ animationDelay: '0ms' }}
              role="listitem"
              tabIndex={0}
              onClick={() => router.push('/auth')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  router.push('/auth')
                }
              }}
              aria-label="学生入口：开始学习"
            >
              {/* Icon */}
              <div 
                className="w-14 h-14 bg-primary-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary-500/30 transition-colors duration-200"
                aria-hidden="true"
              >
                <BookOpen className="w-7 h-7 text-primary-400" />
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-white mb-6">
                我是学生
              </h3>

              {/* Feature List */}
              <ul 
                className="space-y-3 mb-8"
                role="list"
                aria-label="学生功能列表"
              >
                <li className="flex items-start gap-3 text-gray-300">
                  <CheckCircle2 
                    className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" 
                    aria-hidden="true"
                  />
                  <span className="text-base leading-relaxed">
                    BOPPPS 完整学习流程
                  </span>
                </li>
                <li className="flex items-start gap-3 text-gray-300">
                  <CheckCircle2 
                    className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" 
                    aria-hidden="true"
                  />
                  <span className="text-base leading-relaxed">
                    AI 动作分析与反馈
                  </span>
                </li>
                <li className="flex items-start gap-3 text-gray-300">
                  <CheckCircle2 
                    className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" 
                    aria-hidden="true"
                  />
                  <span className="text-base leading-relaxed">
                    个性化练习推荐
                  </span>
                </li>
                <li className="flex items-start gap-3 text-gray-300">
                  <CheckCircle2 
                    className="w-5 h-5 text-primary-400 flex-shrink-0 mt-0.5" 
                    aria-hidden="true"
                  />
                  <span className="text-base leading-relaxed">
                    学习成长档案
                  </span>
                </li>
              </ul>

              {/* CTA Button */}
              <div className="flex items-center gap-2 text-white font-semibold text-base group-hover:gap-3 transition-all duration-200">
                <span>开始学习</span>
                <ArrowRight 
                  className="w-5 h-5" 
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* 教师入口卡片 */}
            <div
              className="bg-white/5 backdrop-blur-xl rounded-2xl p-8 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all duration-200 cursor-pointer group animate-slide-up"
              style={{ animationDelay: '75ms' }}
              role="listitem"
              tabIndex={0}
              onClick={() => router.push('/auth')}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  router.push('/auth')
                }
              }}
              aria-label="教师入口：进入工作台"
            >
              {/* Icon */}
              <div 
                className="w-14 h-14 bg-success-500/20 rounded-xl flex items-center justify-center mb-6 group-hover:bg-success-500/30 transition-colors duration-200"
                aria-hidden="true"
              >
                <Users className="w-7 h-7 text-success-400" />
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-white mb-6">
                我是教师
              </h3>

              {/* Feature List */}
              <ul 
                className="space-y-3 mb-8"
                role="list"
                aria-label="教师功能列表"
              >
                <li className="flex items-start gap-3 text-gray-300">
                  <CheckCircle2 
                    className="w-5 h-5 text-success-400 flex-shrink-0 mt-0.5" 
                    aria-hidden="true"
                  />
                  <span className="text-base leading-relaxed">
                    班级学情分析
                  </span>
                </li>
                <li className="flex items-start gap-3 text-gray-300">
                  <CheckCircle2 
                    className="w-5 h-5 text-success-400 flex-shrink-0 mt-0.5" 
                    aria-hidden="true"
                  />
                  <span className="text-base leading-relaxed">
                    AI 教学建议
                  </span>
                </li>
                <li className="flex items-start gap-3 text-gray-300">
                  <CheckCircle2 
                    className="w-5 h-5 text-success-400 flex-shrink-0 mt-0.5" 
                    aria-hidden="true"
                  />
                  <span className="text-base leading-relaxed">
                    课程内容管理
                  </span>
                </li>
                <li className="flex items-start gap-3 text-gray-300">
                  <CheckCircle2 
                    className="w-5 h-5 text-success-400 flex-shrink-0 mt-0.5" 
                    aria-hidden="true"
                  />
                  <span className="text-base leading-relaxed">
                    题库与练习库
                  </span>
                </li>
              </ul>

              {/* CTA Button */}
              <div className="flex items-center gap-2 text-white font-semibold text-base group-hover:gap-3 transition-all duration-200">
                <span>进入工作台</span>
                <ArrowRight 
                  className="w-5 h-5" 
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 页脚 - Requirements 3.7 */}
      <footer 
        className="py-16 px-4 bg-white border-t border-gray-100"
        style={{ marginTop: '80px' }} // Requirements 3.10 - minimum 80px between sections
        role="contentinfo"
        aria-label="页脚信息"
      >
        <div className="max-w-6xl mx-auto">
          {/* Brand Info */}
          <div className="text-center mb-8">
            {/* Logo and Brand Name */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <div 
                className="w-12 h-12 bg-primary-500 rounded-xl flex items-center justify-center shadow-sm"
                aria-hidden="true"
              >
                <span className="text-2xl">🏸</span>
              </div>
              <span className="text-xl font-bold text-gray-900">羽智课堂</span>
            </div>
            
            {/* Brand Description */}
            <p className="text-gray-500 text-base leading-relaxed max-w-md mx-auto">
              基于 BOPPPS 模型的 AI 羽毛球智能教学系统
            </p>
          </div>

          {/* Divider */}
          <div 
            className="border-t border-gray-100 my-8"
            aria-hidden="true"
          />

          {/* Copyright Info */}
          <div className="text-center">
            <p className="text-gray-400 text-sm">
              © 2024 羽智课堂. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
