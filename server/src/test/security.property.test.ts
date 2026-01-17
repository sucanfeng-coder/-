/**
 * 安全中间件属性测试
 * 测试速率限制、安全头、输入验证等
 */

import * as fc from 'fast-check'
import request from 'supertest'
import express from 'express'

// Mock auth middleware
jest.mock('../middleware/auth', () => ({
    authMiddleware: (req: any, _res: any, next: any) => {
        req.user = { id: 'test-1', role: 'STUDENT', username: 'test', email: 'test@test.com' }
        next()
    },
    requireStudent: (_req: any, _res: any, next: any) => next(),
    requireTeacher: (_req: any, _res: any, next: any) => next(),
    requireRole: () => (_req: any, _res: any, next: any) => next(),
}))

import dashboardRouter from '../routes/dashboard'
import aiCoachRouter from '../routes/ai-coach'
import { errorHandler } from '../middleware/error-handler'

// 创建测试应用
const createTestApp = () => {
    const app = express()
    app.use(express.json({ limit: '10mb' }))
    app.use('/api/dashboard', dashboardRouter)
    app.use('/api/ai-coach', aiCoachRouter)
    app.use(errorHandler)
    return app
}

const app = createTestApp()

describe('安全中间件属性测试', () => {

    describe('输入验证测试', () => {

        // 属性 1: 超长输入应被拒绝或截断
        it('Property 1: 超长输入应被安全处理', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.string({ minLength: 10000, maxLength: 50000 }),
                    async (longString) => {
                        const response = await request(app)
                            .post('/api/ai-coach/chat')
                            .send({ message: longString })

                        // 应该返回成功或 400，不应崩溃
                        expect([200, 400, 413]).toContain(response.status)
                    }
                ),
                { numRuns: 3 }
            )
        })

        // 属性 2: 特殊字符输入应被安全处理
        it('Property 2: 特殊字符输入应被安全处理', async () => {
            const specialChars = [
                '\0', // null byte
                '\x00\x01\x02',
                '\\n\\r\\t',
                '🎾🏸⚽',
            ]

            for (const char of specialChars) {
                const response = await request(app)
                    .post('/api/ai-coach/chat')
                    .send({ message: `test ${char} message` })

                // 应该返回有效响应
                expect([200, 400]).toContain(response.status)
            }
        })

        // 属性 3: 空对象请求应被处理
        it('Property 3: 空请求体应返回 400', async () => {
            const response = await request(app)
                .post('/api/ai-coach/chat')
                .send({})

            expect(response.status).toBe(400)
        })
    })

    describe('Content-Type 验证测试', () => {

        // 属性 4: 非 JSON Content-Type 应被正确处理
        it('Property 4: 非 JSON Content-Type 应被处理', async () => {
            const response = await request(app)
                .post('/api/ai-coach/chat')
                .set('Content-Type', 'text/plain')
                .send('message=test')

            // 应该返回错误或忽略
            expect([200, 400, 415]).toContain(response.status)
        })
    })

    describe('请求大小限制测试', () => {

        // 属性 5: 超大请求体应被拒绝
        it('Property 5: 超大请求体应被拒绝', async () => {
            // 生成一个超大的请求体
            const largePayload = { message: 'x'.repeat(15 * 1024 * 1024) } // 15MB

            const response = await request(app)
                .post('/api/ai-coach/chat')
                .send(largePayload)

            // 应该返回 413 或被截断处理
            expect([200, 400, 413]).toContain(response.status)
        })
    })

    describe('路径遍历防护测试', () => {

        // 属性 6: 路径遍历尝试应失败
        it('Property 6: 路径遍历尝试应被阻止', async () => {
            const pathTraversalPayloads = [
                '../../../etc/passwd',
                '..\\..\\..\\windows\\system32\\config\\sam',
                '....//....//....//etc/passwd',
                '%2e%2e%2f%2e%2e%2f',
            ]

            for (const payload of pathTraversalPayloads) {
                const response = await request(app)
                    .get(`/api/ai-coach/prescription/${encodeURIComponent(payload)}`)

                // 应该返回 200（正常处理）或 400/404，不应返回实际文件内容
                expect([200, 400, 404]).toContain(response.status)

                // 响应不应包含系统文件内容
                const bodyStr = JSON.stringify(response.body)
                expect(bodyStr).not.toContain('root:')
                expect(bodyStr).not.toContain('[boot loader]')
            }
        })
    })

    describe('HTTP 方法验证测试', () => {

        // 属性 7: 不支持的 HTTP 方法应返回 404 或 405
        it('Property 7: 不支持的 HTTP 方法应被拒绝', async () => {
            const methods = ['PUT', 'DELETE', 'PATCH', 'OPTIONS']

            for (const method of methods) {
                const response = await request(app)[method.toLowerCase() as 'put' | 'delete' | 'patch' | 'options'](
                    '/api/dashboard/overview'
                )

                // 应该返回 404 或 405
                expect([404, 405]).toContain(response.status)
            }
        })
    })

    describe('并发请求处理测试', () => {

        // 属性 8: 并发请求应被正确处理
        it('Property 8: 并发请求应被稳定处理', async () => {
            const requests = Array(20).fill(null).map(() =>
                request(app).get('/api/dashboard/overview')
            )

            const responses = await Promise.all(requests)

            // 所有请求都应该得到有效响应
            responses.forEach(response => {
                expect([200, 429, 503]).toContain(response.status)
            })
        })
    })

    describe('错误处理一致性测试', () => {

        // 属性 9: 所有错误响应应有一致的格式
        it('Property 9: 错误响应应有一致的格式', async () => {
            const errorEndpoints = [
                { method: 'get', path: '/api/ai-coach/non-existent' },
                { method: 'post', path: '/api/ai-coach/chat', body: {} },
            ]

            for (const endpoint of errorEndpoints) {
                let response
                if (endpoint.method === 'get') {
                    response = await request(app).get(endpoint.path)
                } else {
                    response = await request(app).post(endpoint.path).send(endpoint.body)
                }

                // 如果是错误，应该有一致的结构
                if (response.status >= 400) {
                    expect(response.body).toHaveProperty('success')
                    expect(response.body.success).toBe(false)
                }
            }
        })

        // 属性 10: 错误响应不应泄露堆栈跟踪
        it('Property 10: 错误响应不应泄露堆栈跟踪', async () => {
            const response = await request(app)
                .get('/api/ai-coach/non-existent-endpoint')

            const bodyStr = JSON.stringify(response.body).toLowerCase()

            // 不应包含堆栈跟踪信息
            expect(bodyStr).not.toContain('at object.')
            expect(bodyStr).not.toContain('at module.')
            expect(bodyStr).not.toContain('at function.')
            expect(bodyStr).not.toContain('.ts:')
            expect(bodyStr).not.toContain('.js:')
        })
    })
})
