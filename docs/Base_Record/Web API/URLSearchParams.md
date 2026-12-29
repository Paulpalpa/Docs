---
sidebar_label: 读写 URL 参数
description: 用 URLSearchParams 处理重复参数、加号、分页和浏览器后退，生成可以分享的筛选链接。
---

# 用 URL 保存一页搜索结果

把搜索页地址发给同事，对方打开后却看到了第一页。查这个问题，先把地址贴到一个新窗口。如果搜索词、标签和页码有一项恢复不出来，页面就还依赖着原窗口里的状态。

## 一把读出全部参数

试着解析 `?q=C%2B%2B&tag=web&tag=ai&page=3`。用 `split('&')` 分段之后还要处理转义、重复键和值里的等号。浏览器已经提供了这组操作。

```js
const url = new URL('/search?q=C%2B%2B&tag=web&tag=ai&page=3', 'https://example.org')
const params = url.searchParams
console.log(params.get('q'))       // C++
console.log(params.getAll('tag'))  // ['web', 'ai']
console.log(params.get('sort'))    // null
```

`get` 只取第一个值。把参数直接交给 `Object.fromEntries` 则只留下最后一个同名键。多选标签在这两种写法里都会丢数据。

## 把输入约束放在入口

页码用从 1 开始的十进制正整数。这里约定不接受前导零，过大或无法识别的数字都回到第一页。

```js
function readPage(params) {
  const raw = params.get('page') ?? ''
  const n = Number(raw)
  return /^[1-9]\d*$/.test(raw) && Number.isSafeInteger(n) ? n : 1
}

function changeQuery(address, query, tags) {
  const url = new URL(address)
  const p = url.searchParams
  if (query.trim()) p.set('q', query.trim())
  else p.delete('q')
  p.delete('tag')
  for (const tag of new Set(tags)) p.append('tag', tag)
  p.delete('page')
  return url
}
```

换关键词时重置分页，否则上一轮的第 8 页可能在新结果里根本不存在。保留 URL 原有的路径、其他参数和片段，方便页面上别的控件继续使用。

## 复制地址和后退是两种测试

- 输入过程可以用 `history.replaceState` 替换当前记录。点「搜索」明确提交时，可以用 `pushState` 新建一条记录。
- 这两个 API 本身不会触发 `popstate`。提交后主动同步界面，浏览器前进、后退时再从地址读取。使用路由框架时优先走框架的导航入口。
- 用无痕窗口粘贴链接，再测试「新搜索 → 下一页 → 后退」。前者查初始化，后者查历史记录。

特别试一次 `C++`。直接拼接 `?q=C++` 会得到两个空格，用 `params.set('q', 'C++')` 会正确转义。参考 [URLSearchParams 编码规则](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams#preserving_plus_signs)。

继续看 [筛选条件改变后，旧请求该怎么办](/docs/Web/fetch)。
