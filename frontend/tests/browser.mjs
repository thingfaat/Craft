// 使用本机安装的 Chrome，仅访问隔离的 verification 制品。
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { stdout, env } from 'node:process'
import { chromium } from 'playwright'
import { preview } from 'vite'

const dir = '../output/playwright'
await mkdir(dir, { recursive: true })
const server = await preview({
  configFile: false,
  build: { outDir: 'dist-verify' },
  preview: { host: '127.0.0.1', port: 0 },
})
const base = 'http://127.0.0.1:' + server.httpServer.address().port
let browser, page
const errors = [],
  timeline = [],
  samples = []
function note(name) {
  timeline.push(name)
  stdout.write(name + '\n')
}
const button = (name, scope = page) => scope.getByRole('button', { name, exact: true })
const text = (name) => page.getByText(name, { exact: true }).first()
const shown = async (locator) => locator.waitFor({ state: 'visible' })
const snap = async (name) =>
  page.screenshot({ path: dir + '/' + name + '.png', animations: 'disabled' })
const size = async (width) => {
  await page.setViewportSize({ width, height: 900 })
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        globalThis.requestAnimationFrame(() => globalThis.requestAnimationFrame(() => resolve())),
      ),
  )
}
async function open(id, heading) {
  await page.goto(base + (id.startsWith('M10') ? '/settings' : '/w/personal') + '/m/' + id)
  await shown(page.getByRole('heading', { name: heading, exact: true }))
}
async function menuChoice(name) {
  await page.getByRole('menuitem', { name, exact: true }).click()
}
async function choose(label, value) {
  await page.getByRole('combobox', { name: label }).click({ force: true })
  await page.getByRole('option', { name: value, exact: true }).click()
}
try {
  browser = await chromium.launch({ channel: env.CRAFT_BROWSER || 'chrome', headless: true })
  page = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(5000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url.startsWith(base + '/') && !url.includes('/api/')) return route.continue()
    errors.push('Unexpected request ' + url)
    return route.abort()
  })
  await page.goto(base + '/w/personal/m/M01')
  await shown(text('个人工作台'))
  await snap('workspace')
  const nav = page.getByRole('navigation')
  await button('切换导航').click()
  await button('需求管理', nav).click()
  await menuChoice('需求列表')
  await shown(text('DEMO-001'))
  await button('切换导航').click()
  await button('需求列表', nav).click()
  assert.equal(await page.locator('.strip>div').count(), 2)
  note('折叠浮层、同菜单复用')
  await page.locator('.el-pager li').filter({ hasText: /^2$/ }).click()
  await shown(text('DEMO-011'))
  await page.getByRole('checkbox', { name: '选择DEMO-011' }).check()
  await button('查看').first().click()
  await button('关联记录').click()
  await page.locator('.detail > button.link').last().click()
  await button('返回上一级').click()
  await button('返回需求列表').click()
  await shown(text('DEMO-011'))
  assert(await page.getByRole('checkbox', { name: '选择DEMO-011' }).isChecked())
  await page.getByPlaceholder('搜索标题或编号').fill('对账')
  await shown(text('DEMO-001'))
  await button('查看').first().click()
  await button('返回需求列表').click()
  assert.equal(await page.getByPlaceholder('搜索标题或编号').inputValue(), '对账')
  await snap('list')
  await button('切换空间，个人空间').click()
  await menuChoice('核心业务系统')
  await shown(text('系统负责人工作台'))
  await button('切换空间，核心业务系统').click()
  await menuChoice('个人空间')
  await shown(text('DEMO-001'))
  assert.equal(await page.getByPlaceholder('搜索标题或编号').inputValue(), '对账')
  note('原标签详情回退、分页选择与筛选恢复、空间隔离')
  await button('标签操作').click()
  await menuChoice('单标签模式')
  await shown(page.locator('.crumb'))
  await button('标签操作').click()
  await menuChoice('多标签模式')
  await button('搜索菜单').click()
  await page.getByPlaceholder('输入菜单名称').fill('检查管理')
  await shown(button('质量管理 · 检查管理'))
  await page.keyboard.press('Escape')
  await page.locator('.el-drawer').waitFor({ state: 'hidden' })
  await button('新增模拟记录').click()
  await button('保存').click()
  await shown(text('请输入标题'))
  await page.getByPlaceholder('请输入标题').fill('测试输入')
  await button('保存').click()
  await shown(text('请选择计划日期'))
  await snap('form')
  await button('取消').click()
  await page.keyboard.press('Escape')
  await page.locator('.el-message-box').waitFor({ state: 'hidden' })
  assert.equal(await page.getByPlaceholder('请输入标题').inputValue(), '测试输入')
  await button('取消').click()
  await button('放弃').click()
  await page.locator('.el-dialog').waitFor({ state: 'hidden' })
  await page.waitForFunction(
    () => globalThis.document.activeElement?.textContent?.trim() === '新增模拟记录',
  )
  note('单标签面包屑、搜索抽屉、校验、输入保留和焦点返回')
  await choose('加载状态', '失败')
  await button('重试').click()
  await shown(text('DEMO-001'))
  await choose('访问范围', '仅列表')
  assert.equal(await button('查看').count(), 0)
  assert.equal(await button('新增模拟记录').count(), 0)
  await choose('访问范围', '已撤权')
  await shown(text('访问权限已撤销，已清理缓存'))
  assert.equal(await page.getByPlaceholder('搜索标题或编号').inputValue(), '')
  await button('工作台', page.locator('.strip')).click()
  await button('需求列表', page.locator('.strip')).click()
  await shown(text('访问权限已撤销，已清理缓存'))
  await choose('访问范围', '只读')
  await shown(button('查看').first())
  assert.equal(await button('新增模拟记录').count(), 0)
  await choose('加载状态', '空态')
  await shown(text('暂无匹配记录'))
  await choose('加载状态', '加载')
  await shown(page.locator('.el-skeleton').first())
  await choose('加载状态', '正常')
  await shown(text('DEMO-001'))
  note('加载、空态、失败重试、只读投影、撤权后切换标签')
  await button('用户菜单').click()
  await menuChoice('外观')
  await page.locator('.el-switch__core').nth(0).click()
  await page.locator('.el-switch__core').nth(1).click()
  await page.keyboard.press('Escape')
  await page.locator('.el-drawer').waitFor({ state: 'hidden' })
  assert.equal(await page.locator('html').getAttribute('data-density'), 'compact')
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'teal')
  const colors = await page.evaluate(() => {
    const root = globalThis.getComputedStyle(globalThis.document.documentElement)
    return ['--accent', '--el-color-primary'].map((k) => root.getPropertyValue(k).trim())
  })
  assert.equal(colors[0], colors[1])
  await snap('compact')
  note('偏好密度、主题与 Element Plus 颜色一致')
  for (const [id, title, selector] of [
    ['M09-01', '研发交付', '.panel .h-72 svg'],
    ['M03-03', '研发排期', '.panel .h-72 svg'],
    ['M03-01', '任务列表', '.el-table-v2__row'],
    ['M10-03', '流程与审批', '.vue-flow__node'],
    ['M06-03', '审查任务', '.monaco-diff-editor'],
  ]) {
    await open(id, title)
    await shown(page.locator(selector).first())
    await size(1000)
    await button('切换导航').click()
    await size(1440)
    await button('切换导航').click()
    if (!id.startsWith('M10')) {
      await button('工作台', page.locator('.strip')).click()
      await shown(text('个人工作台'))
      await button(title, page.locator('.strip')).click()
      await shown(page.locator(selector).first())
    } else {
      await button('权限管理', nav).click()
      await button('流程与审批', nav).click()
      await shown(page.locator(selector).first())
    }
    await snap(id)
    const metrics = await page.evaluate(() => ({
      nodes: globalThis.document.querySelectorAll('*').length,
      heap: globalThis.performance.memory?.usedJSHeapSize,
    }))
    samples.push({ id, ...metrics })
    note(title + ' 伸缩和标签切换')
  }
  await size(390)
  await open('M02-01', '需求列表')
  await shown(text('DEMO-001'))
  assert(await page.evaluate(() => globalThis.document.body.scrollWidth <= globalThis.innerWidth))
  await snap('narrow')
  await button('切换导航').click()
  await shown(button('任务管理', nav))
  note('窄屏独立导航与表格')
  assert.deepEqual(errors, [])
} catch (error) {
  if (page) {
    await snap('failure')
    stdout.write((await page.locator('body').innerText()).slice(0, 550) + '\n')
  }
  throw error
} finally {
  await writeFile(
    dir + '/result.json',
    JSON.stringify({ browser: browser?.version(), timeline, samples, errors }, null, 2),
  )
  await browser?.close()
  await server.close()
}
