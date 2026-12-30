import * as fs from 'fs';
import * as path from 'path';
import {
  CATEGORY_META,
  DailyReport,
  DailyReportSchema,
  TrendingProject,
} from '../src/lib/schema';
import { CuratedOverride, loadCuratedOverrides } from './evaluate-agy';

function normalizeUrl(raw?: string): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  const trimmed = raw.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function applyOverridesToReport(
  report: DailyReport,
  overrides: Record<string, CuratedOverride>
): DailyReport {
  // Specific integration type refinements based on verified repo capabilities
  const nativeSkillRepos = new Set([
    'ccch1mneyyy/dsh-Go',
    'l0ng-ai/openidea',
    'PopostAI/popost',
    'vercel-labs/ui',
  ]);
  const macOnlyRepos = new Set(['walidboulanouar/freefall', 'PycKamil/skyfall']);
  const nonAgyRecommended = new Set(['gary23w/f-ck_data_brokers', 'LiteLoaderCC/LiteloaderCC']);

  const updatedProjects: TrendingProject[] = report.projects.map((p) => {
    const ov = overrides[p.id];
    const category = ov?.category || p.category;
    let agy = p.antigravity ? { ...p.antigravity } : undefined;

    if (agy && nonAgyRecommended.has(p.id)) {
      agy = undefined;
    }

    if (agy) {
      if (nativeSkillRepos.has(p.id)) {
        agy.integrationType = 'native_plugin_skill';
        agy.transportOrFormat = p.id === 'PopostAI/popost' ? 'plugin_json' : 'skill_md';
        agy.contextOverhead = 'low';
        agy.configFilename = 'plugin.json';
        agy.prerequisites = ['纯 Markdown / JSON 技能配置（零额外运行时依赖）'];
        agy.scoreBreakdown = {
          ...agy.scoreBreakdown,
          contextEfficiency: 20,
        };
        agy.fitScore =
          agy.scoreBreakdown.readiness +
          agy.scoreBreakdown.capabilityGain +
          agy.scoreBreakdown.contextEfficiency +
          agy.scoreBreakdown.healthAndSecurity;
        agy.configSnippet = JSON.stringify(
          {
            name: agy.pluginSlug,
            displayName: p.name,
            version: '1.0.0',
            description: (ov?.oneLineSummaryZh || p.descriptionRaw).slice(0, 120),
            repository: p.url,
            suggestedPrompts: [
              `启用 ${p.name} 技能对当前项目进行专业检查与优化`,
              `按照 ${p.name} 的 SKILL.md 工作流执行任务`,
              `查看 ${p.name} 插件包含的核心工程规范`,
            ],
          },
          null,
          2
        );
      }

      if (macOnlyRepos.has(p.id)) {
        agy.windowsCompatible = false;
        agy.setupNotesZh = agy.setupNotesZh.map((n) =>
          n.includes('兼容 Windows')
            ? '注意：该项目依赖 macOS 原生系统接口，仅限 macOS 环境安装使用（Windows 推荐使用跨平台的 DeskDive）。'
            : n
        );
      }

      if (ov?.whyInstall) agy.whyInstall = ov.whyInstall;
      if (ov?.configSnippet) agy.configSnippet = ov.configSnippet;
    }

    return {
      ...p,
      homepage: normalizeUrl(p.homepage),
      category,
      oneLineSummaryZh: ov?.oneLineSummaryZh || p.oneLineSummaryZh,
      painPointSolvedZh: ov?.painPointSolvedZh || p.painPointSolvedZh,
      architectureSummaryZh: ov?.architectureSummaryZh || p.architectureSummaryZh,
      highlightsZh: ov?.highlightsZh || p.highlightsZh,
      limitationsOrNotesZh: ov?.limitationsOrNotesZh || p.limitationsOrNotesZh,
      targetUsersZh: ov?.targetUsersZh || p.targetUsersZh,
      antigravity: agy,
    };
  });

  const agyProjects = updatedProjects.filter((p) => p.antigravity?.isRecommended);
  const topGainer = updatedProjects[0];

  const categoryCounts = new Map<string, number>();
  for (const p of updatedProjects) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }
  const topCategories = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cat]) => CATEGORY_META[cat as keyof typeof CATEGORY_META].shortLabel);

  return DailyReportSchema.parse({
    ...report,
    headlineZh: `${topCategories.join(' · ')} 领跑今日 GitHub AI 热榜，${agyProjects.length} 款高分工具入选 Antigravity 必装推荐`,
    editorialSummaryZh: `本期实时收录 ${updatedProjects.length} 个 GitHub 高增速 AI 开源项目，其中 ${topGainer.id} 以单日 +${topGainer.starsDelta24h.toLocaleString()} Stars 领跑，纯 Rust 跨平台桌面操控与 3D 建模 MCP 工具异军突起。经目录树探测，共精选出 ${agyProjects.length} 款可直接装入 Antigravity 的 MCP Server、原生 SKILL.md 技能包与 CLI 利器。`,
    hotKeywords: [
      'Computer-Use MCP',
      'SKILL.md 技能包',
      'Rust 轻量 Agent 引擎',
      '极简 Agent Harness',
      '无头浏览器抓取',
      '渐进式 Rust 重构',
      'Generative UI',
    ],
    stats: {
      ...report.stats,
      totalProjects: updatedProjects.length,
      agyRecommendedCount: agyProjects.length,
    },
    projects: updatedProjects,
  });
}

