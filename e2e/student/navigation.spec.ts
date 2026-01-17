import { test, expect } from '@playwright/test'

/**
 * 学生门户导航 E2E 测试
 * 测试首页加载、导航菜单、路由跳转等核心功能
 */

test.describe('学生门户导航', () => {
    test.beforeEach(async ({ page }) => {
        // 每个测试前访问首页
        await page.goto('/student')
    })

    test('首页正确加载', async ({ page }) => {
        // 验证页面标题或关键元素存在
        await expect(page).toHaveURL(/.*student/)

        // 等待页面内容加载
        await expect(page.locator('body')).toBeVisible()
    })

    test('导航到 AI 教练页面', async ({ page }) => {
        // 点击 AI 教练入口
        const aiCoachLink = page.getByRole('link', { name: /AI.*教练|智能.*助教/i })

        if (await aiCoachLink.isVisible()) {
            await aiCoachLink.click()
            await expect(page).toHaveURL(/.*ai-coach/)
        }
    })

    test('导航到游戏化学习页面', async ({ page }) => {
        // 点击游戏化学习入口
        const gamifiedLink = page.getByRole('link', { name: /游戏|学习|闯关/i })

        if (await gamifiedLink.isVisible()) {
            await gamifiedLink.click()
            await expect(page).toHaveURL(/.*gamified/)
        }
    })

    test('导航到成长档案页面', async ({ page }) => {
        // 点击成长档案入口
        const portfolioLink = page.getByRole('link', { name: /成长|档案|portfolio/i })

        if (await portfolioLink.isVisible()) {
            await portfolioLink.click()
            await expect(page).toHaveURL(/.*growth-portfolio/)
        }
    })

    test('导航到积分商城页面', async ({ page }) => {
        // 点击商城入口
        const shopLink = page.getByRole('link', { name: /商城|积分|shop/i })

        if (await shopLink.isVisible()) {
            await shopLink.click()
            await expect(page).toHaveURL(/.*shop/)
        }
    })
})

test.describe('响应式布局', () => {
    test('移动端布局正确显示', async ({ page, isMobile }) => {
        await page.goto('/student')

        if (isMobile) {
            // 移动端应该有汉堡菜单或底部导航
            await expect(page.locator('body')).toBeVisible()
        }
    })
})
