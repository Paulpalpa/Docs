---
sidebar_label: 单例的边界
description: 比较模块单例、按编辑器创建的实例与 WeakMap 注册表，处理销毁后重建。
---

# 单例到底应该只有一份到哪里

早期做流程图时，整个页面只放一张图，直接共享一个 graph 用起来很方便。现在把「修改前」和「修改后」并排显示，右侧的撤销按钮该操作哪一张？

## 先给「唯一」加上范围

| 共享的东西 | 合理的范围 | 错放范围的后果 |
| --- | --- | --- |
| 只读的节点类型表 | 同一模块实例 | 表里若放了可变对象，不同画布可能互相影响 |
| 选区、撤销栈 | 每张画布 | 切换标签后撤销到别的文档 |
| 服务端页面的用户信息 | 每个请求 | 不同请求可能读到彼此的数据 |

一个模块顶层的变量只在同一份模块实例内共享。不同标签页、不同打包副本都有可能得到各自的实例。

## 确实需要复用时，按容器索引

```js
function canvasRegistry(create) {
  const instances = new WeakMap()
  return {
    get(element) {
      if (!instances.has(element)) instances.set(element, create(element))
      return instances.get(element)
    },
    release(element) {
      if (!instances.has(element)) return
      const instance = instances.get(element)
      instances.delete(element)
      instance.dispose()
    },
  }
}

const registry = canvasRegistry(() => ({ dispose() {} }))
const left = {}, right = {}
const original = registry.get(left)
console.assert(original === registry.get(left))
console.assert(original !== registry.get(right))
registry.release(left)
console.assert(original !== registry.get(left))
```

WeakMap 让注册表不会只因持有键而强行保留容器。事件监听、计时器和 GPU 资源仍需主动释放。这里约定容器有一个明确的所有者，由它决定何时 release。多个独立持有者共享时，需要重新定义销毁协议。

## 更简单的选择

如果只有一个组件会创建画布，在挂载时创建，在清理函数里销毁，引用通过参数传给子组件就好。再开一个相同组件验证两边能否独立操作，是判断作用域最直接的测试。

回到 [X6 的事件与清理](/docs/Base_Record/图形化/X6)，检查监听器是不是也跟着实例走了。
