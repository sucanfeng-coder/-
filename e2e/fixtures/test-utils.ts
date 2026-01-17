/**
 * E2E 测试工具函数和 Fixtures
 * 提供登录、认证、通用等待等功能
 */

import { test as base, expect, Page } from '@playwright/test'

// 用户凭据类型
interface UserCredentials {
    username: string
    password: string
    role: 'student' | 'teacher' | 'admin'
}

// 测试用户配置
export const testUsers: Record<string, UserCredentials> = {
    teacher: {
        username: 'teacher@test.com',
        password: 'test123456',
        role: 'teacher',
    },
    student: {
        username: 'student@test.com',
        password: 'test123456',
        role: 'student',
    },
    admin: {
        username: 'admin@test.com',
        password: 'admin123456',
        role: 'admin',
    },
}

// 扩展的 Fixtures 类型
interface CustomFixtures {
    teacherPage: Page
    studentPage: Page
    authenticatedPage: Page
}

/**
 * 登录辅助函数
 */
async function login(page: Page, user: UserCredentials): Promise<void> {
    await page.goto('/login')

    // 等待登录表单加载
    await page.waitForSelector('form')

    // 填写用户名和密码
    await page.fill('input[name="username"], input[type="email"]', user.username)
    await page.fill('input[name="password"], input[type="password"]', user.password)

    // 点击登录按钮
    await page.click('button[type="submit"]')

    // 等待登录完成，检查重定向
    await page.waitForURL((url) => !url.pathname.includes('/login'), {
        timeout: 10000,
    })
}

/**
 * 扩展的测试对象，包含预认证的页面
 */
export const test = base.extend<CustomFixtures>({
    // 教师已登录页面
    teacherPage: async ({ page }, use) => {
        await login(page, testUsers.teacher)
        await use(page)
    },

    // 学生已登录页面
    studentPage: async ({ page }, use) => {
        await login(page, testUsers.student)
        await use(page)
    },

    // 通用已认证页面（使用学生账号）
    authenticatedPage: async ({ page }, use) => {
        await login(page, testUsers.student)
        await use(page)
    },
})

export { expect }

/**
 * 等待 API 响应完成
 */
export async function waitForApiResponse(
    page: Page,
    urlPattern: string | RegExp,
    options?: { timeout?: number }
): Promise<void> {
    await page.waitForResponse(
        (response) => {
            const url = response.url()
            if (typeof urlPattern === 'string') {
                return url.includes(urlPattern) && response.status() === 200
            }
            return urlPattern.test(url) && response.status() === 200
        },
        { timeout: options?.timeout || 10000 }
    )
}

/**
 * 等待加载状态消失
 */
export async function waitForLoading(page: Page): Promise<void> {
    // 等待常见的加载指示器消失
    const loadingSelectors = [
        '[data-testid="loading"]',
        '.loading',
        '.spinner',
        '[role="progressbar"]',
    ]

    for (const selector of loadingSelectors) {
        const element = page.locator(selector)
        if (await element.count() > 0) {
            await element.waitFor({ state: 'hidden', timeout: 10000 })
        }
    }
}

/**
 * 截取测试截图
 */
export async function takeScreenshot(
    page: Page,
    name: string
): Promise<void> {
    await page.screenshot({
        path: `playwright-report/screenshots/${name}.png`,
        fullPage: true,
    })
}

/**
 * 模拟网络延迟
 */
export async function simulateSlowNetwork(page: Page): Promise<void> {
    await page.route('**/*', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 100))
        await route.continue()
    })
}

/**
 * 检查页面是否有可访问性问题
 */
export async function checkAccessibility(page: Page): Promise<void> {
    // 检查图片是否都有 alt 属性
    const images = page.locator('img')
    const count = await images.count()

    for (let i = 0; i < count; i++) {
        const alt = await images.nth(i).getAttribute('alt')
        expect(alt, `图片 ${i + 1} 缺少 alt 属性`).toBeTruthy()
    }

    // 检查按钮是否都有可访问名称
    const buttons = page.locator('button')
    const buttonCount = await buttons.count()

    for (let i = 0; i < buttonCount; i++) {
        const button = buttons.nth(i)
        const text = await button.textContent()
        const ariaLabel = await button.getAttribute('aria-label')
        expect(text || ariaLabel, `按钮 ${i + 1} 缺少可访问名称`).toBeTruthy()
    }
}
