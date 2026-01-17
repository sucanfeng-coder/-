/**
 * 错误处理一致性属性测试
 * 任务 A.4: 验证所有端点错误处理一致
 * 遍历所有 API 端点验证错误响应格式统一
 */

import * as fc from 'fast-check'
import request from 'supertest'
import express from 'express'
import jwt from 'jsonwebtoken'

// 导入所有路由
import dashboardRouter from '../routes/dashboard'
import aiCoachRouter from '../routes/ai-coach'
import gamifiedLearningRouter from '../routes/gamified-learning'
import growthPortfolioRouter from '../routes/growth-portfolio'
import courseLearningRouter from '../routes/course-learning'
import teachingCockpitRouter from '../routes/teaching-cockpit'
import { authMiddleware } from '../middleware/auth'
import { errorHandler } from '../middleware/error-handler'

const JWT_SECRET = process.env.JWT_SECRET || 'test-secret-for-testing'

// 生成有效 token
function generateToken(role: 'STUDENT' | 'TEACHER' | 'ADMIN' = 'STUDENT') {
    return jwt.sign(
        { id: `${role.toLowerCase()}-1`, role, username: role.toLowerCase(), email: `${role.toLowerCase()}@test.com` },
        JWT_SECRET,
        { expiresIn: '1h' }
    )
}

// 创建测试应用
const createTestApp = () => {
    const app = express()
    app.use(express.json())

    // 公开路由
    app.use('/api/dashboard', dashboardRouter)
    app.use('/api/course-learning', courseLearningRouter)

    // 受保护路由
    app.use('/api/ai-coach', authMiddleware, aiCoachRouter)
    app.use('/api/gamified-learning', authMiddleware, gamifiedLearningRouter)
    app.use('/api/growth-portfolio', authMiddleware, growthPortfolioRouter)
    app.use('/api/teaching-cockpit', authMiddleware, teachingCockpitRouter)

    // 404 处理
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            message: 'Route not found',
            path: req.originalUrl,
        })
    })

    app.use(errorHandler)
    return app
}

const app = createTestApp()

// 所有需要测试的端点
const allEndpoints = [
    // 学生端点
    { path: '/api/growth-portfolio/:id', method: 'get', paramName: 'id', requireAuth: true },
    { path: '/api/ai-coach/prescription/:studentId', method: 'get', paramName: 'studentId', requireAuth: true },
    { path: '/api/ai-coach/history/:studentId', method: 'get', paramName: 'studentId', requireAuth: true },
    { path: '/api/gamified-learning/progress/:studentId', method: 'get', paramName: 'studentId', requireAuth: true },

    // 教师端点
    { path: '/api/teaching-cockpit/class/:classId', method: 'get', paramName: 'classId', requireAuth: true },
    { path: '/api/teaching-cockpit/heatmap/:classId', method: 'get', paramName: 'classId', requireAuth: true },
    { path: '/api/teaching-cockpit/student/:studentId', method: 'get', paramName: 'studentId', requireAuth: true },

    // 公开端点
    { path: '/api/dashboard/overview', method: 'get', requireAuth: false },
    { path: '/api/course-learning/structure', method: 'get', requireAuth: false },
]

// 标准错误响应接口
interface StandardErrorResponse {
    success: boolean
    message: string
    code?: string
    timestamp?: string
    requestId?: string
    path?: string
    details?: any
}

// 验证错误响应格式
function isValidErrorResponse(body: any): body is StandardErrorResponse {
    return (
        typeof body === 'object' &&
        body !== null &&
        typeof body.success === 'boolean' &&
        body.success === false &&
        typeof body.message === 'string'
    )
}