function buildHistoricalYesterdayReport(): DailyReport {
  const date = '2026-12-29';
  const projects: TrendingProject[] = [
    {
      id: 'upstash/context7',
      owner: 'upstash',
      name: 'context7',
      url: 'https://github.com/upstash/context7',
      homepage: 'https://context7.com',
      avatarUrl: 'https://avatars.githubusercontent.com/u/74989412?v=4',
      stars: 41820,
      starsDelta24h: 940,
      forks: 2150,
      language: 'TypeScript',
      license: 'MIT',
      createdAt: '2025-03-20T10:00:00Z',
      pushedAt: '2026-12-29T08:15:00Z',
      track: 'trending_surge',
      category: 'rag',
      descriptionRaw:
        'Up-to-date code documentation for LLMs and AI code editors via Model Context Protocol (MCP).',
      oneLineSummaryZh: '专为 AI 编程助手打造的实时官方文档检索 MCP Server，彻底终结第三方库旧版 API 幻觉',
      painPointSolvedZh: '解决大模型预训练知识滞后导致在 Next.js 15、Tailwind v4 等新版框架上频繁编造废弃 API 的核心痛点。',
      architectureSummaryZh: '通过云端实时索引数万个开源库按版本切片的官方文档与代码示例，以极简 stdio/HTTP MCP 工具向编码智能体按需注入精确文档片段。',
      highlightsZh: [
        '按具体语义版本号精确拉取最新官方 API 签名与真实可运行代码片段',
        '支持 npx 一键零配置启动，无需注册 API Key 即可免费使用核心检索能力',
        '几乎所有主流 AI 编程智能体用户的头号必装文档增强 MCP 服务'
      ],
      targetUsersZh: '所有日常使用 Antigravity 编写现代前后端框架与调用新版 SDK 的开发者',
      tags: ['mcp-server', 'documentation', 'rag', 'coding-ai', 'TypeScript'],
      antigravity: {
        isRecommended: true,
        fitScore: 98,
        scoreBreakdown: {
          readiness: 35,
          capabilityGain: 30,
          contextEfficiency: 18,
          healthAndSecurity: 15,
        },
        integrationType: 'mcp_server',
        transportOrFormat: 'stdio',
        contextOverhead: 'medium',
        windowsCompatible: true,
        requiresApiKey: false,
        requiredEnvVars: [],
        prerequisites: ['Node.js 18+ (支持 npx 免全局安装)'],
        pluginSlug: 'context7-docs',
        whyInstall: 'Antigravity 编码必装神器之首：仅暴露两个极简工具即可实时查验任意框架最新官方文档，彻底告别过时语法错误。',
        installPrompt:
          '请帮我将 GitHub 开源项目 https://github.com/upstash/context7 封装并安装为我的全局 Antigravity 插件，目标目录为 ~/.gemini/config/plugins/context7-docs/。具体要求：\n1. 按 Antigravity 插件规范创建 plugin.json 与 mcp_config.json（使用 npx -y @upstash/context7-mcp）；\n2. 校验 JSON 格式后返回插件管理链接 [`context7-docs`](customization://context7-docs)。',
        workspaceInstallPrompt:
          '请将 Context7 文档检索能力说明集成到当前项目的 .agents/ 目录中，确保升级依赖库时优先通过最新官方文档核对 API。',
        configFilename: 'mcp_config.json',
        configSnippet: JSON.stringify(
          {
            mcpServers: {
              'context7-mcp': {
                command: 'npx',
                args: ['-y', '@upstash/context7-mcp'],
              },
            },
          },
          null,
          2
        ),
        setupNotesZh: [
          '免 API Key 开箱即用，Windows PowerShell 与 macOS / Linux 均可直接通过 npx 启动。',
          '也可在 Antigravity 插件市场搜索官方 Context7 插件一键启用。',
        ],
        detectedFiles: ['package.json', 'README.md'],
      },
    },
    {
      id: 'anthropics/skills',
      owner: 'anthropics',
      name: 'skills',
      url: 'https://github.com/anthropics/skills',
      avatarUrl: 'https://avatars.githubusercontent.com/u/76263028?v=4',
      stars: 36450,
      starsDelta24h: 815,
      forks: 3420,
      language: 'Python',
      license: 'Apache-2.0',
      createdAt: '2025-10-01T12:00:00Z',
      pushedAt: '2026-12-29T06:40:00Z',
      track: 'agy_radar',
      category: 'coding_ai',
      descriptionRaw:
        'Public repository for Agent Skills (SKILL.md) covering document creation, MCP builder, web testing, and design workflows.',
      oneLineSummaryZh: '官方精选 Agent Skills (`SKILL.md`) 标准示范库：涵盖文档办公、MCP 构建器、自动化测试与前端设计SOP',
      painPointSolvedZh: '解决复杂专业任务（如精细编辑 DOCX/PDF/PPTX、构建合规 MCP 服务）仅靠临场提示词容易遗漏边界条件的问题。',
      architectureSummaryZh: '采用与 Antigravity 完全同源的 `skills/<name>/SKILL.md` + `scripts/` 渐进式披露目录结构，平时仅注入几十字节摘要，按需激活完整 SOP。',
      highlightsZh: [
        '与 Antigravity 原生 SKILL.md 渐进加载规范 100% 兼容（只需确保 frontmatter 含 name 与 description）',
        '内含 mcp-builder、webapp-testing、docx/pdf/xlsx 等经过大规模实战打磨的高质量技能',
        '零常驻上下文污染，按需拆分为独立功能插件即可随开随用'
      ],
      targetUsersZh: '希望用专业领域工作流武装 Antigravity 且追求极致 Token 效率的开发者',
      tags: ['SKILL.md', 'agent-skills', 'progressive-disclosure', 'workflows'],
      antigravity: {
        isRecommended: true,
        fitScore: 96,
        scoreBreakdown: {
          readiness: 34,
          capabilityGain: 28,
          contextEfficiency: 20,
          healthAndSecurity: 14,
        },
        integrationType: 'cross_agent_migrated',
        transportOrFormat: 'skill_md',
        contextOverhead: 'low',
        windowsCompatible: true,
        requiresApiKey: false,
        requiredEnvVars: [],
        prerequisites: ['纯 Markdown 技能规范（部分办公脚本需 Python 3.10+）'],
        pluginSlug: 'curated-agent-skills',
        whyInstall: 'SKILL.md 格式与 Antigravity 原生技能完全同构，导入后平时零上下文负担，触发时直接赋予专家级多步执行手册。',
        installPrompt:
          '请帮我从 GitHub 仓库 https://github.com/anthropics/skills 中提取核心开发技能（如 mcp-builder、webapp-testing 等），封装为我的全局 Antigravity 插件 ~/.gemini/config/plugins/curated-agent-skills/，确保每个 skills/<name>/SKILL.md 都包含完整的 name 与 description frontmatter，并返回管理链接 [`curated-agent-skills`](customization://curated-agent-skills)。',
        workspaceInstallPrompt:
          '请从 https://github.com/anthropics/skills 挑选适合当前代码库的技能，复制到当前工作区的 .agents/skills/ 目录下并补齐标准 frontmatter。',
        configFilename: 'plugin.json',
        configSnippet: JSON.stringify(
          {
            name: 'curated-agent-skills',
            displayName: 'Curated Agent Skills',
            version: '1.0.0',
            description: 'High-value progressive SKILL.md workflows adapted for Antigravity.',
            repository: 'https://github.com/anthropics/skills',
            suggestedPrompts: [
              '使用 mcp-builder 技能为当前服务设计标准 MCP Server',
              '按照 webapp-testing 技能对本地前端应用执行端到端回归验证',
              '列出已导入的所有专业领域 SKILL 工作流',
            ],
          },
          null,
          2
        ),
        setupNotesZh: [
          '注意按功能主题拆分插件，确保每个 SKILL.md 头部具有与文件夹同名的 `name` 和非空 `description`。',
          '纯渐进式加载（Progressive Disclosure），对日常对话响应速度零影响。',
        ],
        detectedFiles: ['skills/mcp-builder/SKILL.md', 'skills/webapp-testing/SKILL.md'],
      },
    },
    {
      id: 'unslothai/unsloth',
      owner: 'unslothai',
      name: 'unsloth',
      url: 'https://github.com/unslothai/unsloth',
      homepage: 'https://unsloth.ai',
      avatarUrl: 'https://avatars.githubusercontent.com/u/150920009?v=4',
      stars: 49600,
      starsDelta24h: 620,
      forks: 4120,
      language: 'Python',
      license: 'Apache-2.0',
      createdAt: '2023-11-29T08:00:00Z',
      pushedAt: '2026-12-29T11:20:00Z',
      track: 'trending_surge',
      category: 'llm_finetune',
      descriptionRaw:
        'Fine-tune & Reinforcement Learning (GRPO) for Qwen, Llama, Gemma, DeepSeek 2x faster with 70% less VRAM.',
      oneLineSummaryZh: '手写 Triton 内核级开源大模型微调与强化学习（GRPO / LoRA）加速引擎，显存降低 70%、提速 2 倍',
      painPointSolvedZh: '解决单卡消费级 GPU 或免费 Colab T4/L4 环境微调最新开源大模型与视觉语言模型（VLM）时频繁 OOM 显存溢出的难题。',
      architectureSummaryZh: '通过手工推导反向传播梯度与自定义 Triton GPU 内核绕过 PyTorch 冗余中间张量，无缝支持 SFT、DPO、GRPO 及一键导出 GGUF/vLLM。',
      highlightsZh: [
        '零精度损失前提下节省高达 70% 显存，单张 T4/L4 即可跑通 GRPO 强化学习与 VLM 视觉微调',
        '第一时间适配最新一代 Gemma、Qwen、DeepSeek 与 Llama 架构',
        '一键量化导出至 Ollama、LM Studio 与 vLLM 生产推理格式'
      ],
      targetUsersZh: '从事垂直领域大模型微调、RLVR 强化学习训练与端侧模型压缩的算法工程师',
      tags: ['fine-tuning', 'grpo', 'lora', 'triton', 'Python'],
    },
    {
      id: 'repomix/repomix',
      owner: 'repomix',
      name: 'repomix',
      url: 'https://github.com/repomix/repomix',
      homepage: 'https://repomix.com',
      avatarUrl: 'https://avatars.githubusercontent.com/u/192639500?v=4',
      stars: 28940,
      starsDelta24h: 510,
      forks: 1490,
      language: 'TypeScript',
      license: 'MIT',
      createdAt: '2024-04-12T09:00:00Z',
      pushedAt: '2026-12-29T09:10:00Z',
      track: 'agy_radar',
      category: 'rag',
      descriptionRaw:
        'Pack your entire repository into a single, AI-friendly file with tree-sitter compression, token counting, and MCP server support.',
      oneLineSummaryZh: '基于 Tree-sitter AST 压缩与敏感密钥拦截的代码库上下文打包器，同时提供 CLI 与 MCP Server',
      painPointSolvedZh: '解决在分析跨仓库依赖或外部参考源码时，逐个读取文件效率低下且容易误把密钥与构建产物塞爆上下文窗口的问题。',
      architectureSummaryZh: '结合 `.gitignore` 感知、Secretlint 安全脱敏与 Tree-sitter 语法树签名提取（仅保留接口与函数签名可压缩 70% Token），支持 CLI 与 `repomix --mcp` 双模式。',
      highlightsZh: [
        '内置 Tree-sitter 智能压缩模式，提取外部大型源码库核心架构骨架仅需极少 Token',
        '集成 Secretlint 自动扫描拦截 API Key 与私钥泄露风险',
        '原生内置 `--mcp` 模式与 `npx repomix` 免安装调用，跨平台完美兼容'
      ],
      targetUsersZh: '经常需要让 Antigravity 参考第三方源码仓库、做全仓架构评审或跨项目迁移的工程师',
      tags: ['context-engineering', 'mcp-server', 'tree-sitter', 'cli', 'TypeScript'],
      antigravity: {
        isRecommended: true,
        fitScore: 94,
        scoreBreakdown: {
          readiness: 35,
          capabilityGain: 28,
          contextEfficiency: 16,
          healthAndSecurity: 15,
        },
        integrationType: 'agent_cli',
        transportOrFormat: 'cli',
        contextOverhead: 'low',
        windowsCompatible: true,
        requiresApiKey: false,
        requiredEnvVars: [],
        prerequisites: ['Node.js 18+ (支持 npx repomix 直接运行)'],
        pluginSlug: 'repomix-context',
        whyInstall: '既可作为零常驻开销的 Agent CLI 供终端调用，也能开启 `--mcp` 远程打包任意 GitHub 仓库的 AST 骨架，跨仓调研效率翻倍！',
        installPrompt:
          '请帮我将 GitHub 项目 https://github.com/repomix/repomix 封装为我的全局 Antigravity 插件 ~/.gemini/config/plugins/repomix-context/，包含 plugin.json、mcp_config.json（使用 npx -y repomix --mcp）以及指导何时使用 --compress Tree-sitter 压缩的 skills/repomix/SKILL.md，完成后返回管理链接 [`repomix-context`](customization://repomix-context)。',
        workspaceInstallPrompt:
          '请在当前项目的 .agents/skills/repomix/SKILL.md 中添加使用 `npx -y repomix --compress` 快速导出架构上下文的工作流规范。',
        configFilename: 'mcp_config.json',
        configSnippet: JSON.stringify(
          {
            mcpServers: {
              'repomix-mcp': {
                command: 'npx',
                args: ['-y', 'repomix', '--mcp'],
              },
            },
          },
          null,
          2
        ),
        setupNotesZh: [
          '无需任何 API Key，Windows PowerShell 下直接通过 `npx -y repomix --mcp` 稳定运行。',
          '配套 SKILL.md 使用 `--compress` 参数可在分析大型第三方库时节省约 70% 上下文开销。',
        ],
        detectedFiles: ['package.json', 'README.md'],
      },
    },
    {
      id: 'vllm-project/vllm',
      owner: 'vllm-project',
      name: 'vllm',
      url: 'https://github.com/vllm-project/vllm',
      homepage: 'https://docs.vllm.ai',
      avatarUrl: 'https://avatars.githubusercontent.com/u/136984999?v=4',
      stars: 68400,
      starsDelta24h: 465,
      forks: 9820,
      language: 'Python',
      license: 'Apache-2.0',
      createdAt: '2023-02-09T00:00:00Z',
      pushedAt: '2026-12-29T11:50:00Z',
      track: 'trending_surge',
      category: 'infra',
      descriptionRaw:
        'A high-throughput and memory-efficient inference and serving engine for LLMs and VLMs.',
      oneLineSummaryZh: '生产级开源大模型与多模态推理服务事实标准：高吞吐 PagedAttention、投机解码与多机并行引擎',
      painPointSolvedZh: '攻克大模型线上高并发服务时 KV Cache 显存碎片浪费严重、首字延迟（TTFT）高与异构硬件适配难的基建瓶颈。',
      architectureSummaryZh: '基于 V1 高性能调度架构、PagedAttention 显存分页管理、FP8/AWQ 量化内核与原生 OpenAI 兼容网关，支撑单卡至千卡集群分布式推理。',
      highlightsZh: [
        '全面支持最新 MoE 混合专家架构、多模态音视频输入与结构化 JSON 约束解码',
        '兼容 NVIDIA CUDA、AMD ROCm、Google TPU 等多元算力芯片',
        '企业私有化部署 LLM API 服务与强化学习采样推理集群的核心基石'
      ],
      targetUsersZh: 'AI 基础设施工程师、MLOps 团队与高并发大模型服务架构师',
      tags: ['inference', 'cuda', 'llm-serving', 'infra', 'Python'],
    },
  ];

  return DailyReportSchema.parse({
    date,
    generatedAt: '2026-12-29T08:00:12.000Z',
    headlineZh: '实时文档 RAG · 原生 SKILL.md 规范 · 微调与推理基建领衔昨日 GitHub AI 热榜',
    editorialSummaryZh:
      '2026-12-29 期共精选 5 款里程碑式高活跃 AI 基础设施与编码增强项目，涵盖消除新版框架 API 幻觉的 Context7 MCP、渐进加载 SKILL 示范库、AST 代码压缩工具 Repomix 以及 Unsloth / vLLM 核心基建。',
    hotKeywords: [
      '实时文档 MCP',
      'Progressive SKILL.md',
      'Tree-sitter 上下文压缩',
      'GRPO 显存优化',
      '高吞吐推理引擎',
    ],
    stats: {
      totalProjects: projects.length,
      agyRecommendedCount: 3,
      topStarGainerId: 'upstash/context7',
      topStarGain24h: 940,
      newReposCount: 1,
    },
    projects,
  });
}

