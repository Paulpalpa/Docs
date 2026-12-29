---
sidebar_label: WebGPU
description: 检查 GPU 适配器和设备，配置 canvas 并提交一次清屏命令，处理不可用和设备丢失。
---

# WebGPU 从能力检测到第一帧

画三角形前，先让画布变成指定的蓝色。这个实验能单独验证适配器、设备、画布格式和命令提交。第一次就把纹理、顶点数据和着色器全部接进来，黑屏后很难判断错在哪里。

## 先准备降级路径

在本地开发服务器或 HTTPS 页面放置 `<canvas id="gpu" width="480" height="240"></canvas>`，旁边准备 `<p id="status"></p>`。在模块脚本中执行以下代码。

```js
async function paint(canvas, status) {
  if (!navigator.gpu) return '当前环境没有 WebGPU'
  const adapter = await navigator.gpu.requestAdapter()
  if (!adapter) return '没有可用的适配器'
  const context = canvas.getContext('webgpu')
  if (!context) return '无法创建 WebGPU 画布'

  const device = await adapter.requestDevice()
  device.lost.then(info => {
    status.textContent = '设备已失效，需重建资源或切换静态图。' + info.message
  })
  context.configure({
    device,
    format: navigator.gpu.getPreferredCanvasFormat(),
  })

  const encoder = device.createCommandEncoder()
  const pass = encoder.beginRenderPass({
    colorAttachments: [{
      view: context.getCurrentTexture().createView(),
      clearValue: { r: 0.04, g: 0.18, b: 0.55, a: 1 },
      loadOp: 'clear',
      storeOp: 'store',
    }],
  })
  pass.end()
  device.queue.submit([encoder.finish()])
  return '已提交清屏命令'
}

const status = document.querySelector('#status')
paint(document.querySelector('#gpu'), status)
  .then(message => { status.textContent = message })
  .catch(error => { status.textContent = error.message })
```

浏览器暴露了接口，[requestAdapter](https://developer.mozilla.org/en-US/docs/Web/API/GPU/requestAdapter) 仍可能返回空。命令提交成功也不等于已经显示在屏幕上，实际检查画布颜色，再看控制台有没有校验信息。

## 画三角形还缺什么

清屏使用附件的加载操作，不需要绘制管线。要画三角形，再加以下几项。

1. 通过 `createShaderModule` 创建 WGSL 模块。在 `@vertex` 入口返回带 `@builtin(position)` 的裁剪空间坐标，`@fragment` 返回目标颜色。
2. 创建渲染管线，配置 `vertex`、`fragment` 和 `primitive`，颜色目标格式要和画布一致。
3. 在 `pass.end()` 前绑定管线并调用 `pass.draw(3)`。每一帧重新取当前纹理视图。

## 性能问题先分清在测什么

`performance.now()` 包围 `queue.submit` 测到的主要是 CPU 提交过程。要研究 GPU 执行时间，先看设备支持的特性，再决定是否使用时间戳查询。把像素比、分辨率、硬件和回读次数写进记录，避免把某张显卡的结果当成通用速度。

[设备丢失](https://developer.mozilla.org/en-US/docs/Web/API/GPUDevice/lost) 后，原设备创建的资源需要重建。静态博客可以直接回退为图片。管线语法可以对照 [WGSL 规范](https://www.w3.org/TR/WGSL/)。
