---
sidebar_label: TypeScript 状态建模
description: 用可辨识联合、控制流收窄和 never 表达加载、空态、失败与成功。
---

# 用 TypeScript 表达互斥的页面状态

搜索页有 `loading`、`error` 和 `data` 三个字段。第二次请求刚开始，上次失败的横幅还在，新骨架屏已经出现了。三个字段都能单独更新，组合起来却不符合界面约定。

## 把允许的画面列出来

先选一个产品策略。输入新词后隐藏旧列表，成功但没有匹配项时单独展示空态。

```ts
type Row = { id: string; title: string }
type SearchState =
  | { kind: 'idle' }
  | { kind: 'loading'; query: string }
  | { kind: 'empty'; query: string }
  | { kind: 'ready'; query: string; rows: [Row, ...Row[]] }
  | { kind: 'failed'; query: string; message: string }

function resolved(query: string, rows: Row[]): SearchState {
  const [first, ...rest] = rows
  if (!first) return { kind: 'empty', query }
  return { kind: 'ready', query, rows: [first, ...rest] }
}
```

`ready` 明确需要至少一条记录。把 `{ kind: 'ready', query: 'X6', rows: [] }` 赋给该类型，编译器就能指出问题。

## 让漏掉的分支暴露出来

```ts
function caption(state: SearchState): string {
  switch (state.kind) {
    case 'idle': return '请输入关键词'
    case 'loading': return '正在查找 ' + state.query
    case 'empty': return '没有匹配内容'
    case 'ready': return '第一条是 ' + state.rows[0].title
    case 'failed': return state.message
    default: {
      const impossible: never = state
      return impossible
    }
  }
}
```

在开启 `strict` 的项目里加上 `refreshing` 分支，暂时不动 `caption`，运行 `tsc --noEmit`。这次错误会落在 `never` 那一行。产品改为「保留旧结果，同时显示刷新标识」时，就有了明确的修改位置。

## 类型能拦住什么

后端 JSON 在运行时进入系统，`as Row[]` 不会检查字段。先验证每一项的结构，再调用 `resolved`。即使数据合法，仍要检查它是否属于最新查询，见 [搜索请求竞态](/blog/search-race)。

参考 [TypeScript 控制流收窄和穷尽检查](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#exhaustiveness-checking)。