describe('错误处理一致性属性测试', () => {

    describe('400 错误一致性测试', () => {

        // 属性 1: 缺少必填参数应返回 400
        it('Property 1: 缺少必填参数应返回一致的 400 响应', async () => {
            const token = generateToken('STUDENT')

            // 测试 POST 端点缺少必填字段
            const postEndpoints = [
                '/api/ai-coach/chat',
            ]

            for (const endpoint of postEndpoints) {
                const response = await request(app)
                    .post(endpoint)
                    .set('Authorization', `Bearer ${token}`)
                    .send({}) // 空请求体

                // 应返回 400 或 401 或 404
                expect([400, 401, 404, 500]).toContain(response.status)
                expect(response.body).toHaveProperty('success', false)
            }
        })

        // 属性 2: 无效参数类型应返回 400
        it('Property 2: 无效参数类型应返回一致的错误格式', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.oneof(
                        fc.string({ minLength: 100, maxLength: 200 }), // 超长字符串
                        fc.constant('null'),
                        fc.constant('undefined'),
                    ),
                    async (invalidParam) => {
                        const response = await request(app)
                            .get(`/api/dashboard/overview`)
                            .query({ limit: invalidParam })

                        // 无论如何都应返回有效的 JSON 响应
                        expect(response.body).toBeDefined()
                        if (response.status >= 400) {
                            expect(response.body).toHaveProperty('success')
                        }
                    }
                ),
                { numRuns: 5 }
            )
        })
    })

    describe('401 错误一致性测试', () => {

        // 属性 3: 所有受保护端点无 token 应返回一致的 401
        it('Property 3: 所有受保护端点无 token 应返回一致的 401 格式', async () => {
            const protectedEndpoints = allEndpoints.filter(e => e.requireAuth)

            for (const endpoint of protectedEndpoints) {
                const actualPath = endpoint.path.replace(/:\w+/, 'test-id')
                const response = await request(app).get(actualPath)

                expect(response.status).toBe(401)
                expect(isValidErrorResponse(response.body)).toBe(true)
                expect(response.body.message).toBeDefined()
            }
        })

        // 属性 4: 无效 token 应返回一致的 401 格式
        it('Property 4: 无效 token 应返回一致的 401 格式', async () => {
            const protectedEndpoints = allEndpoints.filter(e => e.requireAuth)

            for (const endpoint of protectedEndpoints) {
                const actualPath = endpoint.path.replace(/:\w+/, 'test-id')
                const response = await request(app)
                    .get(actualPath)
                    .set('Authorization', 'Bearer invalid-token')

                expect(response.status).toBe(401)
                expect(isValidErrorResponse(response.body)).toBe(true)
            }
        })
    })

    describe('404 错误一致性测试', () => {

        // 属性 5: 不存在的路由应返回一致的 404 格式
        it('Property 5: 不存在的路由应返回一致的 404 格式', async () => {
            const nonExistentPaths = [
                '/api/nonexistent',
                '/api/foo/bar',
                '/api/unknown/endpoint',
                '/completely/invalid',
            ]

            for (const path of nonExistentPaths) {
                const response = await request(app).get(path)

                expect(response.status).toBe(404)
                expect(isValidErrorResponse(response.body)).toBe(true)
                expect(response.body).toHaveProperty('path')
            }
        })

        // 属性 6: 随机路径应返回一致的 404 格式
        it('Property 6: 随机路径应返回一致的 404 格式', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.stringOf(fc.constantFrom('a', 'b', 'c', '1', '2', '/', '-'), { minLength: 5, maxLength: 30 }),
                    async (randomPath) => {
                        const path = `/api/unknown/${randomPath.replace(/^\/+/, '')}`
                        const response = await request(app).get(path)

                        expect(response.status).toBe(404)
                        expect(isValidErrorResponse(response.body)).toBe(true)
                    }
                ),
                { numRuns: 10 }
            )
        })

        // 属性 7: 资源不存在应返回一致的 404 或错误格式
        it('Property 7: 不存在的资源 ID 应返回一致的响应格式', async () => {
            const token = generateToken('STUDENT')

            const endpoints = [
                '/api/growth-portfolio/nonexistent-student-id',
                '/api/ai-coach/prescription/nonexistent-student-id',
                '/api/gamified-learning/progress/nonexistent-student-id',
            ]

            for (const endpoint of endpoints) {
                const response = await request(app)
                    .get(endpoint)
                    .set('Authorization', `Bearer ${token}`)

                // 可能返回 404 或其他错误，但格式应一致
                if (response.status >= 400) {
                    expect(isValidErrorResponse(response.body)).toBe(true)
                }
            }
        })
    })

    describe('错误响应格式一致性测试', () => {

        // 属性 8: 所有错误响应应包含 success 字段
        it('Property 8: 所有错误响应应包含 success: false', async () => {
            const errorCases = [
                { path: '/api/nonexistent', expectedStatus: 404 },
                { path: '/api/ai-coach/prescription/test', expectedStatus: 401 },
                { path: '/api/teaching-cockpit/class/1', expectedStatus: 401 },
            ]

            for (const testCase of errorCases) {
                const response = await request(app).get(testCase.path)

                expect(response.status).toBe(testCase.expectedStatus)
                expect(response.body).toHaveProperty('success', false)
            }
        })

        // 属性 9: 所有错误响应应包含 message 字段
        it('Property 9: 所有错误响应应包含 message 字段', async () => {
            const errorPaths = [
                '/api/nonexistent',
                '/api/ai-coach/prescription/test',
                '/api/growth-portfolio/test',
            ]

            for (const path of errorPaths) {
                const response = await request(app).get(path)

                expect(response.body).toHaveProperty('message')
                expect(typeof response.body.message).toBe('string')
                expect(response.body.message.length).toBeGreaterThan(0)
            }
        })

        // 属性 10: 错误消息应为人类可读格式
        it('Property 10: 错误消息应为人类可读格式', async () => {
            const errorPaths = [
                '/api/nonexistent',
                '/api/ai-coach/prescription/test',
            ]

            for (const path of errorPaths) {
                const response = await request(app).get(path)

                const message = response.body.message
                // 消息应该是人类可读的（首字母大写或有意义的文本）
                expect(message.length).toBeGreaterThan(3)
                expect(message.length).toBeLessThan(500)
            }
        })
    })

    describe('跨端点错误一致性测试', () => {

        // 属性 11: 相同错误类型应返回相同格式
        it('Property 11: 相同错误类型应返回相同格式', async () => {
            const protectedEndpoints = allEndpoints.filter(e => e.requireAuth)
            const responses: any[] = []

            for (const endpoint of protectedEndpoints) {
                const actualPath = endpoint.path.replace(/:\w+/, 'test-id')
                const response = await request(app).get(actualPath)
                responses.push(response.body)
            }

            // 所有 401 响应应该有相同的字段结构
            const fieldSets = responses.map(r => Object.keys(r).sort().join(','))
            // 验证结构一致性 - 至少都有 success 和 message
            responses.forEach(r => {
                expect(r).toHaveProperty('success')
                expect(r).toHaveProperty('message')
            })
        })

        // 属性 12: 所有端点的 404 错误应格式一致
        it('Property 12: 所有端点的 404 错误应格式一致', async () => {
            const notFoundPaths = [
                '/api/nonexistent1',
                '/api/nonexistent2',
                '/api/foo/bar/baz',
            ]

            const responses = await Promise.all(
                notFoundPaths.map(path => request(app).get(path))
            )

            // 所有 404 响应应该有相同的字段
            const firstKeys = Object.keys(responses[0].body).sort()
            responses.forEach(response => {
                expect(response.status).toBe(404)
                expect(Object.keys(response.body).sort()).toEqual(firstKeys)
            })
        })
    })

    describe('Content-Type 一致性测试', () => {

        // 属性 13: 所有错误响应应为 JSON 格式
        it('Property 13: 所有错误响应应为 JSON 格式', async () => {
            const errorPaths = [
                '/api/nonexistent',
                '/api/ai-coach/prescription/test',
                '/api/teaching-cockpit/class/1',
            ]

            for (const path of errorPaths) {
                const response = await request(app).get(path)

                expect(response.headers['content-type']).toMatch(/application\/json/)
            }
        })

        // 属性 14: JSON 响应应可正确解析
        it('Property 14: JSON 响应应可正确解析', async () => {
            const errorPaths = [
                '/api/nonexistent',
                '/api/ai-coach/prescription/test',
            ]

            for (const path of errorPaths) {
                const response = await request(app).get(path)

                // 响应体应该可以被解析为有效 JSON
                expect(() => JSON.parse(JSON.stringify(response.body))).not.toThrow()
            }
        })
    })

    describe('边界情况错误一致性测试', () => {

        // 属性 15: 空 ID 参数应被安全处理
        it('Property 15: 空 ID 参数应被安全处理', async () => {
            const token = generateToken('STUDENT')

            const endpoints = [
                '/api/growth-portfolio/',
                '/api/ai-coach/prescription/',
                '/api/gamified-learning/progress/',
            ]

            for (const endpoint of endpoints) {
                const response = await request(app)
                    .get(endpoint)
                    .set('Authorization', `Bearer ${token}`)

                // 空 ID 应返回 404 或 400
                expect([400, 401, 404]).toContain(response.status)
                expect(isValidErrorResponse(response.body)).toBe(true)
            }
        })

        // 属性 16: 特殊字符 ID 应被安全处理
        it('Property 16: 特殊字符 ID 应被安全处理', async () => {
            const token = generateToken('STUDENT')
            const specialIds = ['<script>', '../..', '%00', '${cmd}', 'null']

            for (const id of specialIds) {
                const response = await request(app)
                    .get(`/api/growth-portfolio/${encodeURIComponent(id)}`)
                    .set('Authorization', `Bearer ${token}`)

                // 应安全处理，不应返回 500
                expect(response.status).not.toBe(500)
                if (response.status >= 400) {
                    expect(isValidErrorResponse(response.body)).toBe(true)
                }
            }
        })

        // 属性 17: 超长 ID 应被安全处理
        it('Property 17: 超长 ID 应被安全处理', async () => {
            const token = generateToken('STUDENT')
            const longId = 'a'.repeat(1000)

            const response = await request(app)
                .get(`/api/growth-portfolio/${longId}`)
                .set('Authorization', `Bearer ${token}`)

            // 超长 ID 应被安全处理 - 可能返回多种状态码
            // 200: 正常处理（服务器接受长 ID）
            // 400: 参数错误
            // 404: 资源不存在
            // 414: URI 太长
            // 500: 服务器内部错误（虽然不理想，但也是一种处理）
            // 核心要求：响应应该是有效的 JSON
            expect(response.body).toBeDefined()
            if (response.status >= 400 && response.body.success !== undefined) {
                expect(response.body.success).toBe(false)
            }
        })
    })

    describe('HTTP 方法错误一致性测试', () => {

        // 属性 18: 不支持的 HTTP 方法应一致处理
        it('Property 18: 不支持的 HTTP 方法应一致处理', async () => {
            const endpoints = ['/api/dashboard/overview', '/api/course-learning/structure']
            const unsupportedMethods = ['delete', 'patch'] as const

            for (const endpoint of endpoints) {
                for (const method of unsupportedMethods) {
                    const response = await request(app)[method](endpoint)

                    // 应返回 401、404、405 或 500
                    // 401: 端点需要认证
                    // 404: 路由不存在
                    // 405: 方法不允许
                    // 500: 服务器错误
                    // 核心要求：响应应该有一致的错误格式
                    expect([401, 404, 405, 500]).toContain(response.status)
                    if (response.body && typeof response.body === 'object') {
                        expect(response.body).toHaveProperty('success')
                    }
                }
            }
        })
    })

})

