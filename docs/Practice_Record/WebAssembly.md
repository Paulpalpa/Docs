---
sidebar_label: WebAssembly
description: 把 WAT 编译成 Wasm，检查 MIME、模块导出和 JavaScript 调用成本。
---

# 从一个加法函数认识 WebAssembly

最早的实验用递归斐波那契比较速度。一次短跑很容易把编译、预热、算法和调用成本混在一起。先把题目缩小，确认浏览器究竟加载了什么。

## 一份只有一个导出的模块

WebAssembly 是一种可移植的低层指令格式。WAT 是它的可读文本表示。下面的模块接受两个 32 位整数，返回相加的结果。

```text
(module
  (func (export "add") (param i32 i32) (result i32)
    local.get 0
    local.get 1
    i32.add))
```

保存为 `add.wat`，安装 [WABT](https://github.com/WebAssembly/wabt) 后运行 `wat2wasm add.wat -o add.wasm`。也可以在独立的 npm 实验项目里安装 `wabt`，用 `npx wat2wasm add.wat -o add.wasm` 调用本地工具。

## 从浏览器调用

把 add.wasm 放到静态服务的根目录，在该站点的浏览器控制台执行。

```js
const response = await fetch('/add.wasm')
if (!response.ok) throw Error('HTTP ' + response.status)
const { instance } = await WebAssembly.instantiateStreaming(response)
const { add } = instance.exports
console.assert(add(19, 23) === 42)
console.assert(add(2147483647, 1) === -2147483648)
```

第二个断言展示了 32 位整数的环绕行为。若同一组输入拿去和 JavaScript 的普通数值加法比较，先统一数值范围。

[流式实例化](https://developer.mozilla.org/en-US/docs/WebAssembly/Reference/JavaScript_interface/instantiateStreaming_static) 要求服务器返回 `application/wasm`。遇到 TypeError，先检查状态码和 Content-Type。有些静态服务会把不存在的地址回退到 HTML 首页，即使状态码是 200，读到的也不是模块。

## 怎样重做性能实验

| 实验 | 单独记录 | 容易混入的因素 |
| --- | --- | --- |
| 首次运行 | 下载、编译、实例化、第一次调用 | 缓存与连接建立 |
| 热调用 | 相同算法、相同输入下多批次耗时 | 预热、计时精度 |
| 真实任务 | 数据准备到结果展示的总时间 | 内存复制、跨边界调用频率 |

可以把 10 万次单个元素调用改成一次传入整块数据的实验，分别记录拷贝和计算。若最终任务是处理大图，还要算上结果回传与渲染时间。并行度很高的工作可进一步比较 [WebGPU 的计算和绘制路径](/docs/Practice_Record/web-gpu)。
