---
sidebar_label: Git 日常协作
description: 从工作区、暂存区、HEAD 到分支合并、stash、revert 和从标签修复线上问题。
---

# Git 日常协作与误操作恢复

改了一处文案，也顺手调了 CSS。现在只想提交文案。此时最有用的问题是「下一次提交里到底有什么」？

## 三个位置，三种比较

| 命令 | 比较对象 | 什么时候用 |
| --- | --- | --- |
| `git diff` | 工作区与暂存区 | 看还有哪些已跟踪文件的改动没选中 |
| `git diff --staged` | 暂存区与 HEAD | 提交前逐行检查 |
| `git diff HEAD` | 工作区与当前提交 | 查看已跟踪文件的整体差异 |

先看 `git status --short`，未跟踪文件不会自动出现在这些差异里。HEAD 通常指向当前分支，检出具体提交时也可能处于分离状态。

## 一次只提交一件事

在已有提交的仓库里，新建一个分支，改两段相隔较远的文字，再练习按块选择。

```bash
git switch -c docs/search
git status --short
git add -p README.md
git diff --staged
git commit -m "docs: explain keyboard search"
git log --oneline --decorate -5
```

`git add` 记录当下的内容。暂存之后又改了一次，新的改动需要再次选择。选错了，用 `git restore --staged -- README.md` 取消暂存，磁盘上的编辑还在。

## 和别人交换提交

1. 用 `git remote -v` 核对仓库，`git fetch origin` 更新远程跟踪引用。通过 `git branch -vv` 确认上游，主分支名称以实际项目为准。
2. 用 `git log --graph --oneline --decorate --all -20` 看分叉。merge 保留两侧历史，rebase 会重放提交并改变提交 ID。在共享分支上改写历史前先和协作者协调。
3. 需要共享当前分支时，`git push -u origin HEAD` 建立跟踪。发生冲突先看 `git status`，解决后暂存，再执行当前操作对应的 `--continue`。

## 四种容易混淆的恢复

| 情况 | 操作与检查 |
| --- | --- |
| 临时切换任务 | `git stash push -u -m "search draft"`，回来先 `git stash list`，用 `git stash apply` 恢复并保留备份 |
| 找不到曾经的提交 | `git reflog` 查本地引用移动记录，先 `git show` 确认，再用 `git branch rescue <提交号>` 保住提交 |
| 已共享的普通提交有误 | `git revert <提交号>` 新建反向提交，检查后再推送 |
| 旧版本紧急修复 | `git switch -c hotfix/0.23.1 v0.23.0`，修复并测试，再把修复合回开发线，或用 `git cherry-pick <修复提交>` 移植 |

reflog 记录引用的变化，不能恢复从未进入对象库的任意文本。单独执行 `git restore -- README.md` 会用暂存区版本覆盖工作区，和取消暂存的效果不同。参考 [Git restore](https://git-scm.com/docs/git-restore) 与 [Git revert](https://git-scm.com/docs/git-revert)。

提交之后的下一步是 [确认同一份源码会生成什么](/docs/Practice_Record/Vite-test)。
