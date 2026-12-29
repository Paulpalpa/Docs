---
sidebar_label: Nginx 路由
description: 从 location 匹配、try_files、proxy_pass 的尾斜杠到静态站的 404 与重载验证。
---

# Nginx 如何区分页面、资源和 API

浏览器报错说脚本里出现了意外的 `<`。点开响应，第一行就是 HTML。原因可能是所有地址都被回退到首页，包括并不存在的 JS 文件。

## 三类请求分开处理

下面是开发机上的示意配置，放在 `http` 上下文中。假设静态文件位于 `/srv/blog`，接口服务监听本机 9000 端口。

```nginx
server {
    listen 127.0.0.1:8080;
    server_name localhost;
    root /srv/blog;
    index index.html;

    location ^~ /api/ {
        proxy_pass http://127.0.0.1:9000;
    }

    location ^~ /assets/ {
        try_files $uri =404;
    }

    location / {
        add_header Cache-Control "no-cache";
        try_files $uri $uri/index.html $uri.html =404;
    }
}
```

Docusaurus 会预先生成页面文件。这里尝试原路径、目录下的 index.html 和同名 HTML。若部署的是完全依赖前端路由的单页应用，可以仅在页面分支回退到 `/index.html`。先确认构建产物的目录结构再写规则。

## 为什么请求地址少了一级

在这个简单前缀 location 中，`proxy_pass http://127.0.0.1:9000;` 保留 `/api/orders`。改成 `proxy_pass http://127.0.0.1:9000/;` 后，匹配到的 `/api/` 被 `/` 替换，上游收到 `/orders`。

排查时先找精确匹配，再看最长前缀。该前缀带 `^~` 时跳过同一层正则检查，否则还要按配置顺序检查正则。更复杂的嵌套和重写场景见 [location 与 try_files](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files) 及 [proxy_pass](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass)。

## 用响应验收

先用 `nginx -t` 检查目标配置。在自己管理的实例按部署流程重载后，使用下面的请求核对结果。

```bash
curl -I http://127.0.0.1:8080/docs/intro
curl -I http://127.0.0.1:8080/assets/missing.js
curl -i http://127.0.0.1:8080/api/orders
```

预期文章返回 HTML，缺失资源返回 404，接口结果与后端直接访问一致。若看到 502，先确认代理进程所在网络能否访问上游。放在容器里时，回环地址指向该容器自身。继续看 [用容器封装静态站](/docs/Base_Record/工程化/DockerCommand)。
