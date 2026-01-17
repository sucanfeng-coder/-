/**
 * 请求路由属性测试
 * 任务 A.1: 验证所有 API 路由正确响应
 * 使用 fast-check 生成随机路由路径测试
 */

import * as fc from 'fast-check'
import request from 'supertest'
import express from 'express'

// 导入路由
import dashboardRouter from '../routes/dashboard'
import aiCoachRouter from '../routes/ai-coach'
import gamifiedLearningRouter from '../routes/gamified-learning'
import growthPortfolioRouter from '../routes/growth-portfolio'
import courseLearningRouter from '../routes/course-learning'
import teachingCockpitRouter from '../routes/teaching-cockpit'
import { errorHandler } from '../middleware/error-handler'

// 创建测试应用
const createTestApp = () => {
    const app = express()
    app.use(express.json())

    // 健康检查端点
    app.get('/health', (req, res) => {
        res.json({ status: 'ok', timestamp: new Date().toISOString() })
    })

    // 注册路由
    app.use('/api/dashboard', dashboardRouter)
    app.use('/api/ai-coach', aiCoachRouter)
    app.use('/api/gamified-learning', gamifiedLearningRouter)
    app.use('/api/growth-portfolio', growthPortfolioRouter)
    app.use('/api/course-learning', courseLearningRouter)
    app.use('/api/teaching-cockpit', teachingCockpitRouter)

    // 404 处理
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            message: 'Route not found',
            path: req.originalUrl,
        })
    })

    // 错误处理
    app.use(errorHandler)

    return app
}

const app = createTestApp()

// 已注册的有效路由端点
const validRoutes = [
    { method: 'get', path: '/health' },
    { method: 'get', path: '/api/dashboard/overview' },
    { method: 'get', path: '/api/course-learning/structure' },
]

// 带参数的路由端点
const parameterizedRoutes = [
    { method: 'get', path: '/api/growth-portfolio/:studentId', param: 'student-1' },
    { method: 'get', path: '/api/ai-coach/prescription/:studentId', param: 'student-1' },
    { method: 'get', path: '/api/gamified-learning/progress/:studentId', param: 'student-1' },
    { method: 'get', path: '/api/teaching-cockpit/class/:classId', param: 'class-1' },
    { method: 'get', path: '/api/teaching-cockpit/heatmap/:classId', param: 'class-1' },
]

