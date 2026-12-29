---
sidebar_label: WebSocket
description: 浏览器 WebSocket 的连接状态、消息格式、断线恢复、发送队列和重连边界。
---

# WebSocket 从连上到恢复

协作画布有两个不同的问题。拖动时，别人能不能立刻看到我的光标？掉线一分钟后，我能不能拿回丢失的编辑记录？前者关心延迟，后者需要应用层的持久化和恢复协议。

## 先决定要不要长连接

- 只在打开页面时查一次数据，用 [HTTP 请求](/docs/Web/fetch) 就够了。
- 服务端持续推送文本事件，客户端偶尔提交表单，可以评估 EventSource 配合 HTTP。
- 双方不断发送事件，如协作光标和画布操作，WebSocket 能在同一条连接上双向传输。

## 最小客户端

示例约定服务端通过 `/events` 接收 JSON 文本，并支持按序号补发消息。连接对象刚创建时处于 `CONNECTING`，等 `open` 事件后再发订阅请求。

```js
function connect(url, after, onMessage) {
  const socket = new WebSocket(url)
  socket.onopen = () => {
    socket.send(JSON.stringify({ type: 'subscribe', after }))
  }
  socket.onmessage = ({ data }) => {
    if (typeof data !== 'string') return
    let event
    try { event = JSON.parse(data) }
    catch { return }
    if (event && typeof event.type === 'string') onMessage(event)
  }
  socket.onclose = ({ code, reason }) => console.log('closed', code, reason)
  return {
    send(value) {
      if (socket.readyState !== WebSocket.OPEN) return false
      socket.send(JSON.stringify(value))
      return true
    },
    close() { socket.close(1000, 'leave') },
  }
}
```

`send` 返回成功只说明已交给浏览器，保存状态要等服务端确认。主动离开页面时释放连接，进入 `CLOSING` 或 `CLOSED` 后不再往里面写。

## 用一条缺失消息检验协议

假设本地已应用序号 41，重连后先收到 41，再收到 43。下面的约定要求同一份文档的序号连续。

1. 忽略已应用的 41，避免重复插入。
2. 暂存 43，从最后一次**已应用**的位置请求补发 42。
3. 依次应用 42、43。服务器没有完整历史时，改为读取带版本号的全量快照，随后只消费更新的事件。

短暂掉线可以退避重试，加入随机延迟并限制次数。主动离开、无权限或协议不兼容时停止重试。测试时同时打开两个标签页，在其中一个断网期间编辑另一个，再检查两端最终结果。

## 光标和编辑不能共用丢弃策略

发送速度比网络快时，观察 `bufferedAmount`。光标可以合并为最新位置，持久编辑要有独立队列、确认和容量上限。接收端也要限制积压，[浏览器 WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) 不提供自动接收背压。

下一步读 [订阅如何在组件卸载时解除](/docs/Base_Record/设计模式/observer)。
