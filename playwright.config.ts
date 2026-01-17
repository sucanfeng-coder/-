import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright E2E 测试配置
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
    // 测试目录
    testDir: './e2e',

    // 完全并行运行测试
    fullyParallel: true,

    // CI 中禁止 test.only
    forbidOnly: !!process.env.CI,

    // 仅在 CI 中重试失败测试
    retries: process.env.CI ? 2 : 0,

    // CI 中使用较少的 workers
    workers: process.env.CI ? 1 : undefined,

    // 报告器配置
    reporter: [
        ['html', { outputFolder: 'playwright-report' }],
        ['list']
    ],

    // 全局测试配置
    use: {
        // 基础 URL
        baseURL: 'http://localhost:3000',

        // 收集失败测试的 trace
        trace: 'on-first-retry',

        // 截图配置
        screenshot: 'only-on-failure',

        // 视频录制
        video: 'retain-on-failure',

        // 语言设置
        locale: 'zh-CN',
    },

    // 项目配置 - 多浏览器测试
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
        {
            name: 'webkit',
            use: { ...devices['Desktop Safari'] },
        },
        // 移动端测试
        {
            name: 'Mobile Chrome',
            use: { ...devices['Pixel 5'] },
        },
        {
            name: 'Mobile Safari',
            use: { ...devices['iPhone 12'] },
        },
    ],

    // 开发服务器配置
    webServer: [
        {
            command: 'npm run dev',
            url: 'http://localhost:3000',
            reuseExistingServer: !process.env.CI,
            timeout: 120 * 1000,
        },
        {
            command: 'cd server && npm run dev',
            url: 'http://localhost:3001/health',
            reuseExistingServer: !process.env.CI,
            timeout: 120 * 1000,
        },
    ],
})
