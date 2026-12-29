---
sidebar_label: 观察者与发布订阅
description: 实现支持 on、once 和取消订阅的 JavaScript 事件中心，验证重复注册和重入行为。
---

# 观察者、发布订阅与取消监听

节点被选中时，属性面板要刷新，右下角的计数也要跟着变。让节点逐个调用面板方法，很快就会遇到一个麻烦。关闭某个面板之后，谁还记得撤掉那次通知？

## 先约定通知语义

观察者模式中，被观察的对象可以直接维护观察者列表。发布订阅通常通过一个中间通道传递事件，发布者只关心事件名和载荷。下面做一个局限在单个编辑器里的同步通道。

```js
function createBus() {
  const topics = new Map()
  function on(name, fn) {
    const group = topics.get(name) ?? new Set()
    topics.set(name, group)
    const entry = { fn }
    group.add(entry)
    return () => {
      if (!group.delete(entry)) return
      if (group.size === 0) topics.delete(name)
    }
  }
  function emit(name, value) {
    const group = topics.get(name)
    if (!group) return
    for (const entry of [...group]) {
      if (group.has(entry)) entry.fn(value)
    }
  }
  function once(name, fn) {
    const off = on(name, value => {
      off()
      fn(value)
    })
    return off
  }
  return { on, emit, once }
}
```

每次注册都创建独立条目。即使两次传入同一个回调，各自的取消函数也只影响对应的注册。遍历时用快照，派发中新增的监听器等下一次，已被取消的条目则跳过。

## 为什么 once 要先取消

```js
const bus = createBus()
let hits = 0
bus.once('select', () => {
  hits++
  bus.emit('select', 'nested')
})
bus.emit('select', 'order')
console.assert(hits === 1)
```

把 `off()` 挪到回调后面，嵌套的同名通知又会找到自己。另一个值得测的情况是连续调用两次 `off`，不应影响后来重新注册的监听器。

## 哪些场景别用通道

这里的监听器同步运行，抛错会中断后续通知，也没有保存历史。需要知道保存是否成功时，直接等待保存函数的返回值。想知道当前选中了谁，读状态即可，晚挂载的组件很可能已经错过事件。

组件卸载时调用取消函数。如何把注册和清理放到同一个位置，见 [React 副作用](/docs/Web/react-effects)。
