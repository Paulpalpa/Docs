---
sidebar_label: 图模型与本体
description: 区分类、实例和关系，设计稳定 ID、方向、端口引用和导入校验。
---

# 从本体词表到编辑器数据模型

画架构图时，先问一句「支付服务维护时，哪些调用方需要通知？」如果图里只有一条无名的线，靠看图也许能猜出来，程序却不知道该往哪边走。

## 用词表约定含义

| 关系 | 起点 | 终点 | 画线的含义 |
| --- | --- | --- | --- |
| calls | Service | Service | 调用方主动发起请求 |
| writes | Service | Database | 服务向存储写入数据 |

这是本例采用的业务约定。服务、数据库是类，订单服务和支付服务是实例。领域本体还可以描述类层级、属性与推理规则，下面只取编辑器眼下需要的一小部分。

## 一条线至少有三个身份问题

- **指向谁**。用稳定 ID，例如 `order` 和 `payment`。显示名称可改，不适合作为引用。
- **表达什么**。用 `relation` 表达业务含义。实线、颜色和折点属于视图。
- **怎样区分两条线**。只看服务依赖时，起点、关系、终点的组合可以唯一。需要区分退款和支付请求时，还要纳入接口或端口 ID。

## 用查询反推存储

```js
const edges = [
  { source: 'order', relation: 'calls', target: 'payment' },
  { source: 'order', relation: 'writes', target: 'ordersDb' },
  { source: 'gateway', relation: 'calls', target: 'order' },
]

function directCallers(id) {
  return [...new Set(edges
    .filter(e => e.relation === 'calls' && e.target === id)
    .map(e => e.source))]
}
console.assert(directCallers('payment').join() === 'order')
console.assert(directCallers('ordersDb').length === 0)
```

网关间接依赖支付，不应出现在第一条查询里。再加一条支付回调订单的边，查询仍应按方向返回。若扩展到任意跳数，需要记录访问过的节点，避免在回调形成的环中无限遍历。

## 导入前的四步

先按 ID 建索引并拒绝重复，再验证边的两端存在，之后检查关系类型和端口归属，最后恢复布局。缺少位置可以重新排版，缺少节点则要报告具体的引用错误。

如果模型要跨系统共享，接着读 [本体、RDF 和 SHACL 的可运行例子](/blog/ontology)。要把模型接到画布，先看 [如何选择图编辑库](/docs/Practice_Record/architecture-diagram-library-selection-report)。
