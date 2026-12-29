---
sidebar_label: 工厂模式
description: 以服务和数据库节点为例，对比简单工厂、工厂方法与抽象工厂，避免共享可变默认值。
---

# 工厂模式怎样约束节点的创建

从左侧拖出一个「服务」，通过快捷键复制一个「服务」，再从 AI 提案里新建一个「服务」。如果三处各写一次初始化逻辑，增加端口规则时很容易落掉一个入口。

## 从一个创建函数开始

```js
const defaults = new Map([
  ['Service', () => ({ width: 140, ports: ['in', 'out'] })],
  ['Database', () => ({ width: 112, ports: ['write'] })],
])

function createNode(kind, name, nextId) {
  const init = defaults.get(kind)
  if (!init) throw new RangeError('未知节点类型 ' + kind)
  if (!name.trim()) throw new Error('名称不能为空')
  return { id: nextId(), kind, name: name.trim(), ...init() }
}

let seq = 0
const next = () => 'node-' + ++seq
const a = createNode('Service', '订单', next)
const b = createNode('Service', '支付', next)
a.ports.push('callback')
console.assert(b.ports.length === 2 && a.id !== b.id)
```

`defaults` 里存函数，每次都创建独立数组。浅拷贝一个包含数组的模板，只会复制数组引用。给一个节点增加端口，另一个也变了，排查时先看这里。

## 创建与恢复要分开

新建时分配 ID，导入保存过的图时保留 ID。导入路径先检查重复、未知类型和端口合法性。若恢复时再生成一遍 ID，旧边就找不到端点了。复制一组节点时则需要一张新旧 ID 对照表，用来重写组内连线。

## 三种「工厂」分别解决什么

| 形式 | 决定在哪里创建 | 适用场景 |
| --- | --- | --- |
| 简单工厂 | 一个函数根据参数选择实现 | 上面的节点模板 |
| 工厂方法 | 父类定义流程，子类决定具体产品 | 同一套导入步骤，不同导入器创建不同文档 |
| 抽象工厂 | 同一个接口成套创建相关产品 | 编辑模式和只读模式分别提供配套的节点、连线与工具栏 |

以前用手机的操作系统与硬件配套举例，关键也是「一整套要彼此兼容」。若业务变化只涉及一种算法的切换，优先考虑 [策略函数](/docs/Base_Record/设计模式/policyModel)。
