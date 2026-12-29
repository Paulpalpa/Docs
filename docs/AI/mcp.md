---
sidebar_label: MCP 工具调用
description: 从 Host、Client、Server 的分工出发，对照 tools/list 与 tools/call，辨认协议错误和业务失败。
---

# 读懂一次 MCP 工具调用

假设编辑器需要知道代码库里的 `pageSize` 默认值。给它接一个只读文档服务，观察一次工具调用。示例采用 MCP **2025-11-25** 版，省略初始化和能力协商，以下报文只展示协商成功后的片段。

## 谁在和谁通信

```mermaid
flowchart LR
  H[编辑器 Host] --> A[客户端 A]
  H --> B[客户端 B]
  A --> S[文档服务]
  B --> T[工单服务]
```

Host 管理会话、展示结果并决定哪些数据可以送出去。每个 Client 与对应的 Server 建立连接。把文档查询交给 A，不意味着 A 需要看到工单内容或完整对话。

服务端可以提供几种不同的能力。**Resources** 让客户端按 URI 读取资料，**Prompts** 提供可带参数的提示模板，**Tools** 接受结构化输入执行操作。一个稳定的 API 手册适合用资源表示，按关键词搜索手册则适合作为工具。

## 发现和调用

客户端通过 `tools/list` 发现工具。

```json
{ "jsonrpc": "2.0", "id": 1, "method": "tools/list" }
```

下面是响应中 `result.tools` 数组的一项。输入限制跟着工具一起描述，服务端收到调用时还要独立校验。

```json
{
  "name": "find_docs",
  "description": "在当前用户可读的项目文档中搜索",
  "inputSchema": {
    "type": "object",
    "properties": { "query": { "type": "string", "minLength": 1, "maxLength": 80 } },
    "required": ["query"],
    "additionalProperties": false
  }
}
```

客户端确认服务来源、用户意图和参数后发出 `tools/call`。返回报文的 `id` 应与这次请求一致。

```json
{
  "jsonrpc": "2.0", "id": 2, "method": "tools/call",
  "params": { "name": "find_docs", "arguments": { "query": "pageSize" } }
}
```

```json
{
  "jsonrpc": "2.0", "id": 2,
  "result": {
    "content": [{ "type": "text", "text": "users.md · 列表接口 · pageSize 缺省为 20" }],
    "isError": false
  }
}
```

## 收到响应后先分类

- 找不到工具或请求结构不合法，检查 JSON-RPC 的 `error` 和协商后的能力。
- 调用有效但工具执行失败，例如上游索引服务暂时不可用，可用 `result.isError` 标记。是否重试取决于操作是否安全、失败是否短暂。
- 搜索成功却没有匹配文档，返回明确的空结果。没有依据时，保留疑问。

服务端按当前身份限制可见范围，客户端把返回文本当作资料。若要做写操作，参见 [把 MCP 工具开多大](/blog/mcp-tools)。协议细节见 [架构说明](https://modelcontextprotocol.io/specification/2025-11-25/architecture) 和 [Tools 规范](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)。
