# LangGraph + TypeScript 示例

遵循 [user_rule.md](../user_rule.md) 规范的 LangGraph 工作流示例，展示 StateGraph、条件分支、Reducer、winston 日志与 Zod 校验。

## 🛠 技术栈

- **Runtime**: Node.js 20 + TypeScript
- **框架**: @langchain/langgraph
- **日志**: winston（禁止 console.log）
- **校验**: Zod

## 📁 项目结构

```
langgraph-example/
├── src/
│   ├── index.ts    # 入口，Zod 校验 + 错误处理
│   ├── graph.ts    # StateGraph 定义（路由 → 分析/总结/默认）
│   ├── logger.ts   # winston 日志
│   └── schemas.ts  # Zod 输入校验
├── Dockerfile
├── docker-compose.yml
└── package.json
```

## 🚀 启动指南 (How to Run)

### 本地运行

1. 安装依赖：`npm install`
2. 开发模式：`npm run dev [你的问题]`
3. 构建运行：`npm run build && npm start [你的问题]`

示例：

```bash
npm run dev "请帮我分析一下这个问题"
npm run dev "请总结 LangGraph 的用法"
```

### Docker 运行

1. 确保 Docker Desktop 已启动
2. 在 `langgraph-example` 目录执行：`docker compose up --build`
3. 或自定义输入：`docker compose run langgraph-app node dist/index.js "你的问题"`

## 🔗 工作流说明

- **路由节点**：根据用户输入中的关键词（分析/analyze、总结/summarize）决定分支
- **分析节点**：返回模拟的「分析结果」
- **总结节点**：返回模拟的「总结结果」
- **默认节点**：通用回复，并提示可用的关键词

## 🧪 测试示例

| 输入 | 预期路由 |
|------|----------|
| `请帮我分析一下` | analyze |
| `总结 LangGraph` | summarize |
| `你好` | default |

---

## 🐳 Docker 镜像源

- 基础镜像：`node:20-alpine`
- npm 源：`https://registry.npmmirror.com`（淘宝镜像）
