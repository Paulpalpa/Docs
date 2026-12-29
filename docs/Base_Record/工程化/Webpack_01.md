---
sidebar_label: 多入口与调试
description: 为两个 HTML 页面选择各自的 chunk，排查重复执行、source map 和开发代理问题。
---

# Webpack 多页入口与来源映射

首页和关于页共享导航，却有完全不同的初始化代码。打开关于页时，首页脚本还在查找轮播容器。先检查浏览器收到的脚本清单，再决定要不要给每个模块加空值判断。

## 一页只挂需要的入口

沿用 [Webpack 5 实验项目](/docs/Base_Record/工程化/Webpack) 的依赖，创建 `src/home.js` 和 `src/about.js`，各自只打印自己的文件名。把以下配置存为 `webpack.pages.cjs`。

```js
const path = require('node:path')
const HtmlWebpackPlugin = require('html-webpack-plugin')

module.exports = (_env, argv) => {
  const dev = argv.mode === 'development'
  const pages = ['home', 'about']
  return {
    entry: Object.fromEntries(pages.map(key => [key, './src/' + key + '.js'])),
    output: {
      path: path.resolve(__dirname, 'dist-pages'),
      filename: '[name].[contenthash:8].js',
    },
    devtool: dev ? 'eval-cheap-module-source-map' : false,
    plugins: pages.map(key => new HtmlWebpackPlugin({
      title: key,
      filename: key + '.html',
      chunks: [key],
    })),
  }
}
```

```bash
npx webpack --config webpack.pages.cjs --mode development
npx webpack --config webpack.pages.cjs --mode production
```

两个命令写入同一目录，第二次会更新 HTML。先记录第一次的结果再比较，或分别指定 `--output-path`。验收以每个 HTML 的实际引用为准。公共运行时或共享模块被提取之后，一页可能合法地加载多个脚本。

## 分清几种「找不到」

| 现象 | 第一处检查 |
| --- | --- |
| 构建时找不到模块 | import 路径、大小写、`resolve.alias` 与扩展名 |
| HTML 正常，异步 JS 返回 404 | `output.publicPath` 和文件部署位置 |
| 浏览器堆栈只有压缩代码 | 构建是否生成与该版本对应的 source map |
| 只有开发请求成功 | 开发服务器是否代理了 API，正式环境有没有同等路由 |

[devtool](https://webpack.js.org/configuration/devtool/) 决定源码映射方式。需要在错误平台还原堆栈时，可用 `hidden-source-map` 生成映射并单独上传。隐藏脚本中的引用不会阻止服务器直接提供 map 文件，发布清单也要排除它们。

## 留一个最小回归检查

打开 home.html，再打开 about.html，每次清空控制台观察初始化次数。随后让两个入口都导入一个公共工具，重新构建，确认两页依然各自只执行自己的初始化。最后断开开发代理，到 [Nginx 路由](/docs/Base_Record/工程化/NginxCinfig) 一节检查真实请求落点。
