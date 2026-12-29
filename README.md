# Paul 的前端小站

用 Docusaurus 2 构建的个人博客。技术文章放在 `blog/`，按主题整理的笔记放在 `docs/`，独立页面放在 `src/pages/`。原始模板示例保存在各自的 `_examples/` 中，不参与构建。

## 本地开发

本次验证使用 Node.js 18 和 Yarn Classic。安装依赖前请确认本机能访问项目 `.npmrc` 和 `yarn.lock` 中的包源。

```shell
yarn install --frozen-lockfile
yarn start
```

## 新增文章

在 `blog/` 新建 `YYYY-MM-DD-my-article.mdx`。以下是文章头部示例。

```md
---
title: 我的文章
slug: my-article
description: 用一两句话写清文章解决的问题。
tags: [AI 应用]
image: /img/ai.webp
---

一段引言。

<!--truncate-->

## 第一节
```

- 文件名中的日期决定排序，也可以在头部显式提供 `date`。保持 `slug` 不变，旧链接就能继续使用。
- 封面放在 `static/img/`，建议宽高比约为 2.2 比 1。省略 `image` 时使用首页山景。
- 首页自动展示最近三篇文章。文章列表、标签筛选和搜索索引都读取构建结果。搜索覆盖标题、摘要和标签。
- 顶层的 Mermaid 代码块以 `flowchart` 开始时，构建会生成可横向滚动的图，并保留折叠源码。
- 图编辑交互放在 `src/components/GraphExamples/`，请求和撤销实验放在 `src/components/ReadingLabs/`。依赖浏览器环境的代码应在挂载后加载，确保服务端也能渲染正文。

## 整理笔记

1. 在 `docs/` 写 Markdown 笔记，用一级标题作为全文标题，头部的 `sidebar_label` 用作短标题，`description` 用一句话说明能解决的问题。
2. 在 `topics.js` 对应专题的 `items` 里加入文档 ID，例如 `Web/fetch`。顺序决定专题内的阅读路线。保留旧路径可以让读者收藏的链接继续有效。
3. 首页专题、笔记索引、侧栏和搜索共用这份目录。跨专题的小项目路线在 `docs/intro.md` 中编辑。

## 构建与预览

发布前用正式域名设置 `SITE_URL`，以便生成正确的规范链接、站点地图和订阅源。未提供时默认使用 `http://localhost:3000`。以下是 PowerShell 示例。

```powershell
$env:SITE_URL = 'https://example.com'
yarn build
yarn serve
```

站点默认部署在域名根目录。将 `build/` 的内容上传到静态托管服务即可。
