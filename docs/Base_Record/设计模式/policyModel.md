---
sidebar_label: 策略模式
description: 把价格计算从多重分支拆成策略表，用整数分、阈值样例和未知类型测试保护规则。
---

# 四种促销价，怎样写成可测的策略

先把活动规则放到一起。这个例子中每次只选择一个活动，金额按分计，折扣出现半分时向上取整。

| 标签 | 不到门槛 | 达到门槛 |
| --- | --- | --- |
| pre 预售 | 九折 | 满 100 元减 20 元 |
| onSale 大促 | 八折 | 满 100 元减 30 元 |
| back 返场 | 原价 | 满 200 元减 50 元 |
| fresh 尝鲜 | 半价 | 无额外门槛 |

## 把分发和计价分开

```js
const rules = new Map([
  ['pre', n => n >= 10000 ? n - 2000 : Math.round(n * 9 / 10)],
  ['onSale', n => n >= 10000 ? n - 3000 : Math.round(n * 8 / 10)],
  ['back', n => n >= 20000 ? n - 5000 : n],
  ['fresh', n => Math.round(n / 2)],
])

function price(tag, cents) {
  if (!Number.isSafeInteger(cents) || cents < 0) {
    throw new RangeError('金额必须是非负整数分')
  }
  const calculate = rules.get(tag)
  if (!calculate) throw new RangeError('未知活动')
  return calculate(cents)
}
```

原来每次增加活动都要在长分支里找位置。现在入口只负责检查输入、找到策略和调用，改动可以局限在一条规则及其测试中。

## 刻意选在价格跳变处测试

```js
for (const [tag, input, expected] of [
  ['pre', 9999, 8999],
  ['pre', 10000, 8000],
  ['onSale', 10000, 7000],
  ['back', 19999, 19999],
  ['back', 20000, 15000],
  ['fresh', 1, 1],
]) {
  console.assert(price(tag, input) === expected, tag, input)
}
```

9999 分变成 10000 分，预售实付反而少了 999 分。这个突变符合题设，却值得让产品确认。测试也能帮你发现这种业务问题。

若需求改成「先打折，再用券，然后比较会员价」，还得定义计算顺序、每步舍入和互斥规则。此时保留单个策略作为纯函数，把组合过程放到单独的结算流程里。

对照 [工厂模式](/docs/Base_Record/设计模式/factory)，一个负责创建对象，一个负责选择行为。
