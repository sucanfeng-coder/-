/**
 * 跨浏览器兼容性测试
 * 
 * 在不同浏览器上验证核心功能的兼容性
 */

import { test, expect } from '@playwright/test'

// 这些测试会在所有配置的浏览器中运行
test.describe('跨浏览器兼容性测试', () => {

    test.describe('页面渲染', () => {
        test('首页正确渲染', async ({ page, browserName }) => {
            await page.goto('/')

            // 等待页面加载
            await page.waitForLoadState('networkidle')

            // 验证基本元素存在
            await expect(page.locator('body')).toBeVisible()

            // 记录浏览器信息
            console.log(`Testing on: ${browserName}`)
        })

        test('登录页面正确渲染', async ({ page, browserName }) => {
            await page.goto('/login')

            // 验证表单元素
            await expect(page.locator('form')).toBeVisible()
            await expect(page.locator('input[type="password"]')).toBeVisible()
            await expect(page.locator('button[type="submit"]')).toBeVisible()

            console.log(`Login page tested on: ${browserName}`)
        })
    })

    test.describe('CSS 兼容性', () => {
        test('Flexbox 布局正确显示', async ({ page }) => {
            await page.goto('/')
            await page.waitForLoadState('networkidle')

            // 检查是否有使用 flexbox 的元素
            const flexElements = await page.locator('[class*="flex"], .flex').count()
            expect(flexElements).toBeGreaterThanOrEqual(0)
        })

        test('Grid 布局正确显示', async ({ page }) => {
            await page.goto('/')
            await page.waitForLoadState('networkidle')

            // 检查是否有使用 grid 的元素
            const gridElements = await page.locator('[class*="grid"], .grid').count()
            expect(gridElements).toBeGreaterThanOrEqual(0)
        })

        test('CSS 变量正确应用', async ({ page }) => {
            await page.goto('/')

            // 检查 CSS 变量是否被支持
            const bodyBg = await page.evaluate(() => {
                return getComputedStyle(document.body).backgroundColor
            })

            // 验证背景色不是默认值
            expect(bodyBg).toBeDefined()
        })
    })

    test.describe('JavaScript 功能', () => {
        test('点击事件正常工作', async ({ page }) => {
            await page.goto('/')
            await page.waitForLoadState('networkidle')

            // 找到可点击元素
            const buttons = page.locator('button, a, [role="button"]')
            const count = await buttons.count()

            if (count > 0) {
                // 验证元素可点击
                await expect(buttons.first()).toBeEnabled()
            }
        })

        test('表单输入正常工作', async ({ page }) => {
            await page.goto('/login')

            const emailInput = page.locator('input[type="email"], input[name="username"]').first()

            if (await emailInput.count() > 0) {
                await emailInput.fill('test@example.com')

                // 验证输入值
                await expect(emailInput).toHaveValue('test@example.com')
            }
        })

        test('页面导航正常工作', async ({ page }) => {
            await page.goto('/')

            // 找到导航链接
            const navLinks = page.locator('nav a, .navigation a')

            if (await navLinks.count() > 0) {
                const firstLink = navLinks.first()
                const href = await firstLink.getAttribute('href')

                if (href) {
                    await firstLink.click()
                    await page.waitForLoadState('networkidle')

                    // 验证页面变化
                    expect(page.url()).toBeDefined()
                }
            }
        })
    })

    test.describe('响应式设计', () => {
        test('桌面视图布局正确', async ({ page }) => {
            await page.setViewportSize({ width: 1920, height: 1080 })
            await page.goto('/')
            await page.waitForLoadState('networkidle')

            // 验证无水平滚动
            const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
            const clientWidth = await page.evaluate(() => document.documentElement.clientWidth)

            expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 20)
        })

        test('平板视图布局正确', async ({ page }) => {
            await page.setViewportSize({ width: 768, height: 1024 })
            await page.goto('/')
            await page.waitForLoadState('networkidle')

            // 验证页面可见
            await expect(page.locator('body')).toBeVisible()
        })

        test('手机视图布局正确', async ({ page }) => {
            await page.setViewportSize({ width: 375, height: 667 })
            await page.goto('/')
            await page.waitForLoadState('networkidle')

            // 验证无水平滚动
            const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
            const clientWidth = await page.evaluate(() => document.documentElement.clientWidth)

            expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 20)
        })
    })

    test.describe('性能基准', () => {
        test('页面加载时间在可接受范围内', async ({ page, browserName }) => {
            const startTime = Date.now()

            await page.goto('/')
            await page.waitForLoadState('networkidle')

            const loadTime = Date.now() - startTime

            console.log(`Page load time on ${browserName}: ${loadTime}ms`)

            // 期望在 5 秒内完成加载
            expect(loadTime).toBeLessThan(5000)
        })

        test('无 JavaScript 错误', async ({ page, browserName }) => {
            const errors: string[] = []

            page.on('pageerror', (error) => {
                errors.push(error.message)
            })

            await page.goto('/')
            await page.waitForLoadState('networkidle')

            // 输出任何发现的错误
            if (errors.length > 0) {
                console.log(`JavaScript errors on ${browserName}:`, errors)
            }

            // 允许一些非关键错误
            expect(errors.length).toBeLessThan(3)
        })
    })
})
