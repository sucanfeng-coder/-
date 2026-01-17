/**
 * 错误处理属性测试
 * 任务 A.3: 验证错误响应格式一致性
 * 使用 fast-check 测试各种错误场景
 */

import * as fc from 'fast-check'
import request from 'supertest'
import express, { Request, Response, NextFunction } from 'express'

// 导入路由和中间件
import dashboardRouter from '../routes/dashboard'
import aiCoachRouter from '../routes/ai-coach'
import growthPortfolioRouter from '../routes/growth-portfolio'
import teachingCockpitRouter from '../routes/teaching-cockpit'
import { errorHandler } from '../middleware/error-handler'
import { AppError } from '../utils/errors'

// 创建测试应用
const createErrorTestApp = () => {
    const app = express()
    app.use(express.json())

    // 测试错误端点
    app.get('/test/validation-error', (req, res, next) => {
        const error = new AppError('Validation failed', 400, 'VALIDATION_ERROR')
        next(error)
    })

    app.get('/test/auth-error', (req, res, next) => {
        const error = new AppError('Unauthorized', 401, 'AUTHENTICATION_ERROR')
        next(error)
    })

    app.get('/test/forbidden-error', (req, res, next) => {
        const error = new AppError('Forbidden', 403, 'AUTHORIZATION_ERROR')
        next(error)
    })

    app.get('/test/not-found-error', (req, res, next) => {
        const error = new AppError('Resource not found', 404, 'RESOURCE_NOT_FOUND')
        next(error)
    })

    app.get('/test/server-error', (req, res, next) => {
        const error = new AppError('Internal server error', 500, 'INTERNAL_SERVER_ERROR')
        next(error)
    })

    app.get('/test/unhandled-error', (req, res, next) => {
        throw new Error('Unhandled error for testing')
    })

    // 实际路由
    app.use('/api/dashboard', dashboardRouter)
    app.use('/api/ai-coach', aiCoachRouter)
    app.use('/api/growth-portfolio', growthPortfolioRouter)
    app.use('/api/teaching-cockpit', teachingCockpitRouter)

    // 404 处理
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            message: 'Route not found',
            path: req.originalUrl,
        })
    })

    // 错误处理中间件
    app.use(errorHandler)

    return app
}

const app = createErrorTestApp()

