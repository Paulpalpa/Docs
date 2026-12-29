---
sidebar_label: 构建产物对比
description: 用三个独立输出目录验证 mode、NODE_ENV、环境变量与压缩的关系。
---

# Vite 构建对照实验

开发环境的接口地址进了正式包，先别猜是压缩器出了问题。把「读取哪份配置」与「是否压缩代码」分开，一轮实验只改一件事。

## 准备两份配置

沿用 [两个文件的 Vite 示例](/docs/Practice_Record/Vite)，在项目根目录新建两个文件。

```text
# .env.production
VITE_API_URL=https://api.example.org
```

```text
# .env.development
VITE_API_URL=http://localhost:4000
```

先确认命令行没有预设 `NODE_ENV` 和 `VITE_API_URL`，再检查本地覆盖文件。已存在的进程环境变量会影响实验。以 `VITE_` 开头并在客户端引用的值会进入构建结果，不能放私密凭据。

## 用同一份源码构建三次

在独立实验目录操作。输出目录由构建工具管理，里面不要混放手写文件。

```bash
npx vite build --outDir dist-prod
npx vite build --mode development --outDir dist-mode
npx vite build --mode development --minify false --outDir dist-readable
```

| 目录 | MODE | PROD | API 地址 | 压缩 |
| --- | --- | --- | --- | --- |
| dist-prod | production | true | api.example.org | 使用构建默认值 |
| dist-mode | development | true | localhost:4000 | 使用构建默认值 |
| dist-readable | development | true | localhost:4000 | 显式关闭 |

这里假定没有额外插件和配置干预。`--mode development` 选择开发模式的环境文件，`vite build` 仍然在执行构建。`NODE_ENV` 会影响 `PROD` 和 `DEV`，不能仅凭 MODE 判断。

## 验收三份产物

分别执行 `npx vite preview --outDir dist-prod`，再把目录换成另外两个。点击「读取配置」确认按钮实际显示的值。比较第二、三组时，观察 JS 是否便于阅读，不能只比较文件名中的散列值。

还可以保存下面的脚本为 `sizes.mjs`，用 `node sizes.mjs` 统计示例中入口目录的 JS 文件。磁盘字节数和 gzip 后的大小是两个不同指标。

```js
import { readdirSync, readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

for (const dir of ['dist-prod', 'dist-mode', 'dist-readable']) {
  for (const name of readdirSync(dir + '/assets')) {
    if (!name.endsWith('.js')) continue
    const bytes = readFileSync(dir + '/assets/' + name)
    console.log(dir, name, bytes.length, gzipSync(bytes).length)
  }
}
```

### 一份可对照的实验记录

在 Node 18.12.0 和 Vite 5.4.21 下运行上面的两文件示例，得到以下结果。每个目录只有一个 JS 文件，单位为字节。

| 输出 | 原始大小 | gzip 后 |
| --- | ---: | ---: |
| dist-prod | 897 | 494 |
| dist-mode | 896 | 500 |
| dist-readable | 1494 | 630 |

第二组换了接口地址，体积只差 1 字节，压缩后反而大了 6 字节。把压缩选项单独关掉才看到明显的差别。这组数只描述这次实验，重新安装依赖后不必逐字节相同。

如果同一组构建在 CI 上不同，先记录提交号、Node 版本、依赖锁文件、命令和环境变量来源。关于模式和覆盖顺序，见 [Vite 环境变量文档](https://vite.dev/guide/env-and-mode)。
