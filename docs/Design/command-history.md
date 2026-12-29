---
sidebar_label: 命令与撤销
description: 将移动节点建模成可逆命令，测试撤销、重做、分叉和历史容量。
---

# 命令模式与一份最小撤销栈

把节点从 10 拖到 80，鼠标可能触发几十次移动事件。用户按一次撤销，希望回到 10。先确定一次操作的边界，才能决定记录什么。

## 用前后值描述一件事

只考虑单人编辑、一维坐标的例子。状态是按节点 ID 索引的不可变对象。每个命令保存目标、起点和终点。

```js
function historyFor(initial, limit = 50) {
  let state = { ...initial }
  const past = []
  const future = []
  const apply = (id, x) => { state = { ...state, [id]: x } }
  return {
    read: () => ({ ...state }),
    move(id, to) {
      if (!Object.hasOwn(state, id) || !Number.isFinite(to)) throw Error('非法移动')
      const from = state[id]
      if (from === to) return
      past.push({ id, from, to })
      if (past.length > limit) past.shift()
      future.length = 0
      apply(id, to)
    },
    undo() {
      const cmd = past.pop()
      if (!cmd) return
      apply(cmd.id, cmd.from)
      future.push(cmd)
    },
    redo() {
      const cmd = future.pop()
      if (!cmd) return
      apply(cmd.id, cmd.to)
      past.push(cmd)
    },
  }
}
```

## 别忘记撤销后又改了一次

```js
const h = historyFor({ order: 10 })
h.move('order', 80)
h.undo()
console.assert(h.read().order === 10)
h.redo()
console.assert(h.read().order === 80)
h.undo()
h.move('order', 40)
h.redo()
console.assert(h.read().order === 40)
```

最后一次移动开启了新的历史分支，旧的 80 已经不属于当前时间线。注意原地点击没有改变坐标，也不该清空重做记录。

## 接入画布时的三个约定

- 拖动期间只更新预览，松手时提交一次移动。取消拖动恢复预览前的位置。
- 删除节点要一并记录关联边和端口。恢复时先恢复节点，再恢复引用它的边。
- 状态写回画布时区分「历史回放」和「用户输入」，避免一次撤销又产生一条新命令。

在 [撤销实验](/blog/undo) 中可以直接试这条时间线。多人并发时还要检查当前状态是否允许执行逆操作。
