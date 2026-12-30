import { z } from 'zod';

export const AgyIntegrationTypeSchema = z.enum([
  'mcp_server',
  'native_plugin_skill',
  'cross_agent_migrated',
  'agent_cli',
]);
export type AgyIntegrationType = z.infer<typeof AgyIntegrationTypeSchema>;

export const AgyTransportOrFormatSchema = z.enum([
  'stdio',
  'streamable_http',
  'sse_bridge',
  'skill_md',
  'plugin_json',
  'cursor_rules',
  'claude_plugin',
  'cli',
]);
export type AgyTransportOrFormat = z.infer<typeof AgyTransportOrFormatSchema>;

export const AgyContextOverheadSchema = z.enum(['low', 'medium', 'high']);
export type AgyContextOverhead = z.infer<typeof AgyContextOverheadSchema>;

export const AgyScoreBreakdownSchema = z.object({
  readiness: z.number().min(0).max(35),
  capabilityGain: z.number().min(0).max(30),
  contextEfficiency: z.number().min(0).max(20),
  healthAndSecurity: z.number().min(0).max(15),
});
export type AgyScoreBreakdown = z.infer<typeof AgyScoreBreakdownSchema>;

export const AgyRecommendationSchema = z.object({
  isRecommended: z.boolean(),
  fitScore: z.number().min(0).max(100),
  scoreBreakdown: AgyScoreBreakdownSchema,
  integrationType: AgyIntegrationTypeSchema,
  transportOrFormat: AgyTransportOrFormatSchema,
  contextOverhead: AgyContextOverheadSchema,
  windowsCompatible: z.boolean(),
  requiresApiKey: z.boolean(),
  requiredEnvVars: z.array(z.string()),
  prerequisites: z.array(z.string()),
  pluginSlug: z.string(),
  whyInstall: z.string(),
  installPrompt: z.string(),
  workspaceInstallPrompt: z.string(),
  configFilename: z.string(),
  configSnippet: z.string(),
  setupNotesZh: z.array(z.string()),
  detectedFiles: z.array(z.string()),
});
export type AgyRecommendation = z.infer<typeof AgyRecommendationSchema>;

export const ProjectCategorySchema = z.enum([
  'agent',
  'mcp_tooling',
  'coding_ai',
  'rag',
  'llm_finetune',
  'multimodal',
  'infra',
]);
export type ProjectCategory = z.infer<typeof ProjectCategorySchema>;

export const ProjectTrackSchema = z.enum([
  'trending_surge',
  'rising_newcomer',
  'agy_radar',
]);
export type ProjectTrack = z.infer<typeof ProjectTrackSchema>;

export const TrendingProjectSchema = z.object({
  id: z.string(),
  owner: z.string(),
  name: z.string(),
  url: z.string(),
  homepage: z.string().optional(),
  avatarUrl: z.string(),
  stars: z.number(),
  starsDelta24h: z.number(),
  starsDelta7d: z.number().optional(),
  forks: z.number(),
  openIssues: z.number().optional(),
  language: z.string(),
  license: z.string().optional(),
  createdAt: z.string(),
  pushedAt: z.string(),
  track: ProjectTrackSchema,
  category: ProjectCategorySchema,
  descriptionRaw: z.string(),
  oneLineSummaryZh: z.string(),
  painPointSolvedZh: z.string(),
  architectureSummaryZh: z.string(),
  highlightsZh: z.array(z.string()),
  limitationsOrNotesZh: z.string().optional(),
  targetUsersZh: z.string(),
  tags: z.array(z.string()),
  antigravity: AgyRecommendationSchema.optional(),
});
export type TrendingProject = z.infer<typeof TrendingProjectSchema>;

export const DailyReportStatsSchema = z.object({
  totalProjects: z.number(),
  agyRecommendedCount: z.number(),
  topStarGainerId: z.string(),
  topStarGain24h: z.number(),
  newReposCount: z.number(),
});
export type DailyReportStats = z.infer<typeof DailyReportStatsSchema>;

