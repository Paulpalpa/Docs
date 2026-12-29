---
sidebar_label: 博客持续部署
description: 以 Docusaurus、Jenkins 和 Nginx 为例，区分持续构建、产物归档、预览验收和回滚。
---

# 从提交到上线，静态博客如何发布

这个站最初折腾部署时，想跑通一条简单的路线。把笔记推到 GitHub，Jenkins 收到通知，构建完成后交给 Nginx 提供访问。今天再看这条路线，我最想保留的是一个问题，线上到底跑着哪次提交生成的文件？

## 把发布拆成四步

```mermaid
flowchart LR
  Commit[提交] --> CI[构建并归档]
  CI --> Stage[预览验收]
  Stage --> Switch[切换入口]
  Switch --> Health[检查线上路径]
  Health -->|异常| Restore[切回上一版]
```

### 1. 构建一次，保存产物

下面是 Jenkinsfile 的构建部分，假设使用能执行 shell 的构建节点，已经准备好项目匹配的 Node、Yarn Classic 和正式域名变量 `SITE_URL`，并能访问锁文件中的依赖源。

```groovy
pipeline {
  agent any
  stages {
    stage('Build') {
      steps {
        sh 'test -n "$SITE_URL"'
        sh 'yarn install --frozen-lockfile'
        sh 'yarn build'
        sh 'test -s build/index.html && test -s build/docs/intro/index.html'
        archiveArtifacts artifacts: 'build/**', fingerprint: true
      }
    }
  }
}
```

开启新的构建时，记录提交号、构建号、依赖锁文件和产物位置。使用项目自己的输出目录结构，开启或关闭尾斜杠策略都可能改变文章文件的路径。上例只负责生成产物，发布凭据和正式环境切换独立管理。

### 2. 在候选版本上验收

把构建目录作为站点根挂到预览服务。检查首页和至少一篇含中文路径的笔记，直接刷新，再测试导航、搜索和交互示例。用一个故意不存在的脚本路径确认返回 404。具体操作见 [浏览器回归测试](/docs/Engineering/playwright) 与 [Nginx 请求分流](/docs/Base_Record/工程化/NginxCinfig)。

### 3. 切换入口

一个可行的目录约定如下。先把完整产物放进新目录，核对文件后再切换 current 指向。静态资源按内容版本保留在可被旧页面访问的位置。

```text
releases/
  build-041/
  build-042/
current -> releases/build-042/
shared-assets/
```

单独建一个 shared-assets 目录并不会自动生效。需要让资源 URL 真正指向共享存储，或者在新版的资源目录里额外保留旧文件。不要让一个失败的同步任务先清空正在被访问的目录。

### 4. 回滚也要验证

先模拟「新首页能开，点开旧标签页的懒加载功能失败」。记录需要回到的构建号，切回之前的入口，复查 HTML、脚本和缓存命中。保留已经验证过的产物比临时在服务器重装依赖更容易复现。

若由代码托管平台的事件触发构建，按 [GitHub 的投递验证说明](https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries) 校验来源，限制可发布的分支。配置细节参见 [Jenkinsfile 的归档示例](https://www.jenkins.io/doc/book/pipeline/jenkinsfile/)。再读 [旧页面与新版本共存](/blog/release-window)。