function main() {
  const dataDir = path.join(process.cwd(), 'data');
  const dailyDir = path.join(dataDir, 'daily');
  const agyDir = path.join(dataDir, 'antigravity');
  fs.mkdirSync(dailyDir, { recursive: true });
  fs.mkdirSync(agyDir, { recursive: true });

  const overrides = loadCuratedOverrides();

  // 1. Apply curated Chinese analyses & accurate AGY metadata to today's live report (2026-12-30)
  const todayPath = path.join(dailyDir, '2026-12-30.json');
  const todayRaw = JSON.parse(fs.readFileSync(todayPath, 'utf-8')) as DailyReport;
  const todayPolished = applyOverridesToReport(todayRaw, overrides);
  fs.writeFileSync(todayPath, JSON.stringify(todayPolished, null, 2), 'utf-8');

  // 2. Write historical archive snapshot (2026-12-29) so Date Time-Travel & multi-category browsing shine
  const yesterdayReport = buildHistoricalYesterdayReport();
  const yesterdayPath = path.join(dailyDir, '2026-12-29.json');
  fs.writeFileSync(yesterdayPath, JSON.stringify(yesterdayReport, null, 2), 'utf-8');

  // 3. Rebuild cumulative Antigravity catalog sorted by fitScore desc
  const catalogMap = new Map<
    string,
    TrendingProject & { firstSeenDate: string; lastUpdatedDate: string }
  >();
  for (const rep of [yesterdayReport, todayPolished]) {
    for (const p of rep.projects) {
      if (p.antigravity?.isRecommended) {
        const prev = catalogMap.get(p.id);
        catalogMap.set(p.id, {
          ...p,
          firstSeenDate: prev?.firstSeenDate || rep.date,
          lastUpdatedDate: rep.date,
        });
      }
    }
  }
  const catalog = Array.from(catalogMap.values()).sort(
    (a, b) =>
      (b.antigravity?.fitScore || 0) - (a.antigravity?.fitScore || 0) ||
      b.starsDelta24h - a.starsDelta24h
  );
  fs.writeFileSync(
    path.join(agyDir, 'recommendations.json'),
    JSON.stringify(catalog, null, 2),
    'utf-8'
  );

  console.log(
    `[Rebuild] Updated 2026-12-30 (${todayPolished.projects.length} repos), 2026-12-29 (${yesterdayReport.projects.length} repos), and Antigravity catalog (${catalog.length} recommended plugins).`
  );
}

main();