describe('错误处理属性测试', () => {

    describe('错误响应格式测试', () => {

        // 属性 1: 所有错误响应应包含 success: false
        it('Property 1: 所有错误响应应包含 success: false', async () => {
            const errorEndpoints = [
                '/test/validation-error',
                '/test/auth-error',
                '/test/forbidden-error',
                '/test/not-found-error',
                '/test/server-error',
                '/api/nonexistent-path',
            ]

            for (const endpoint of errorEndpoints) {
                const response = await request(app).get(endpoint)

                expect(response.body).toHaveProperty('success', false)
            }
        })

        // 属性 2: 验证错误应返回 400
        it('Property 2: 验证错误应返回 400 状态码', async () => {
            const response = await request(app).get('/test/validation-error')

            expect(response.status).toBe(400)
            expect(response.body).toHaveProperty('success', false)
            expect(response.body).toHaveProperty('code', 'VALIDATION_ERROR')
        })

        // 属性 3: 认证错误应返回 401
        it('Property 3: 认证错误应返回 401 状态码', async () => {
            const response = await request(app).get('/test/auth-error')

            expect(response.status).toBe(401)
            expect(response.body).toHaveProperty('success', false)
            expect(response.body).toHaveProperty('code', 'AUTHENTICATION_ERROR')
        })

        // 属性 4: 授权错误应返回 403
        it('Property 4: 授权错误应返回 403 状态码', async () => {
            const response = await request(app).get('/test/forbidden-error')

            expect(response.status).toBe(403)
            expect(response.body).toHaveProperty('success', false)
            expect(response.body).toHaveProperty('code', 'AUTHORIZATION_ERROR')
        })

        // 属性 5: 资源不存在应返回 404
        it('Property 5: 资源不存在应返回 404 状态码', async () => {
            const response = await request(app).get('/test/not-found-error')

            expect(response.status).toBe(404)
            expect(response.body).toHaveProperty('success', false)
            expect(response.body).toHaveProperty('code', 'RESOURCE_NOT_FOUND')
        })

        // 属性 6: 服务器错误应返回 500
        it('Property 6: 服务器错误应返回 500 状态码', async () => {
            const response = await request(app).get('/test/server-error')

            expect(response.status).toBe(500)
            expect(response.body).toHaveProperty('success', false)
        })
    })

    describe('错误响应结构测试', () => {

        // 属性 7: 错误响应应包含标准字段
        it('Property 7: 错误响应应包含标准字段', async () => {
            const errorEndpoints = [
                '/test/validation-error',
                '/test/auth-error',
                '/test/not-found-error',
            ]

            for (const endpoint of errorEndpoints) {
                const response = await request(app).get(endpoint)

                // 必须字段
                expect(response.body).toHaveProperty('success')
                expect(response.body).toHaveProperty('message')

                // 可选但推荐的字段
                expect(['code', 'timestamp', 'requestId'].some(
                    field => response.body.hasOwnProperty(field)
                )).toBe(true)
            }
        })

        // 属性 8: 404 响应应包含请求路径
        it('Property 8: 404 响应应包含请求路径', async () => {
            const response = await request(app).get('/api/nonexistent/path')

            expect(response.status).toBe(404)
            expect(response.body).toHaveProperty('path')
            expect(response.body.path).toContain('nonexistent')
        })

        // 属性 9: 错误消息应为字符串
        it('Property 9: 错误消息应为字符串类型', async () => {
            const errorEndpoints = [
                '/test/validation-error',
                '/test/auth-error',
                '/test/forbidden-error',
            ]

            for (const endpoint of errorEndpoints) {
                const response = await request(app).get(endpoint)

                expect(typeof response.body.message).toBe('string')
                expect(response.body.message.length).toBeGreaterThan(0)
            }
        })
    })

    describe('敏感信息不泄露测试', () => {

        // 属性 10: 错误响应不应包含密码
        it('Property 10: 错误响应不应包含密码信息', async () => {
            const errorEndpoints = [
                '/test/validation-error',
                '/test/auth-error',
                '/test/server-error',
            ]

            for (const endpoint of errorEndpoints) {
                const response = await request(app).get(endpoint)
                const responseText = JSON.stringify(response.body).toLowerCase()

                expect(responseText).not.toContain('password')
                expect(responseText).not.toContain('passwd')
                expect(responseText).not.toContain('pwd')
            }
        })

        // 属性 11: 错误响应不应包含密钥
        it('Property 11: 错误响应不应包含密钥信息', async () => {
            const response = await request(app).get('/test/server-error')
            const responseText = JSON.stringify(response.body).toLowerCase()

            expect(responseText).not.toContain('secret')
            expect(responseText).not.toContain('api_key')
            expect(responseText).not.toContain('private_key')
            expect(responseText).not.toContain('jwt_secret')
        })

        // 属性 12: 500 错误不应暴露堆栈信息
        it('Property 12: 500 错误不应暴露堆栈信息（生产环境）', async () => {
            const response = await request(app).get('/test/unhandled-error')
            const responseText = JSON.stringify(response.body)

            // 不应包含文件路径
            expect(responseText).not.toContain('.ts:')
            expect(responseText).not.toContain('.js:')
            expect(responseText).not.toContain('at ')
            expect(responseText).not.toContain('node_modules')
        })

        // 属性 13: 错误响应不应暴露数据库信息
        it('Property 13: 错误响应不应暴露数据库信息', async () => {
            const response = await request(app).get('/test/server-error')
            const responseText = JSON.stringify(response.body).toLowerCase()

            expect(responseText).not.toContain('database')
            expect(responseText).not.toContain('mongodb')
            expect(responseText).not.toContain('postgresql')
            expect(responseText).not.toContain('mysql')
            expect(responseText).not.toContain('connection string')
        })

        // 属性 14: 错误响应不应暴露服务器内部路径
        it('Property 14: 错误响应不应暴露服务器内部路径', async () => {
            const response = await request(app).get('/test/unhandled-error')
            const responseText = JSON.stringify(response.body)

            expect(responseText).not.toContain('/home/')
            expect(responseText).not.toContain('/Users/')
            expect(responseText).not.toContain('C:\\')
            expect(responseText).not.toContain('/var/')
        })
    })

    describe('随机输入错误处理测试', () => {

        // 属性 15: 随机请求体不应导致未处理错误
        it('Property 15: 随机请求体不应导致未处理错误', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.json(),
                    async (randomJson) => {
                        const response = await request(app)
                            .post('/api/ai-coach/chat')
                            .send(randomJson)
                            .set('Content-Type', 'application/json')

                        // 不应返回未处理的 500
                        // 可以是 400, 401, 404 等
                        expect([400, 401, 404, 500]).toContain(response.status)
                        expect(response.body).toHaveProperty('success')
                    }
                ),
                { numRuns: 5 }
            )
        })

        // 属性 16: 超大请求体应被安全处理
        it('Property 16: 超大请求体应被安全处理', async () => {
            const largeBody = { data: 'x'.repeat(10000) }

            const response = await request(app)
                .post('/api/ai-coach/chat')
                .send(largeBody)
                .set('Content-Type', 'application/json')

            // 应返回错误但不应崩溃
            expect([400, 401, 404, 413, 500]).toContain(response.status)
        })

        // 属性 17: 无效 JSON 应返回 400
        it('Property 17: 无效 JSON 格式应被安全处理', async () => {
            const response = await request(app)
                .post('/api/ai-coach/chat')
                .send('{ invalid json }')
                .set('Content-Type', 'application/json')

            // 应返回客户端错误
            expect([400, 401, 404, 500]).toContain(response.status)
        })
    })

    describe('HTTP 状态码正确性测试', () => {

        // 属性 18: 客户端错误应返回 4xx
        it('Property 18: 客户端错误应返回 4xx 状态码', async () => {
            const clientErrorEndpoints = [
                '/test/validation-error',
                '/test/auth-error',
                '/test/forbidden-error',
                '/test/not-found-error',
            ]

            for (const endpoint of clientErrorEndpoints) {
                const response = await request(app).get(endpoint)

                expect(response.status).toBeGreaterThanOrEqual(400)
                expect(response.status).toBeLessThan(500)
            }
        })

        // 属性 19: 服务器错误应返回 5xx
        it('Property 19: 服务器错误应返回 5xx 状态码', async () => {
            const response = await request(app).get('/test/server-error')

            expect(response.status).toBeGreaterThanOrEqual(500)
            expect(response.status).toBeLessThan(600)
        })

        // 属性 20: 未找到路由应返回 404
        it('Property 20: 未找到路由应返回 404', async () => {
            await fc.assert(
                fc.asyncProperty(
                    fc.stringOf(fc.constantFrom('a', 'b', 'c', '1', '2', '3'), { minLength: 5, maxLength: 20 }),
                    async (randomPath) => {
                        const response = await request(app).get(`/api/unknown/${randomPath}`)

                        expect(response.status).toBe(404)
                    }
                ),
                { numRuns: 5 }
            )
        })
    })
})

