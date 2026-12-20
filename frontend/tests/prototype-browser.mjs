// 验证迁移后的原型入口：仅本机合成数据，禁止任何业务或外部请求。
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { env, stdout } from 'node:process'
import { URL } from 'node:url'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({
  configFile: false,
  build: { outDir: 'dist-verify' },
  preview: { host: '127.0.0.1', port: 0 },
})
const base = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
const errors = []
try {
  browser = await chromium.launch({ channel: env.CRAFT_BROWSER || 'chrome', headless: true })
  const page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(8000)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url.startsWith(base + '/') && !url.includes('/api/') && !url.includes('/actuator/')) {
      return route.continue()
    }
    errors.push('非模拟静态资源请求：' + url)
    return route.abort()
  })
  const shown = (locator) => locator.waitFor({ state: 'visible' })
  const routes = [
    ['/', '概览 · 工作台'],
    ['/requirements', '需求管理'],
    ['/requirements/REQ-2026-001', /REQ-2026-001/],
    ['/versions', '版本管理'],
    ['/versions/V1.2.0', /V1.2.0/],
    ['/calendar', '投产日历'],
    ['/team', '团队成员'],
    ['/planning', '综合研发计划'],
    ['/resources', '资源调度'],
    ['/quality', '质量中心'],
    ['/code-review', '代码审查'],
    ['/production/incidents', '生产事件'],
    ['/production/problems', '生产问题'],
    ['/production/maintenance', '生产维护'],
    ['/production/retro', '复盘与改进'],
    ['/analytics', '管理分析'],
    ['/reports', '管理报告'],
    ['/collaboration/todos', '全局协作'],
    ...[
      'org',
      'permission',
      'workflow',
      'quality-rules',
      'base-config',
      'ai-knowledge',
      'docs-data',
      'stats-notify',
      'integrations',
      'audit-ops',
    ].map((section) => ['/settings/' + section, '系统设置']),
  ]
  for (const [path, title] of routes) {
    await page.goto(base + path)
    await shown(page.getByRole('heading', { level: 1, name: title }))
    assert.equal(new URL(page.url()).pathname, path)
    assert.equal(await page.getByText(/全部数据为合成模拟/).count(), 1)
    stdout.write('入口通过：' + path + '\n')
  }
  await page.goto(base)
  await shown(page.getByRole('heading', { name: '概览 · 工作台' }))
  await page.getByTitle('搜索', { exact: true }).click()
  await shown(page.getByRole('dialog', { name: '全局搜索' }))
  await page.getByPlaceholder(/输入编号或标题/).fill('REQ-2026-001')
  await shown(page.getByRole('dialog').getByText('REQ-2026-001', { exact: false }).first())
  await page.keyboard.press('Escape')
  await page.getByTitle('切换深色', { exact: true }).click()
  assert(await page.locator('html').evaluate((el) => el.classList.contains('dark')))
  await page.reload()
  await shown(page.getByRole('heading', { name: '概览 · 工作台' }))
  assert(await page.locator('html').evaluate((el) => el.classList.contains('dark')))
  await page.getByTitle('切换浅色', { exact: true }).click()
  await page.setViewportSize({ width: 900, height: 900 })
  await shown(page.getByRole('heading', { name: '概览 · 工作台' }))
  assert(
    await page.evaluate(
      () => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth,
    ),
  )
  assert.deepEqual(errors, [])
  stdout.write('搜索、主题持久化、窄屏与无外部请求通过\n')
  // 普通制品只允许健康检查，不包含原型业务状态、页面路由及模拟壳。
  for (const file of await readdir('dist/assets')) {
    if (!file.endsWith('.js')) continue
    const content = await readFile('dist/assets/' + file, 'utf8')
    assert(
      !/M02-01|DEMO-001|REQ-2026-001|craft-ui-prototype-v1|概览 · 工作台|\/requirements\/:id/.test(
        content,
      ),
      file,
    )
  }
  stdout.write('普通构建不含原型业务代码\n')
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
