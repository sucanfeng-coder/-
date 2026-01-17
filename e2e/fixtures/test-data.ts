/**
 * E2E 测试数据和工具函数
 */

// 测试用户凭证
export const testUsers = {
    student: {
        email: 'test-student@example.com',
        password: 'test123456',
    },
    teacher: {
        email: 'test-teacher@example.com',
        password: 'test123456',
    },
}

// 模拟学生数据
export const mockStudentData = {
    name: '测试学生',
    classId: 'test-class-001',
    level: 3,
    points: 1500,
}

// 等待页面完全加载
export async function waitForPageLoad(page: any, timeout = 5000) {
    await page.waitForLoadState('networkidle', { timeout })
}

// 检查元素是否可见
export async function isElementVisible(page: any, selector: string, timeout = 3000) {
    try {
        await page.waitForSelector(selector, { state: 'visible', timeout })
        return true
    } catch {
        return false
    }
}

// 安全点击元素
export async function safeClick(page: any, selector: string) {
    const element = page.locator(selector).first()
    if (await element.isVisible()) {
        await element.click()
        return true
    }
    return false
}
