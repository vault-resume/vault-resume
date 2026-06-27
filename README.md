# VaultResume

本地优先的 AI 简历编辑器 — 简历数据锁在你的浏览器金库里。

[PGlite](https://github.com/electric-sql/pglite)（浏览器内 PostgreSQL）+ pgvector 向量知识库 + BYOK AI，数据**不上传服务器**。

## 架构

```
src/
├── core/              # 纯净内核
├── commercial-stub/   # 空实现（本地构建用，无商业逻辑）
├── bridge/            # 扩展点入口
└── main.tsx
```

本仓库为**开源本地部署**专用。官方托管站点的构建、发布、商业逻辑在私有仓库 `vault-resume-commercial` 中维护。

## 快速开始

```bash
npm install
npm run dev      # 开发
npm run build    # 生产构建
npm run preview  # 预览构建产物
```

复制 `.env.example` 为 `.env.selfhosted`（可选，已有默认值）。

## 核心特性

- **Vault 本地存储** — PGlite 浏览器内 PostgreSQL + pgvector，数据锁定在 IndexedDB
- **BYOK AI** — 自带密钥，兼容任何 OpenAI API 格式代理
- **智能诊断** — 六维评分 + 优化建议
- **STAR 润色** — 量化成果改写，流式输出
- **毒舌点评** — HR 视角犀利反馈
- **JD 匹配** — 粘贴职位描述，对比关键词差距
- **知识库** — JD/笔记存入 pgvector，语义检索

## 存储

- **简历库** `resumes` — JSONB + Markdown
- **设置** `app_settings` — BYOK AI 配置
- **知识库** `knowledge_chunks` — pgvector 向量检索

## 技术栈

- React 19 + TypeScript + Vite 7
- PGlite + pgvector（浏览器内 PostgreSQL）
- Tailwind CSS 4 + Radix UI
- Framer Motion

## License

MIT
