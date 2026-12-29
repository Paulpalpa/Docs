---
sidebar_label: Webpack 模块图
description: 从 entry、模块依赖和 chunk 入手，串起 loader、插件、CSS 与资源输出路径。
---

# Webpack 5 怎样把模块变成文件

把一张图片放进 src 目录，构建后却没出现在 dist 里。排查时先沿依赖走一遍，谁引用了这张图，构建器又用什么规则处理它？

## 从入口走到资源

```mermaid
flowchart LR
  Entry[入口 main.js] --> Style[样式 theme.css]
  Style --> Icon[背景图 mark.svg]
  Entry --> Feature[动态导入 editor.js]
  Entry --> Initial[首屏脚本]
  Feature --> Async[异步脚本]
```

模块是图里的依赖单位，chunk 是构建时组织模块的单位，最终写到磁盘上的脚本、样式和图片是资源。三者之间没有简单的一一对应关系。

## 做一个能跑的最小项目

在独立空目录执行 `npm init -y`，安装 `npm install -D webpack@5 webpack-cli html-webpack-plugin style-loader css-loader`。按约定使用 `webpack.config.cjs`，避免项目模块格式影响配置文件。

```js
const path = require('node:path')
const HtmlWebpackPlugin = require('html-webpack-plugin')

module.exports = {
  mode: 'production',
  entry: './src/main.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash:8].js',
    assetModuleFilename: 'images/[name].[contenthash:8][ext]',
  },
  module: {
    rules: [
      { test: /\.css$/i, use: ['style-loader', 'css-loader'] },
      { test: /\.(svg|png)$/i, type: 'asset/resource' },
    ],
  },
  plugins: [new HtmlWebpackPlugin({ title: '模块图实验' })],
}
```

在 `src` 里放一张 `mark.svg`，再创建三个文件。

```js
// src/main.js
import './theme.css'
const button = document.createElement('button')
button.textContent = '打开编辑器'
button.onclick = async () => (await import('./editor.js')).open()
document.body.append(button)
```

```js
// src/editor.js
export function open() {
  document.title = '编辑器已加载'
}
```

```css
/* src/theme.css */
body { background: url('./mark.svg') no-repeat right top; }
```

运行 `npx webpack --config webpack.config.cjs`。`css-loader` 先解析样式里的依赖，`style-loader` 把样式注入页面。`asset/resource` 发出独立文件，HTML 插件负责生成带脚本引用的入口。需要独立 CSS 文件时，可把注入方式替换成提取插件，并检查实际加载顺序。

## 如何验证依赖关系

记录一次构建清单。去掉 CSS 里的图片引用，再输出到另一个空目录。若新清单里已没有 mark.svg，旧目录却仍有同名文件，说明那是上次留下的产物。不要用目录里「还在」的文件判断当前构建包含了什么。

早期配置常用 file-loader、url-loader。Webpack 5 的 [资源模块](https://webpack.js.org/guides/asset-modules/) 已覆盖常见用法，迁移时避免同一文件重复走两套规则。下一节看 [多页应用怎样分配入口](/docs/Base_Record/工程化/Webpack_01)。
