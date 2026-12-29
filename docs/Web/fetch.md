---
sidebar_label: 请求与取消
description: 区分 HTTP 状态、网络错误和主动取消，为搜索页实现可复用的请求函数。
---

# Fetch 的失败、取消与超时

页面显示「网络错误」，Network 面板里却能看到完整的 404 响应。两者同时出现，通常是界面把几种失败都塞进了同一个提示。

## 先看失败发生在哪一步

| 观察到的状态 | 应用能做的判断 |
| --- | --- |
| `fetch` 拒绝 | 请求没有正常拿到可用响应，可能是网络、跨域限制或取消 |
| `response.ok` 为假 | 已有响应，查看状态码和服务端约定 |
| `response.json()` 拒绝 | 响应体无法按 JSON 读取，检查空内容、HTML 错页或中途取消 |
| 字段类型不符 | 传输完成，接口数据不符合调用约定 |

## 超时要覆盖响应体读取

把定时器放到 `finally` 清理。留意 `return await`，如果直接返回读响应体的 Promise，函数会先执行清理，慢速下载就逃出了超时范围。

```js
async function search(query, signal, timeoutMs = 5000) {
  const timer = AbortSignal.timeout(timeoutMs)
  const combined = AbortSignal.any([signal, timer])
  const params = new URLSearchParams({ q: query })
  const response = await fetch('/api/search?' + params, { signal: combined })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  const data = await response.json()
  if (!Array.isArray(data.items)) throw new Error('缺少 items 数组')
  return data.items
}
```

这里直接组合两个信号，浏览器负责计时。需要支持没有 `AbortSignal.any` 的环境时，可以用下面的写法给一次独立请求设置超时。

```js
async function timedJSON(url, ms) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error('HTTP ' + response.status)
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}
```

## 谁应该看到错误

切换关键词主动取消时，新请求已经接管界面，旧请求可以直接退出。等待超时时，当前用户仍想要结果，要提供重试。取消请求不能保证服务端撤销已发生的写入，提交订单等操作需要单独的业务确认机制。

本节约定成功响应一定包含 JSON。若接口允许 `204 No Content`，先约定它是空列表还是另一个业务状态，避免把它送去解析。

对照 [Fetch 使用说明](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) 和 [信号组合](https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static)，再到 [请求竞态实验](/blog/search-race) 看为什么取消之外还要检查结果归属。