describe('请求路由属性测试', () => {

    describe('已注册路由测试', () => {

        // 属性 1: 健康检查端点应返回 200
        it('Property 1: 健康检查端点应返回 200 和有效 JSON', async () => {
            const response = await request(app).get('/health')

            expect(response.status).toBe(200)
            expect(response.body).toHaveProperty('status', 'ok')
            expect(response.body).toHaveProperty('timestamp')
        })

        // 属性 2: 有效路由应返回非 404 状态码
        it('Property 2: 有效路由应返回非 404 状态码', async () => {
            for (const route of validRoutes) {
                const response = await request(app)[route.method as 'get'](route.path)

                // 可能返回 200, 401, 403 等，但不应是 404
                expect(response.status).not.toBe(404)
            }
        })

        // 属性 3: 带参数的路由应正确解析参数
        it('Property 3: 带参数的路由应正确解析参数', async () => {
            for (const route of parameterizedRoutes) {
                // 替换路径参数
                const actualPath = route.path.replace(/:\w+/, route.param)
                const response = await request(app).get(actualPath)

                // 参数路由应该被正确解析（返回非 404）
                expect(response.status).not.toBe(404)
            }
        })
    })

    describe('未注册路由测试', () => {

        // 属性 4: 随机未注册路径应返回 404
        it('Property 4: 随机未注册路径应返回 404', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.stringOf(fc.constantFrom('a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', '/', '-', '_'), { minLength: 5, maxLength: 30 }),
                    async (randomPath) => {
                        // 确保路径以 / 开头且不是已知路由
                        const path = `/api/unknown/${randomPath.replace(/^\/+/, '')}`

                        const response = await request(app).get(path)

                        // 未注册路由应返回 404
                        expect(response.status).toBe(404)
                        expect(response.body).toHaveProperty('success', false)
                        expect(response.body).toHaveProperty('message')
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 5: 404 响应应包含标准格式
        it('Property 5: 404 响应应包含标准格式', async () => {
            const invalidPaths = [
                '/api/nonexistent',
                '/api/foo/bar/baz',
                '/api/test-route',
                '/completely/invalid/path',
            ]

            for (const path of invalidPaths) {
                const response = await request(app).get(path)

                expect(response.status).toBe(404)
                expect(response.body).toHaveProperty('success', false)
                expect(response.body).toHaveProperty('message', 'Route not found')
                expect(response.body).toHaveProperty('path')
            }
        })

        // 属性 6: 空路径应返回 404
        it('Property 6: 根路径应返回 404', async () => {
            const response = await request(app).get('/')

            expect(response.status).toBe(404)
        })
    })

    describe('查询参数测试', () => {

        // 属性 7: 查询参数应正确传递
        it('Property 7: 查询参数应被正确接收', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.record({
                        page: fc.integer({ min: 1, max: 100 }),
                        limit: fc.integer({ min: 1, max: 50 }),
                        search: fc.string({ minLength: 1, maxLength: 20 }),
                    }),
                    async (query) => {
                        const response = await request(app)
                            .get('/api/dashboard/overview')
                            .query(query)

                        // 查询参数不应导致 500 错误
                        expect([200, 401, 403, 404]).toContain(response.status)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 8: 特殊字符查询参数不应导致错误
        it('Property 8: 特殊字符查询参数不应导致服务器错误', async () => {
            const specialChars = ['<script>', 'alert(1)', '%00', '..%2f', '${cmd}']

            for (const char of specialChars) {
                const response = await request(app)
                    .get('/api/dashboard/overview')
                    .query({ search: char })

                // 不应返回 500，应安全处理
                expect(response.status).not.toBe(500)
            }
        })
    })

    describe('HTTP 方法测试', () => {

        // 属性 9: 不支持的方法应返回 404 或 405
        it('Property 9: 不支持的 HTTP 方法应返回 404 或 405', async () => {
            const methods = ['delete', 'patch', 'put'] as const

            for (const method of methods) {
                const response = await request(app)[method]('/api/dashboard/overview')

                // 不支持的方法应返回 404 或 405
                expect([404, 405]).toContain(response.status)
            }
        })

        // 属性 10: POST 到 GET 端点应返回 404 或 405
        it('Property 10: POST 到 GET-only 端点应返回适当错误', async () => {
            const response = await request(app)
                .post('/health')
                .send({ test: 'data' })

            // 应返回 404 (不支持 POST) 或 405 (方法不允许)
            expect([404, 405]).toContain(response.status)
        })
    })

    describe('路径安全测试', () => {

        // 属性 11: 路径遍历尝试应被安全处理
        it('Property 11: 路径遍历尝试应被安全处理', async () => {
            const traversalPaths = [
                '/api/../../../etc/passwd',
                '/api/..%2f..%2f..%2fetc/passwd',
                '/api/%2e%2e/%2e%2e/etc/passwd',
                '/api/growth-portfolio/../../../secret',
            ]

            for (const path of traversalPaths) {
                const response = await request(app).get(path)

                // 路径遍历可能被解析为不同路由，关键是不应暴露敏感信息
                // 可能返回: 200 (被解析为根路由), 400, 401, 404 等
                expect(response.status).not.toBe(500) // 不应导致服务器错误

                // 核心安全检查：
                // 1. 响应不应包含实际文件系统的敏感内容
                // 2. path 字段回显请求路径是正常的 404 行为，不是安全问题
                const responseText = JSON.stringify(response.body).toLowerCase()

                // 不应包含敏感文件的实际内容（如 /etc/passwd 的内容格式）
                expect(responseText).not.toMatch(/root:x:0:0/) // Unix passwd 文件内容
                expect(responseText).not.toMatch(/bin\/bash/) // shell 路径
                expect(responseText).not.toMatch(/password\s*=/) // 配置文件

                // 响应应该是标准的 API 错误格式
                if (response.body && response.body.success !== undefined) {
                    expect(typeof response.body.success).toBe('boolean')
                }
            }
        })


        // 属性 12: 超长路径应被安全处理
        it('Property 12: 超长路径应被安全处理', async () => {
            const longPath = '/api/' + 'a'.repeat(1000)

            const response = await request(app).get(longPath)

            // 超长路径应返回 404 或 414 (URI Too Long)
            expect([404, 414]).toContain(response.status)
        })
    })
})

describe('路由参数验证测试', () => {

    // 属性 13: 有效 ID 格式应被接受
    it('Property 13: 有效 ID 格式应被接受', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.stringOf(fc.constantFrom('a', 'b', 'c', '1', '2', '3', '-', '_'), { minLength: 1, maxLength: 20 }),
                async (validId) => {
                    const response = await request(app)
                        .get(`/api/growth-portfolio/${validId}`)

                    // 有效 ID 应返回非 500 状态
                    expect(response.status).not.toBe(500)
                }
            ),
            { numRuns: 10 }
        )
    })

    // 属性 14: UUID 格式 ID 应被接受
    it('Property 14: UUID 格式 ID 应被接受', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.uuid(),
                async (uuid) => {
                    const response = await request(app)
                        .get(`/api/growth-portfolio/${uuid}`)

                    // UUID 应被正确解析
                    expect(response.status).not.toBe(500)
                }
            ),
            { numRuns: 5 }
        )
    })

    // 属性 15: 数字 ID 应被接受
    it('Property 15: 数字 ID 应被接受', async () => {
        await fc.assert(
            fc.asyncProperty(
                fc.integer({ min: 1, max: 999999 }),
                async (numericId) => {
                    const response = await request(app)
                        .get(`/api/growth-portfolio/${numericId}`)

                    // 数字 ID 应被正确解析
                    expect(response.status).not.toBe(500)
                }
            ),
            { numRuns: 5 }
        )
    })
})
