---
sidebar_label: Playwright 回归测试
description: 用角色、可访问名称与自动等待测试博客搜索，区分页面可见和交互已就绪。
---

# 用 Playwright 守住一条阅读路径

博客能构建，只能说明页面生成了。把搜索框的回车处理删掉，构建依然可能通过。这个回归需要真的按一次键才能发现。

## 选一条会被误改的路径

在本站首页打开搜索，输入一篇笔记的关键词，通过键盘选中结果。既检查地址，也检查页面标题。这样既能发现没有跳转，也能发现跳到了错误页面。

在独立测试项目中安装 `@playwright/test` 并通过 `npx playwright install chromium` 准备浏览器。让博客预览服务监听 3197 端口。把下面的内容保存为 `search.spec.js`。

```js
import { test, expect } from '@playwright/test'

test('用键盘从首页进入 URL 参数笔记', async ({ page }) => {
  await page.goto('http://127.0.0.1:3197/')
  await page.getByRole('button', { name: '搜索文章和笔记' }).click()
  const panel = page.getByRole('dialog', { name: '搜索文章和笔记' })
  const query = panel.getByRole('searchbox')
  await expect(query).toBeFocused()
  await query.fill('URLSearchParams')
  const result = panel.getByRole('link', { name: /用 URL 保存一页搜索结果/ })
  await expect(result).toBeVisible()
  await result.focus()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/URLSearchParams\/?$/)
  await expect(page.getByRole('heading', { level: 1 }))
    .toHaveText('用 URL 保存一页搜索结果')
})
```

执行 `npx playwright test search.spec.js`。选择器用的是用户能读到的名字，调整卡片层级或样式类不会改变它。这里主动聚焦已找到的链接，专门验证 Enter 导航。要测方向键移动，再写一条从输入框开始按 ArrowDown 的用例。

## 让失败更容易解释

- 输入一个不存在的词，断言出现空态，再按 Escape，检查焦点回到触发按钮。
- 单独开手机视口，先开菜单再关闭，再打开搜索。残留的遮罩会让按钮看得见却点不到。
- 在慢设备上，静态 HTML 可能先于事件绑定出现。交互控件应在就绪后启用，测试也不要依赖固定等待时间。

失败时用 `--trace on` 保留操作轨迹，先看失败那一步的 DOM 和焦点，再看网络。更多选择器与隔离建议见 [Playwright 测试实践](https://playwright.dev/docs/best-practices)。
