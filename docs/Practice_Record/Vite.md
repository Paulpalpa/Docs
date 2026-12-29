---
sidebar_label: Vite 项目起步
description: 通过原生模块、开发服务器、base 和动态导入，理解 Vite 开发与构建的分工。
---

# 从一个 HTML 文件理解 Vite

先做个没有框架的两文件项目。这样报错时只有三个地方需要找，HTML 入口、JavaScript 模块和请求路径。

## 从入口出发

在空目录执行 `npm init -y`，再用 `npm install -D vite` 安装和本地 Node 版本相容的 Vite。下面的基础用法也可以在已有项目中复现。

```html
<!-- index.html -->
<!doctype html>
<html lang="zh-Hans">
  <meta charset="utf-8">
  <title>模块实验</title>
  <button id="load">读取配置</button>
  <output></output>
  <script type="module" src="/main.js"></script>
</html>
```

```js
// main.js
const output = document.querySelector('output')
document.querySelector('#load').onclick = () => {
  output.textContent = JSON.stringify({
    mode: import.meta.env.MODE,
    production: import.meta.env.PROD,
    endpoint: import.meta.env.VITE_API_URL,
  })
}
```

执行 `npx vite`，打开终端打印的地址。Network 面板里能看到 HTML 及模块请求。修改按钮文案，观察文件变化后浏览器如何更新。更新能否局限在某个组件取决于模块或框架提供的热更新边界。

## 构建改变了什么

执行 `npx vite build`，再查看 `dist/index.html`。原来的入口引用指向生成文件。用 `npx vite preview` 验证这份产物，不能用开发服务器的正常表现替代这一步。

把一块很少使用的功能移入 `details.js`，导出 `show` 函数，在点击处理函数中调用 `const { show } = await import('./details.js')`。清空缓存打开预览，在点击前后比较 Network。若同一模块已经被静态导入，拆分结果可能不同。

## 部署到子目录

应用实际挂在 `/console/` 时，可以用 `npx vite build --base=/console/`。检查入口里的资源 URL 是否也带该前缀。手写的绝对地址 `/logo.svg` 仍指向域名根，动态拼接时要考虑 `import.meta.env.BASE_URL`。前端路由的基路径也要一起对齐。

遇到「开发正常，部署后白屏」，先打开失败的 JS 请求。返回 HTML 通常意味着服务器回退或资源路径有误。若刚好发生在发布后，再读 [旧页面为什么找不到新资源](/blog/release-window)。

参考 [Vite 的入口约定](https://vite.dev/guide/#index-html-and-project-root) 和 [生产构建](https://vite.dev/guide/build)。接着用 [三次构建](/docs/Practice_Record/Vite-test) 分辨环境和压缩的差异。