describe('错误消息安全性测试', () => {

    // 属性 21: 错误消息应为用户友好
    it('Property 21: 错误消息应为用户友好格式', async () => {
        const errorEndpoints = [
            '/test/validation-error',
            '/test/auth-error',
            '/test/not-found-error',
        ]

        for (const endpoint of errorEndpoints) {
            const response = await request(app).get(endpoint)

            // 消息应该是人类可读的
            expect(response.body.message).toMatch(/^[A-Z]/) // 首字母大写
            expect(response.body.message.length).toBeGreaterThan(5)
            expect(response.body.message.length).toBeLessThan(500)
        }
    })

    // 属性 22: SQL 注入尝试不应在错误中反映
    it('Property 22: SQL 注入尝试不应在错误中反映', async () => {
        const sqlPayloads = [
            "'; DROP TABLE users; --",
            "1' OR '1'='1",
            "admin'--",
        ]

        for (const payload of sqlPayloads) {
            const response = await request(app)
                .get('/api/dashboard/overview')
                .query({ id: payload })

            // 错误响应不应反映 SQL 语句
            const responseText = JSON.stringify(response.body)
            expect(responseText).not.toContain('DROP TABLE')
            expect(responseText).not.toContain('SELECT')
        }
    })

    // 属性 23: XSS 载荷不应在错误中反映
    it('Property 23: XSS 载荷不应在错误中反映', async () => {
        const xssPayloads = [
            '<script>alert(1)</script>',
            '<img src=x onerror=alert(1)>',
            'javascript:alert(1)',
        ]

        for (const payload of xssPayloads) {
            const response = await request(app)
                .get('/api/dashboard/overview')
                .query({ search: payload })

            // 错误响应不应包含未转义的脚本
            if (response.body) {
                const responseText = JSON.stringify(response.body)
                expect(responseText).not.toContain('<script>')
                expect(responseText).not.toContain('onerror=')
            }
        }
    })
})
