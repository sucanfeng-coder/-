import { test, expect } from '@playwright/test'

/**
 * AI 教练 E2E 测试
 * 测试 AI 对话功能、历史记录等
 */

test.describe('AI 教练页面', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/student/ai-coach')
    })

    test('页面正确加载', async ({ page }) => {
        await expect(page).toHaveURL(/.*ai-coach/)

        // 等待页面内容加载
        await expect(page.locator('body')).toBeVisible()
    })

    test('显示 AI 助手界面', async ({ page }) => {
        // 检查是否有对话相关的 UI 元素
        const chatArea = page.locator('[class*="chat"], [class*="message"], [role="main"]')
        await expect(chatArea.first()).toBeVisible({ timeout: 10000 })
    })

    test('输入框可用', async ({ page }) => {
        // 查找输入框
        const inputField = page.locator('input[type="text"], textarea').first()

        if (await inputField.isVisible()) {
            await inputField.fill('测试消息')
            await expect(inputField).toHaveValue('测试消息')
        }
    })
})

test.describe('AI 教练交互', () => {
    test('可以发送消息', async ({ page }) => {
        await page.goto('/student/ai-coach')

        // 查找输入框和发送按钮
        const inputField = page.locator('input[type="text"], textarea').first()
        const sendButton = page.locator('button[type="submit"], button:has-text("发送")').first()

        if (await inputField.isVisible() && await sendButton.isVisible()) {
            await inputField.fill('你好，请帮我分析一下羽毛球技术')
            await sendButton.click()

            // 等待响应（可能需要较长时间）
            await page.waitForTimeout(2000)
        }
    })
})
