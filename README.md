# AI Pulse · Antigravity Radar

**GitHub AI 每日热点展示与 Antigravity 值得安装项目推荐站** — 自动追踪每日 GitHub AI 飙升项目与早期新星黑马，并通过仓库目录树探测自动筛选可赋能 Antigravity 的 **MCP Server**、**原生 `SKILL.md` / `plugin.json` 技能包**、**Claude Code / Cursor 可迁移扩展**及 **Agent CLI 工具**。

## 核心特性

1. **⚡ Antigravity 值得安装项目推荐专区**
   - 自动扫描仓库中的 `mcpServers`、`SKILL.md`、`plugin.json`、`AGENTS.md`、`.cursor/rules` 与 `.claude` 目录信号。
   - **四维适配度评分（0–100）**：从开箱即用度、能力增益度、上下文友好度（Progressive Disclosure）与安全健康度量化打分。
   - **一键复制 Antigravity 安装指令**：支持切换「全局插件模式 (`~/.gemini/config/plugins/<slug>/`)」与「工作区共享模式 (`.agents/`)」，复制后粘贴至 Antigravity 对话框即可自动落盘。
   - **标准配置代码预览**：内置符合 Antigravity 官方字段规范的 `mcp_config.json`（含 `variables` 密钥模板声明）与 `plugin.json` 代码片段。

2. **🔥 每日 GitHub AI 全量热点与多维检索**
   - 双轨收录：**今日飙升榜 (Trending Surge)** + **新星黑马榜 (Rising Newcomers)**。
   - 7 大 AI 垂直赛道过滤（Agent、MCP 工具、AI 编程、RAG 检索、模型微调、多模态、推理基建）。
   - 侧滑深度技术拆解抽屉（痛点分析、架构亮点、适用人群与局限提示）。

3. **📅 历史期数日历回溯与一键 Markdown 早报**
   - 按日归档于 `data/daily/YYYY-MM-DD.json`，支持随时切换回看历史榜单。
   - 顶部一键生成并复制排版精美的「今日 AI 热点与 Antigravity 必装早报 (Markdown)」。

## 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 拉取最新 GitHub AI 热点并生成今日推荐快照
# (可选：在环境变量或 .env 中配置 GITHUB_TOKEN 与 GEMINI_API_KEY 获取更高额度与深度 AI 解读)
npm run sync:daily

# 3. 启动本地开发预览
npm run dev

# 4. 生成全静态可部署站点 (输出至 out/ 目录，可直接部署至 Vercel / Cloudflare Pages / GitHub Pages)
npm run build
```
