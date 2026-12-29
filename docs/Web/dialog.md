---
sidebar_label: 对话框与焦点
description: 用原生 dialog、showModal 和键盘测试检查焦点、关闭、输入法与无结果状态。
---

# 一个搜索弹窗的键盘路径

把鼠标放到一边，从首页开始找一篇笔记。打开、输入、选中、退出，这四步里任何一步卡住，搜索功能都算没做完。

## 先用原生控件搭骨架

把下面的片段放到普通 HTML 页面里。触发器保留在弹窗外面，输入框有明确的名称。

```html
<button id="open-search">搜索笔记</button>
<dialog id="search" aria-labelledby="search-title">
  <h2 id="search-title">搜索笔记</h2>
  <label>关键词 <input type="search" autofocus></label>
  <p role="status">输入标题的一部分试试</p>
  <button id="close-search">关闭</button>
</dialog>
<script>
  const trigger = document.querySelector('#open-search')
  const panel = document.querySelector('#search')
  trigger.onclick = () => panel.showModal()
  document.querySelector('#close-search').onclick = () => panel.close()
  panel.onclose = () => trigger.focus()
</script>
```

[showModal()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/showModal) 把对话框放到顶层，并让同一文档的其余区域暂时无法交互。给普通 div 加一层遮罩，键盘仍可能走到背后的链接。

## 接入搜索结果

结果如果通向另一页，直接使用链接。Tab 能逐项到达，Enter 可以访问。上下键只是额外的捷径。给结果数加 `role="status"`，方便辅助技术感知从「找到 3 条」变成「没有结果」。

中文输入法还在选词时，Enter 应先交给输入法。处理原生键盘事件可以检查 `event.isComposing`，React 事件可读取 `event.nativeEvent.isComposing`。只在输入框里处理「打开首条结果」，避免用户已经聚焦第二条时又被送回第一条。

## 三次关闭，三个落点

1. 按 Escape 放弃搜索，焦点回到触发按钮或打开前的控件。
2. 选择结果进入文章，让新页面接管焦点。旧页面的按钮可能已经卸载。
3. 搜索没有匹配项，焦点留在输入框，能立即改词。

本站搜索可以用这组步骤验收。再看 [如何把键盘路径写成自动化测试](/docs/Engineering/playwright)。
