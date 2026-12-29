---
sidebar_label: Kubernetes 排障
description: 从 Deployment、Pod、Service、EndpointSlice 和探针出发排查静态站的部署问题。
---

# Kubernetes 中一次请求为什么到不了页面

同一份镜像在本地能打开，放进集群之后却出现 503。先画出流量路径，再考虑该看哪一条日志。下面用一个假想的 notes 服务说明，命令中的命名空间和资源名按自己的测试环境替换。

## 两条线索

- **谁负责让容器运行**。Deployment 管理 ReplicaSet，后者维持期望数量的 Pod。调度器为 Pod 选择节点，节点上的 kubelet 协调容器运行。
- **谁把请求送过去**。外部流量可能先到网关或 Ingress，再到 Service。带选择器的 Service 通过标签找到后端，对应端点可在 EndpointSlice 中查看。

## 对照四个容易写错的字段

下面是一个 Service 示例，假设同一命名空间的 Pod 已有 `app: notes` 标签，容器里的 Web 服务确实监听 80。

```yaml
apiVersion: v1
kind: Service
metadata:
  name: notes
  namespace: demo
spec:
  selector:
    app: notes
  ports:
    - name: http
      port: 8080
      targetPort: 80
```

客户端通过 Service 访问 8080，流量转到后端的 80。配置了 `containerPort` 也不会自动让应用开始监听端口。若选择器选错标签，再多副本也可能找不到可用后端。

## 先用只读命令缩小范围

在已授权的测试集群中先确认当前上下文和命名空间。

```bash
kubectl config current-context
kubectl -n demo get deployment notes
kubectl -n demo rollout status deployment/notes --timeout=30s
kubectl -n demo get pods -l app=notes -o wide
kubectl -n demo get service notes -o yaml
kubectl -n demo get endpointslices -l kubernetes.io/service-name=notes
```

| 观察 | 下一步 |
| --- | --- |
| Pod 一直 Pending | 查看 Pod 事件中的调度、资源和存储信息 |
| 容器反复重启 | 查看退出原因与上一次容器日志，检查启动和存活探针 |
| Running 但未 Ready | 核对就绪探针的端口、路径和应用启动时间 |
| 有就绪端点但外部仍失败 | 核对服务端口、网关路径、域名以及网络策略 |
| 首页正常，懒加载失败 | 对照新旧 Pod 的构建号和资源路径 |

就绪探针决定是否适合接收流量，存活探针持续失败可能触发重启。启动探针让慢启动容器有机会先完成初始化。把不稳定的外部依赖塞进存活探针，容易引发不必要的重启。

## 升级时别只看副本数

滚动发布期间两版 Pod 可能并存。若 HTML 来自新版，脚本请求被送到旧版，可能出现偶发 404。检查 [静态资源的保留策略](/blog/release-window)，再判断是否真的需要扩容。

进一步阅读 [Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/)、[Service](https://kubernetes.io/docs/concepts/services-networking/service/) 与 [探针](https://kubernetes.io/docs/concepts/workloads/pods/probes/)。