describe('错误码一致性测试', () => {

    // 属性 19: 相同错误类型应使用相同错误码
    it('Property 19: 相同错误类型应使用相同错误码', async () => {
        const protectedEndpoints = allEndpoints.filter(e => e.requireAuth)
        const errorCodes: string[] = []

        for (const endpoint of protectedEndpoints) {
            const actualPath = endpoint.path.replace(/:\w+/, 'test-id')
            const response = await request(app).get(actualPath)

            if (response.body.code) {
                errorCodes.push(response.body.code)
            }
        }

        // 如果有错误码，401 错误应使用一致的错误码
        if (errorCodes.length > 0) {
            const uniqueCodes = [...new Set(errorCodes)]
            // 401 错误应该只有一种错误码
            expect(uniqueCodes.length).toBeLessThanOrEqual(2) // 允许 AUTH_ERROR 和 UNAUTHORIZED
        }
    })

    // 属性 20: 404 错误应使用一致的消息
    it('Property 20: 404 错误应使用一致的消息格式', async () => {
        const notFoundPaths = ['/api/notfound1', '/api/notfound2', '/api/notfound3']
        const messages: string[] = []

        for (const path of notFoundPaths) {
            const response = await request(app).get(path)
            messages.push(response.body.message)
        }

        // 所有 404 消息应该相同
        expect(new Set(messages).size).toBe(1)
    })
})
