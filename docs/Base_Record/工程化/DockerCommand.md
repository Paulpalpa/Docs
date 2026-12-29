---
sidebar_label: Docker 静态站
description: 区分镜像、容器与构建上下文，用本地端口映射和日志检查静态产物。
---

# 给静态博客做一个 Docker 镜像

静态博客运行时只需要把文件发给浏览器。先在构建机生成 build 目录，再将同一份产物装进镜像，就能把「构建失败」和「服务器没找到文件」分开定位。

## 只把需要的文件交给容器

在站点根目录运行 `yarn build`。确认 `build/index.html` 存在后，准备一个单独的 `Dockerfile.preview`。

```dockerfile
FROM nginx:alpine
COPY build/ /usr/share/nginx/html/
```

这里使用基础镜像的默认站点目录进行本机预览。正式发布时按项目策略锁定镜像版本或摘要。可配套使用 `Dockerfile.preview.dockerignore` 限制上下文。

```text
**
!build/
!build/**
```

```bash
docker build -f Dockerfile.preview -t notes-preview:v1 .
docker run --name notes-v1 -d -p 127.0.0.1:8080:80 notes-preview:v1
curl -I http://127.0.0.1:8080/
curl -IL http://127.0.0.1:8080/docs/intro
```

镜像是模板，容器是根据模板启动的实例。重新构建同名标签不会自动改变正在运行的容器。这里的默认配置可能把目录地址重定向到带斜杠的 URL，所以第二个请求跟随重定向。

## 从现象选择命令

| 现象 | 检查 |
| --- | --- |
| 构建找不到文件 | 检查命令末尾的上下文目录和忽略文件 |
| 浏览器连接不上 | `docker ps -a` 查状态和端口，`docker logs notes-v1` 查启动错误 |
| 首页正常，文章刷新 404 | `docker exec notes-v1 ls /usr/share/nginx/html/docs` 查看产物布局 |
| 访问的仍是旧版 | `docker inspect notes-v1` 对照镜像 ID 和挂载目录 |
| 要暂停预览 | `docker stop notes-v1`，下次用 `docker start notes-v1` 恢复 |

复跑实验时，旧容器即使已停也会占用名称。可以给新版本分配另一个名称和端口，同时对照两版，避免误操作已有服务。

## 什么时候使用多阶段构建

构建机没有统一的 Node 环境时，可以让第一阶段安装锁定依赖并构建，第二阶段通过 `COPY --from=builder` 只取产物。此时需要重新调整忽略文件，让源码进入构建上下文。本例分离构建与打包，更适合已有 CI 产物的情况。

参考 [Docker 端口映射](https://docs.docker.com/reference/cli/docker/container/run/) 和 [多阶段构建](https://docs.docker.com/build/building/multi-stage/)。接着看 [同一份产物怎样从 CI 进入预览和正式环境](/docs/Practice_Record/DeployWebSite)。