export const DailyReportSchema = z.object({
  date: z.string(),
  generatedAt: z.string(),
  headlineZh: z.string(),
  editorialSummaryZh: z.string(),
  hotKeywords: z.array(z.string()),
  stats: DailyReportStatsSchema,
  projects: z.array(TrendingProjectSchema),
});
export type DailyReport = z.infer<typeof DailyReportSchema>;

export const CATEGORY_META: Record<
  ProjectCategory,
  { label: string; shortLabel: string; description: string }
> = {
  agent: {
    label: 'Agent & 多智能体',
    shortLabel: 'Agent',
    description: '自主智能体框架、浏览器自动化、多智能体编排与记忆系统',
  },
  mcp_tooling: {
    label: 'MCP & 工具协议',
    shortLabel: 'MCP 工具',
    description: 'Model Context Protocol 服务端、客户端桥接与 Agent 工具链',
  },
  coding_ai: {
    label: 'AI 编程与研发',
    shortLabel: 'AI 编程',
    description: '代码助手、SKILL 技能包、代码审查、自动化测试与终端研发工具',
  },
  rag: {
    label: 'RAG & 知识检索',
    shortLabel: 'RAG 检索',
    description: '文档解析、向量检索、知识图谱与上下文工程引擎',
  },
  llm_finetune: {
    label: '模型训练与微调',
    shortLabel: '模型微调',
    description: '开源基座模型、LoRA/RL 微调套件、合成数据与对齐框架',
  },
  multimodal: {
    label: '多模态 · 语音视觉',
    shortLabel: '多模态',
    description: '语音合成/识别、图像视频生成、VLM 视觉理解与实时交互',
  },
  infra: {
    label: '推理引擎与基建',
    shortLabel: '推理基建',
    description: '本地/云端推理加速、LLM 网关、可观测性与安全评测沙盒',
  },
};

export const AGY_TYPE_META: Record<
  AgyIntegrationType,
  {
    label: string;
    badgeText: string;
    accentClass: string;
    description: string;
  }
> = {
  mcp_server: {
    label: 'MCP Server 工具服务',
    badgeText: 'MCP Server',
    accentClass: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
    description: '直接接入 Antigravity mcp_config.json 或独立插件包，扩展外部工具调用能力',
  },
  native_plugin_skill: {
    label: '原生 Plugin / Skill 技能',
    badgeText: 'Native Skill / Plugin',
    accentClass: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    description: '包含 SKILL.md、plugin.json 或 AGENTS.md，支持按需渐进加载且零常驻冗余开销',
  },
  cross_agent_migrated: {
    label: '跨生态无缝迁移包',
    badgeText: 'Claude / Cursor 可迁移',
    accentClass: 'text-violet-400 bg-violet-500/10 border-violet-500/30',
    description: '源自 Claude Code / Cursor / Codex 的高价值技能或规则，可一键封装为 Antigravity 插件',
  },
  agent_cli: {
    label: 'Agent 增强 CLI 工具',
    badgeText: 'Agent CLI',
    accentClass: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    description: '专为 AI 编码智能体设计的命令行利器，安装后供 Antigravity 终端直接调用',
  },
};

export const CONTEXT_OVERHEAD_META: Record<
  AgyContextOverhead,
  { label: string; detail: string; dotColor: string }
> = {
  low: {
    label: '极低开销 (按需加载)',
    detail: '采用 Progressive Disclosure 机制，仅在激活时注入上下文',
    dotColor: 'bg-emerald-400',
  },
  medium: {
    label: '适中开销 (工具暴露)',
    detail: '挂载精简 MCP 工具 Schema，日常对话几乎不挤占窗口',
    dotColor: 'bg-sky-400',
  },
  high: {
    label: '较高开销 (多工具/常驻)',
    detail: '包含大量工具定义或常驻规则，建议封装为独立插件按需开关',
    dotColor: 'bg-amber-400',
  },
};
