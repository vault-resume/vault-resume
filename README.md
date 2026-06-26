# Resume Forge

本地优先的 AI 简历编辑器。数据**仅存于浏览器**（[PGlite](https://github.com/electric-sql/pglite) + IndexedDB + pgvector）。

## 架构

开源核心 + 按需注入商业插件：

```
src/
├── core/              # 纯净内核（公开）
├── commercial-stub/   # 空实现 stub（公开，供 selfhosted 编译）
├── bridge/            # 环境分发入口
└── main.tsx
```

商业逻辑（付费、配额、广告）在**私有仓库** `@resume-forge/commercial`，仅 official 构建时通过 Git SSH 安装。

| 模式 | 环境文件 | 说明 |
|------|----------|------|
| `local` | `.env.selfhosted` | 开源本地部署，无限制、无广告 |
| `official` | `.env.official` | 官方托管，需安装商业包 |

## 快速开始（开源用户）

```bash
npm install
npm run dev      # 本地模式
npm run build    # 纯净产物，不含商业代码
```

## 官方构建（维护者）

需要 SSH 访问私有 `resume-commercial` 仓库，或本地联调：

```bash
# 本地联调（推荐开发）
export COMMERCIAL_LOCAL_PATH=../resume-commercial
npm run dev:official

# 远程 CI / 已配置 Deploy Key
export COMMERCIAL_REPO=git@github.com:YOUR_ORG/resume-commercial.git
export COMMERCIAL_REF=v0.1.0
npm run build:official
```

`package.json` **不包含**私有依赖；`npm run official:install` 仅在 `dev:official` / `build:official` 时执行。

详见 [docs/OFFICIAL-DEPLOY.md](docs/OFFICIAL-DEPLOY.md)（EdgeOne CI、Deploy Key 配置）。

## 存储

- **简历库** `resumes` — JSONB + Markdown
- **设置** `app_settings` — BYOK AI 配置
- **知识库** `knowledge_chunks` — pgvector 向量检索

## License

MIT（core）；商业插件为私有授权。
