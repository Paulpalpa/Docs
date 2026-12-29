---
sidebar_label: Cloudflare 边缘渲染
description: 合并 ESR 原理与 Wrangler 实践，让静态资源和动态 HTML 共用一个入口，检查路由与缓存。
---

# Cloudflare Workers 的边缘渲染实验

博客文章在构建时就可以生成完整 HTML。若只想给一个预览页面动态显示语言信息，整站改成按请求渲染并不划算。下面让静态文件照常提供访问，只把一个路径交给 Worker。

## 三条请求路径

| 方式 | HTML 在哪里产生 | 主要等待什么 |
| --- | --- | --- |
| 静态生成 | 构建阶段 | 取回文件，若命中缓存可直接复用 |
| 源站 SSR | 请求到达源站后 | 到源站的网络与数据查询 |
| 边缘渲染 | 靠近访问者的运行环境 | 边缘处理及它依赖的远端数据 |

边缘代码若每次都串行访问远处的数据库，整体响应仍可能变慢。先记下取数据、渲染和返回各自的时间，再考虑迁移。

## 一个只在本地运行的例子

用独立目录准备 `public/index.html`，正文写「静态首页」。在根目录创建 `wrangler.jsonc`。以下配置使用模块 Worker 和静态资源绑定。旧版的 Workers Sites 配置和控制台截图不再适用这个实验。

```json
{
  "name": "notes-edge-demo",
  "main": "src/worker.js",
  "compatibility_date": "2025-04-01",
  "assets": {
    "directory": "./public",
    "binding": "ASSETS",
    "run_worker_first": true
  }
}
```

创建 `src/worker.js`，只在固定路由渲染 HTML。请求头仅用来选择两段预先写好的文案。

```js
export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== '/preview') return env.ASSETS.fetch(request)
    const language = request.headers.get('Accept-Language') || ''
    const zh = /^zh\b/i.test(language)
    const title = zh ? '笔记预览' : 'Notes preview'
    return new Response('<!doctype html><h1>' + title + '</h1>', {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
    })
  },
}
```

安装兼容本地 Node 版本的 Wrangler 4，在该目录运行 `npx wrangler dev`。访问终端给出的地址。以下假设端口是 8787。

```bash
curl -i http://localhost:8787/
curl -i -H "Accept-Language: zh-CN" http://localhost:8787/preview
curl -i -H "Accept-Language: en" http://localhost:8787/preview
```

第一条应返回静态文件，后两条分别返回中文和英文。这里只检查首个语言前缀，没有实现完整的语言优先级协商。

## 从实验回到博客

打开 `run_worker_first` 会让每个请求先进入 Worker。如果生产环境只有一条路径需要动态处理，可以按 [静态资源路由规则](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/) 缩小范围。配置参考 [资源绑定](https://developers.cloudflare.com/workers/static-assets/binding/)。

本例没有更改 DNS，也不需要发布。正式环境要缓存不同语言的结果时，先确定各层如何区分变体。最容易验证的做法是给不同语言独立 URL。配合 [HTTP 缓存](/docs/Delivery/http-cache) 一起检查。
