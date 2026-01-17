import { Router } from 'express'
import { z } from 'zod'
import { prisma } from '@/utils/database'
import { createError } from '@/utils/errors'
import { AuthenticatedRequest, requireTeacher } from '@/middleware/auth'
import multer from 'multer'
import path from 'path'
import fs from 'fs'

const router = Router()

// ============ 视频分类配置 ============
const VIDEO_CATEGORIES = ['基础技术', '进阶技术', '战术讲解', '比赛分析']
const VIDEO_TECHNIQUES = [
  '正手高远球', '反手高远球', '发球', '杀球', '吊球', 
  '网前技术', '步法', '战术', '双打', '比赛', '综合'
]
const VIDEO_DIFFICULTIES = ['初级', '中级', '高级']

// ============ 文件上传配置 ============
const uploadDir = path.join(__dirname, '../../uploads/videos')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

// 解码中文文件名
function decodeFilename(filename: string): string {
  try {
    // 尝试解码 UTF-8 编码的文件名
    return Buffer.from(filename, 'latin1').toString('utf8')
  } catch {
    return filename
  }
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    // 解码原始文件名获取正确的扩展名
    const decodedName = decodeFilename(file.originalname)
    const ext = path.extname(decodedName)
    cb(null, `video-${uniqueSuffix}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo', 'video/avi']
    // 也检查文件扩展名，因为有些浏览器可能不正确设置 mimetype
    const ext = path.extname(file.originalname).toLowerCase()
    const allowedExts = ['.mp4', '.mov', '.webm', '.avi']
    if (allowedTypes.includes(file.mimetype) || allowedExts.includes(ext)) {
      cb(null, true)
    } else {
      cb(null, false) // 跳过不支持的文件而不是报错
    }
  }
})

// ============ AI 自动分类函数 ============
function autoClassifyVideo(filename: string, title?: string, description?: string): {
  category: string
  technique: string
  difficulty: string
} {
  const text = `${filename} ${title || ''} ${description || ''}`.toLowerCase()
  
  // 技术类型识别
  let technique = '综合'
  const techniqueKeywords: Record<string, string[]> = {
    '正手高远球': ['正手高远', '高远球', '正手击球'],
    '反手高远球': ['反手高远', '反手击球'],
    '发球': ['发球', '发高远', '发网前', '反手发'],
    '杀球': ['杀球', '扣杀', '重杀', '点杀'],
    '吊球': ['吊球', '假动作', '劈吊'],
    '网前技术': ['网前', '搓球', '勾球', '推球', '扑球'],
    '步法': ['步法', '米字步', '启动步', '并步', '交叉步', '蹬跨'],
    '战术': ['战术', '单打战术', '双打战术', '策略'],
    '双打': ['双打', '配合', '轮转', '站位'],
    '比赛': ['比赛', '赛事', '全英', '世锦赛', '奥运'],
  }
  
  for (const [tech, keywords] of Object.entries(techniqueKeywords)) {
    if (keywords.some(kw => text.includes(kw))) {
      technique = tech
      break
    }
  }
  
  // 分类识别
  let category = '基础技术'
  if (['杀球', '吊球', '网前技术'].includes(technique)) {
    category = '进阶技术'
  } else if (['战术', '双打'].includes(technique)) {
    category = '战术讲解'
  } else if (technique === '比赛') {
    category = '比赛分析'
  }
  
  // 难度识别
  let difficulty = '初级'
  if (text.includes('高级') || text.includes('进阶') || text.includes('专业')) {
    difficulty = '高级'
  } else if (text.includes('中级') || text.includes('提高') || text.includes('强化')) {
    difficulty = '中级'
  } else if (text.includes('初级') || text.includes('入门') || text.includes('基础')) {
    difficulty = '初级'
  }
  
  // 从文件名解析（格式：技术_难度_标题.mp4）
  const nameParts = filename.replace(/\.[^/.]+$/, '').split('_')
  if (nameParts.length >= 2) {
    const [fileTech, fileDiff] = nameParts
    if (VIDEO_TECHNIQUES.includes(fileTech)) technique = fileTech
    if (VIDEO_DIFFICULTIES.includes(fileDiff)) difficulty = fileDiff
  }
  
  return { category, technique, difficulty }
}

// ============ 获取视频列表 ============
router.get('/', async (req: AuthenticatedRequest, res, next) => {
  try {
    const { category, technique, difficulty, search, page = '1', limit = '20' } = req.query
    
    const where: any = { status: 'active' }
    if (category) where.category = category
    if (technique) where.technique = technique
    if (difficulty) where.difficulty = difficulty
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } },
        { technique: { contains: search as string } },
      ]
    }
    
    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (parseInt(page as string) - 1) * parseInt(limit as string),
        take: parseInt(limit as string),
        include: { uploader: { select: { id: true, name: true } } },
      }),
      prisma.video.count({ where }),
    ])
    
    res.json({
      success: true,
      data: {
        videos: videos.map(v => ({
          ...v,
          duration: v.duration ? formatDuration(v.duration) : null,
          fileSize: v.fileSize ? formatFileSize(v.fileSize) : null,
        })),
        pagination: {
          page: parseInt(page as string),
          limit: parseInt(limit as string),
          total,
          totalPages: Math.ceil(total / parseInt(limit as string)),
        },
      },
    })
  } catch (error) {
    next(error)
  }
})

// ============ 获取分类选项 ============
router.get('/categories', (req, res) => {
  res.json({
    success: true,
    data: {
      categories: VIDEO_CATEGORIES,
      techniques: VIDEO_TECHNIQUES,
      difficulties: VIDEO_DIFFICULTIES,
    },
  })
})

// ============ 单个视频上传 ============
router.post('/upload', requireTeacher, upload.single('video'), async (req: AuthenticatedRequest, res, next) => {
  try {
    if (!req.file) throw createError.badRequest('请选择视频文件')
    if (!req.user) throw createError.unauthorized()
    
    const { title, description, category, technique, difficulty, tags } = req.body
    
    // 解码中文文件名
    const decodedFilename = decodeFilename(req.file.originalname)
    // 自动分类
    const autoClass = autoClassifyVideo(decodedFilename, title, description)
    
    const video = await prisma.video.create({
      data: {
        title: title || decodedFilename.replace(/\.[^/.]+$/, ''),
        description,
        filename: decodedFilename,
        fileUrl: `/uploads/videos/${req.file.filename}`,
        fileSize: req.file.size,
        category: category || autoClass.category,
        technique: technique || autoClass.technique,
        difficulty: difficulty || autoClass.difficulty,
        tags: tags ? JSON.stringify(tags.split(',').map((t: string) => t.trim())) : null,
        uploadedBy: req.user.id,
      },
    })
    
    res.json({ success: true, data: { video }, message: '视频上传成功' })
  } catch (error) {
    next(error)
  }
})

// ============ 批量上传视频 ============
// 使用 any 来接受任意字段名的文件
const batchUpload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo', 'video/avi']
    const ext = path.extname(file.originalname).toLowerCase()
    const allowedExts = ['.mp4', '.mov', '.webm', '.avi']
    if (allowedTypes.includes(file.mimetype) || allowedExts.includes(ext)) {
      cb(null, true)
    } else {
      cb(null, false)
    }
  }
}).any()

router.post('/batch-upload', requireTeacher, (req: AuthenticatedRequest, res, next) => {
  batchUpload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message || '上传失败' })
    }
    
    try {
      const files = req.files as Express.Multer.File[]
      if (!files || files.length === 0) {
        return res.status(400).json({ success: false, message: '请选择视频文件' })
      }
      if (!req.user) {
        return res.status(401).json({ success: false, message: '未授权' })
      }
    
      const results: { success: any[]; failed: any[] } = { success: [], failed: [] }
      
      for (const file of files) {
        try {
          // 解码中文文件名
          const decodedFilename = decodeFilename(file.originalname)
          // 自动分类
          const autoClass = autoClassifyVideo(decodedFilename)
          // 生成标题：去掉扩展名和下划线
          const title = decodedFilename.replace(/\.[^/.]+$/, '').replace(/_/g, ' ')
          
          const video = await prisma.video.create({
            data: {
              title,
              filename: decodedFilename,
              fileUrl: `/uploads/videos/${file.filename}`,
              fileSize: file.size,
              category: autoClass.category,
              technique: autoClass.technique,
              difficulty: autoClass.difficulty,
              uploadedBy: req.user!.id,
              status: 'active',
            },
          })
          
          results.success.push({
            id: video.id,
            filename: decodedFilename,
            title: video.title,
            category: video.category,
            technique: video.technique,
            difficulty: video.difficulty,
          })
        } catch (e: any) {
          results.failed.push({
            filename: file.originalname,
            error: e.message || '上传失败',
          })
        }
      }
      
      res.json({
        success: true,
        data: results,
        message: `成功上传 ${results.success.length} 个视频，失败 ${results.failed.length} 个`,
      })
    } catch (error) {
      next(error)
    }
  })
})


// ============ 批量更新分类 ============
router.put('/batch-update', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { videoIds, category, technique, difficulty } = z.object({
      videoIds: z.array(z.string()),
      category: z.string().optional(),
      technique: z.string().optional(),
      difficulty: z.string().optional(),
    }).parse(req.body)
    
    const updateData: any = {}
    if (category) updateData.category = category
    if (technique) updateData.technique = technique
    if (difficulty) updateData.difficulty = difficulty
    
    await prisma.video.updateMany({
      where: { id: { in: videoIds } },
      data: updateData,
    })
    
    res.json({ success: true, message: `已更新 ${videoIds.length} 个视频` })
  } catch (error) {
    next(error)
  }
})

// ============ 更新单个视频 ============
router.put('/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params
    const data = z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      category: z.string().optional(),
      technique: z.string().optional(),
      difficulty: z.string().optional(),
      tags: z.string().optional(),
      status: z.enum(['active', 'hidden']).optional(),
    }).parse(req.body)
    
    const video = await prisma.video.update({
      where: { id },
      data: {
        ...data,
        tags: data.tags ? JSON.stringify(data.tags.split(',').map(t => t.trim())) : undefined,
      },
    })
    
    res.json({ success: true, data: { video }, message: '更新成功' })
  } catch (error) {
    next(error)
  }
})

// ============ 删除视频 ============
router.delete('/:id', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { id } = req.params
    
    const video = await prisma.video.findUnique({ where: { id } })
    if (!video) throw createError.notFound('视频不存在')
    
    // 删除文件
    const filePath = path.join(__dirname, '../..', video.fileUrl)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
    
    await prisma.video.delete({ where: { id } })
    
    res.json({ success: true, message: '删除成功' })
  } catch (error) {
    next(error)
  }
})

// ============ 批量删除 ============
router.delete('/batch', requireTeacher, async (req: AuthenticatedRequest, res, next) => {
  try {
    const { videoIds } = z.object({
      videoIds: z.array(z.string()),
    }).parse(req.body)
    
    const videos = await prisma.video.findMany({ where: { id: { in: videoIds } } })
    
    // 删除文件
    for (const video of videos) {
      const filePath = path.join(__dirname, '../..', video.fileUrl)
      if (fs.existsSync(filePath)) {
        try { fs.unlinkSync(filePath) } catch {}
      }
    }
    
    await prisma.video.deleteMany({ where: { id: { in: videoIds } } })
    
    res.json({ success: true, message: `已删除 ${videoIds.length} 个视频` })
  } catch (error) {
    next(error)
  }
})

// ============ 增加观看次数 ============
router.post('/:id/view', async (req, res, next) => {
  try {
    const { id } = req.params
    await prisma.video.update({
      where: { id },
      data: { views: { increment: 1 } },
    })
    res.json({ success: true })
  } catch (error) {
    next(error)
  }
})

// ============ 工具函数 ============
function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  return (bytes / (1024 * 1024 * 1024)).toFixed(1) + ' GB'
}

export default router
