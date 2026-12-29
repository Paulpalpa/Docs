---
sidebar_label: HTTP 缓存
description: 用 Cache-Control、ETag 和 304 区分强缓存、协商缓存以及资源更新策略。
---

# HTTP 缓存与版本切换

上线后，刷新能看到新首页，之前打开的标签页却报错。先分清两件事，浏览器重新使用了哪份响应，服务器现在还提供哪些文件。

## 按资源的名字决定策略

| 资源 | 例子 | 一种可选的响应头 |
| --- | --- | --- |
| 内容会在原地址更新的入口 | `/index.html` | `Cache-Control: no-cache`，配合 ETag |
| 内容变化就改名的静态文件 | `/assets/editor.f0ac21.js` | `Cache-Control: public, max-age=31536000, immutable` |
| 不希望被存储的响应 | 一次性私有预览 | `Cache-Control: no-store` |

长缓存只适合公开、按内容版本化、从不覆盖的文件。本站的 `/img/fuji.webp` 是固定路径，直接换图时不能照搬第二行。`private` 可以限制共享缓存，仍允许浏览器自己的缓存。

## 304 省下了什么

```text
首次请求    GET /index.html
首次响应    200 OK，ETag 为 "r42"，附带 HTML
再次请求    GET /index.html，If-None-Match 为 "r42"
未变化      304 Not Modified，浏览器复用已保存的正文
已变化      200 OK，ETag 为 "r43"，附带新版 HTML
```

`no-cache` 允许存储，但复用前需要验证。304 节省了正文传输，仍有一次请求往返。新鲜的强缓存则可能直接从浏览器读取。

## 在网络面板里验证

先确认没有勾选 Disable cache。正常访问一次，再通过地址栏访问相同 URL。记录状态码、Size、Cache-Control、Age 与 ETag。然后再分别尝试普通刷新和强制刷新，浏览器可能为刷新附加额外的请求指令。

若前面还有 CDN，响应中的 Age 与供应商提供的命中标志能帮助判断是哪一层复用。若页面注册过 Service Worker，再检查它有没有单独拦截请求。

最后做一个容易被漏掉的测试，保留旧标签页直到新版本上线，第一次点击懒加载入口。见 [发布时为什么还要留旧文件](/blog/release-window) 和 [HTTP 缓存指南](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)。
