---
sidebar_label: React 副作用
description: 用 React 的渲染、用户事件和 Effect 清理分别处理派生数据、提交和订阅。
---

# React 中哪些工作该放进 Effect

一个结果页有三件小事。显示符合条件的记录，点按钮提交收藏，打开页面后监听浏览器后退。它们都和状态有关，但触发时间不同。

## 先问触发原因

| 工作 | 合适的位置 | 理由 |
| --- | --- | --- |
| 过滤列表、计算总价 | 渲染期间的纯计算 | 所有输入已经具备 |
| 收藏、导出、复制链接 | 事件处理函数 | 用户明确发出一次指令 |
| 同步地址、订阅外部对象 | Effect | 需要和组件外部的系统保持同步 |

把过滤结果再存进一份 state 会制造一个额外的同步问题。先写 `const visible = rows.filter(matches)`，测出计算昂贵时再考虑缓存。

## 一个订阅必须有对应的释放

```jsx
import { useEffect, useState } from 'react'

function useOnlineHint() {
  const [online, setOnline] = useState(null)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    update()
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return online
}
```

初始值用 `null` 表示还未取得浏览器信息。这样服务端输出和客户端第一次渲染可以一致，也不会在服务端访问 `window`。连接提示只能帮助解释现象，具体接口是否可达还得看请求结果。

## 为什么要把清理写在建立连接旁边

假如订阅的是随 `roomId` 改变的频道，把它列进依赖项，清理函数关闭本次建立的连接。这样切到下个频道时，旧订阅能和新订阅正确交接。

做一次手工验收。连续进入和离开页面三次，最后只发一条消息。若回调执行了四次，先核对订阅与取消是否使用同一个函数引用，再查是否有多个组件同时订阅。

[React 的 Effect 文档](https://react.dev/reference/react/useEffect) 解释了依赖变化、卸载以及开发模式下的额外检查。异步请求的清理还有一个细节，见 [旧结果为什么会回来](/blog/search-race)。
