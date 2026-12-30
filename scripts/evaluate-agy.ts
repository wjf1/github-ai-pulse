import { GoogleGenAI } from '@google/genai';
import * as fs from 'fs';
import * as path from 'path';
import {
  AgyContextOverhead,
  AgyIntegrationType,
  AgyRecommendation,
  AgyTransportOrFormat,
  CATEGORY_META,
  ProjectCategory,
  TrendingProject,
} from '../src/lib/schema';
import { classifyCategory, RawRepoCandidate } from './fetch-github';

function toKebabSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'agy-plugin';
}

function extractEnvVars(text: string): string[] {
  const matches = text.match(/\b[A-Z][A-Z0-9_]{2,}_(?:API_KEY|TOKEN|SECRET|KEY|HOST|URL)\b/g) || [];
  const blacklist = new Set(['GITHUB_TOKEN_EXAMPLE', 'YOUR_API_KEY', 'API_KEY']);
  const unique = Array.from(new Set(matches)).filter((k) => !blacklist.has(k));
  return unique.slice(0, 4);
}

function detectNpmPackageName(packageJsonText?: string, readme = ''): string | undefined {
  if (packageJsonText) {
    try {
      const pkg = JSON.parse(packageJsonText) as {
        name?: string;
        private?: boolean;
        bin?: unknown;
      };
      if (pkg.name && !pkg.private) {
        return pkg.name;
      }
    } catch {
      // ignore invalid json
    }
  }
  const ignoredClis = new Set(['skills', 'skill', 'mcp-remote', 'tsx', 'ts-node', 'playwright']);
  const regex = /npx\s+(?:-y\s+)?(@?[a-z0-9][\w./-]*)/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(readme)) !== null) {
    const candidate = match[1];
    if (candidate && !ignoredClis.has(candidate.toLowerCase()) && !candidate.startsWith('create-')) {
      return candidate;
    }
  }
  return undefined;
}

function detectPythonPackageName(pyprojectText?: string, readme = ''): string | undefined {
  const uvxMatch = readme.match(/uvx\s+(?:--from\s+)?([a-z0-9][\w.-]*)/i);
  if (uvxMatch?.[1]) return uvxMatch[1];
  if (pyprojectText) {
    const nameMatch = pyprojectText.match(/^\s*name\s*=\s*["']([^"']+)["']/m);
    if (nameMatch?.[1]) return nameMatch[1];
  }
  return undefined;
}

export function evaluateAntigravityFit(
  repo: RawRepoCandidate,
  category: ProjectCategory
): AgyRecommendation | undefined {
  const readmeLower = repo.readmeExcerpt.toLowerCase();
  const descLower = repo.description.toLowerCase();
  const combined = `${repo.name.toLowerCase()} ${descLower} ${repo.topics.join(' ').toLowerCase()} ${readmeLower}`;
  const pathsLower = repo.treePaths.map((p) => p.toLowerCase());

  const hasPluginJson = pathsLower.some((p) => p === 'plugin.json' || p.endsWith('/plugin.json'));
  const hasSkillMd =
    pathsLower.some((p) => p === 'skill.md' || p.endsWith('/skill.md')) ||
    combined.includes('skill.md');
  const hasAgentsOrGeminiMd = pathsLower.some(
    (p) => p === 'agents.md' || p === 'gemini.md' || p.startsWith('.agents/')
  );
  const hasClaudeArtifacts =
    pathsLower.some(
      (p) =>
        p.startsWith('.claude') ||
        p.includes('claude-plugin') ||
        p === 'claude.md' ||
        p.includes('/commands/')
    ) ||
    repo.topics.includes('claude-code') ||
    combined.includes('claude code skill') ||
    combined.includes('claude code plugin');
  const hasCursorRules =
    pathsLower.some((p) => p.startsWith('.cursor/rules') || p.endsWith('.mdc')) ||
    combined.includes('.cursor/rules');

  const hasExplicitAgentsSkills = pathsLower.some(
    (p) => p.startsWith('.agents/skills/') || p.startsWith('skills/')
  );
  const hasExplicitMcpFile = pathsLower.some(
    (p) => p === 'mcp_config.json' || p === '.mcp.json' || p.endsWith('/mcp.json')
  );
  const hasMcpSdk =
    hasExplicitMcpFile ||
    Boolean(repo.packageJsonText && repo.packageJsonText.includes('@modelcontextprotocol')) ||
    Boolean(
      repo.pyprojectText &&
        (repo.pyprojectText.includes('fastmcp') || repo.pyprojectText.includes('"mcp"'))
    ) ||
    descLower.includes('mcp server') ||
    descLower.includes('mcp for ') ||
    descLower.includes('and mcp') ||
    repo.topics.includes('mcp') ||
    repo.topics.includes('mcp-server');

  const hasCliBin =
    Boolean(repo.packageJsonText && repo.packageJsonText.includes('"bin"')) ||
    Boolean(repo.pyprojectText && repo.pyprojectText.includes('[project.scripts]')) ||
    combined.includes('cli for ai') ||
    combined.includes('coding agent') ||
    combined.includes('npx ') ||
    combined.includes('uvx ');

  let integrationType: AgyIntegrationType | null = null;
  let transportOrFormat: AgyTransportOrFormat = 'stdio';
  let contextOverhead: AgyContextOverhead = 'medium';

  if (hasPluginJson || hasExplicitAgentsSkills) {
    integrationType = 'native_plugin_skill';
    transportOrFormat = hasPluginJson ? 'plugin_json' : 'skill_md';
    contextOverhead = 'low';
  } else if (hasMcpSdk) {
    integrationType = 'mcp_server';
    if (combined.includes('streamable http') || combined.includes('/mcp"')) {
      transportOrFormat = 'streamable_http';
    } else if (combined.includes('/sse') && !combined.includes('stdio')) {
      transportOrFormat = 'sse_bridge';
    } else {
      transportOrFormat = 'stdio';
    }
    contextOverhead = 'medium';
  } else if (hasSkillMd && !hasClaudeArtifacts) {
    integrationType = 'native_plugin_skill';
    transportOrFormat = 'skill_md';
    contextOverhead = 'low';
  } else if (hasClaudeArtifacts || hasCursorRules || hasSkillMd) {
    integrationType = 'cross_agent_migrated';
    transportOrFormat = hasCursorRules
      ? 'cursor_rules'
      : hasSkillMd
        ? 'skill_md'
        : 'claude_plugin';
    contextOverhead = hasCursorRules ? 'medium' : 'low';
  } else if (
    hasCliBin &&
    (category === 'coding_ai' || category === 'agent' || category === 'rag') &&
    (combined.includes('agent') ||
      combined.includes('claude') ||
      combined.includes('llm') ||
      combined.includes('context') ||
      combined.includes('browser') ||
      combined.includes('scrape'))
  ) {
    integrationType = 'agent_cli';
    transportOrFormat = 'cli';
    contextOverhead = 'low';
  }

  if (!integrationType) {
    return undefined;
  }

  const pluginSlug = toKebabSlug(repo.name.replace(/^mcp-server-|^server-|-mcp$/i, '') || repo.name);
  const npmPkg = detectNpmPackageName(repo.packageJsonText, repo.readmeExcerpt);
  const pyPkg = detectPythonPackageName(repo.pyprojectText, repo.readmeExcerpt);
  const envVars = extractEnvVars(repo.readmeExcerpt);
  const requiresApiKey = envVars.length > 0;
  const macOnly =
    combined.includes('macos only') ||
    combined.includes('apple silicon only') ||
    descLower.includes('for macos') ||
    repo.language === 'Swift';
  const windowsCompatible = !macOnly;

  // Compute 4-dimension score
  let readiness = 22;
  if (npmPkg || pyPkg || integrationType === 'native_plugin_skill' || hasSkillMd) readiness += 8;
  if (windowsCompatible) readiness += 3;
  if (!requiresApiKey) readiness += 2;
  readiness = Math.min(35, readiness);

  let capabilityGain = 21;
  if (integrationType === 'mcp_server' || integrationType === 'native_plugin_skill') capabilityGain += 5;
  if (repo.starsDelta24h >= 100 || repo.stars >= 1500) capabilityGain += 3;
  capabilityGain = Math.min(30, capabilityGain);

  const contextEfficiency =
    contextOverhead === 'low' ? 19 : contextOverhead === 'medium' ? 16 : 12;

  let healthAndSecurity = 10;
  if (repo.license) healthAndSecurity += 3;
  if (repo.stars >= 300) healthAndSecurity += 2;
  healthAndSecurity = Math.min(15, healthAndSecurity);

  const fitScore = readiness + capabilityGain + contextEfficiency + healthAndSecurity;

  // Prerequisites
  const prerequisites: string[] = [];
  if (integrationType === 'mcp_server' || integrationType === 'agent_cli') {
    if (npmPkg || repo.language === 'TypeScript' || repo.language === 'JavaScript') {
      prerequisites.push('Node.js 18+ (支持 npx 免全局安装)');
    } else if (pyPkg || repo.language === 'Python') {
      prerequisites.push('Python 3.10+ / uv (推荐使用 uvx 启动)');
    } else {
      prerequisites.push(`${repo.language} 运行环境或官方 Release 二进制`);
    }
  } else {
    prerequisites.push('纯 Markdown / JSON 配置（零额外运行时依赖）');
  }
  if (requiresApiKey) {
    prerequisites.push(`需准备环境变量: ${envVars.join(', ')}`);
  }

  // Generate compliant Antigravity config snippet
  let configFilename = 'plugin.json';
  let configSnippet = '';

  if (integrationType === 'mcp_server') {
    configFilename = 'mcp_config.json';
    const serverKey = `${pluginSlug}-mcp`;
    const command = npmPkg ? 'npx' : pyPkg ? 'uvx' : 'npx';
    const args = npmPkg ? ['-y', npmPkg] : pyPkg ? [pyPkg] : ['-y', `${repo.owner}/${repo.name}`];

    const serverEntry: Record<string, unknown> =
      transportOrFormat === 'sse_bridge'
        ? {
            command: 'npx',
            args: ['-y', 'mcp-remote', `https://your-endpoint.example.com/sse`],
          }
        : {
            command,
            args,
          };

    if (requiresApiKey) {
      const envObj: Record<string, string> = {};
      const variablesArr: Array<Record<string, string>> = [];
      for (const v of envVars) {
        envObj[v] = `\${${v}}`;
        variablesArr.push({
          name: v,
          title: v.replace(/_/g, ' '),
          description: `用于 ${repo.name} 服务认证的 ${v} 密钥`,
        });
      }
      serverEntry.env = envObj;
      serverEntry.variables = variablesArr;
    }

    configSnippet = JSON.stringify(
      {
        mcpServers: {
          [serverKey]: serverEntry,
        },
      },
      null,
      2
    );
  } else {
    configFilename = 'plugin.json';
    configSnippet = JSON.stringify(
      {
        name: pluginSlug,
        displayName: repo.name,
        version: '1.0.0',
        description:
          repo.description.slice(0, 140) ||
          `${repo.name} integration packaged for Antigravity.`,
        repository: repo.url,
        suggestedPrompts: [
          `使用 ${repo.name} 技能分析当前工作区并给出执行建议`,
          `按照 ${repo.name} 最佳实践检查当前代码改动`,
          `展示 ${repo.name} 插件支持的核心工作流`,
        ],
      },
      null,
      2
    );
  }

  const detectedFiles = repo.treePaths
    .filter((p) =>
      /^(plugin\.json|mcp_config\.json|\.mcp\.json|skill\.md|agents\.md|gemini\.md|claude\.md|package\.json|pyproject\.toml)$/i.test(
        path.posix.basename(p)
      ) ||
      p.toLowerCase().includes('skills/') ||
      p.toLowerCase().includes('.cursor/rules') ||
      p.toLowerCase().includes('.claude')
    )
    .slice(0, 6);
  if (detectedFiles.length === 0) {
    if (hasAgentsOrGeminiMd) detectedFiles.push('AGENTS.md');
    detectedFiles.push('README.md');
  }

  const typeLabelMap: Record<AgyIntegrationType, string> = {
    mcp_server: 'MCP Server 服务插件（含 plugin.json 与 mcp_config.json）',
    native_plugin_skill: '原生 Antigravity 技能插件（含 plugin.json 与 skills/*/SKILL.md）',
    cross_agent_migrated:
      'Antigravity 迁移插件（自动将其中的 Claude Code / Cursor 技能与规则转换为符合 Antigravity 规范的 skills/*/SKILL.md 或 rules/AGENTS.md）',
    agent_cli:
      'Antigravity CLI 辅助技能插件（指导检查/安装该 CLI 并编写对应的 skills/' +
      pluginSlug +
      '/SKILL.md 调用手册）',
  };

  const installPrompt = `请帮我将 GitHub 开源项目 ${repo.url} 封装并安装为我的全局 Antigravity 插件，目标目录为 ~/.gemini/config/plugins/${pluginSlug}/。具体要求：
1. 读取该仓库的 README 与配置文件，将其封装为 ${typeLabelMap[integrationType]}；
2. 严格遵守 Antigravity plugin.json 与 mcp_config.json 字段规范${requiresApiKey ? `（将 ${envVars.join(', ')} 声明到 variables 数组中供我在插件页填写）` : ''}；
3. 安装校验完成后，返回插件管理链接 [\`${pluginSlug}\`](customization://${pluginSlug}) 及启用说明。`;

  const workspaceInstallPrompt = `请参考 GitHub 项目 ${repo.url}，将其核心能力集成到当前工作区的 .agents/ 目录中（例如创建 .agents/skills/${pluginSlug}/SKILL.md${integrationType === 'mcp_server' ? ' 并给出工作区 MCP 配置指引' : ''}），以便仅在当前代码库生效并随 Git 共享。`;

  const setupNotesZh: string[] = [];
  if (integrationType === 'mcp_server') {
    setupNotesZh.push(
      `建议封装至 ~/.gemini/config/plugins/${pluginSlug}/mcp_config.json，可通过插件开关一键启停，避免长期占用工具列表。`
    );
  }
  if (requiresApiKey) {
    setupNotesZh.push(
      `由于声明了模板变量 (${envVars.join(', ')})，插件首次创建后默认处于关闭状态，请在 customization://${pluginSlug} 页面填入密钥后开启。`
    );
  } else {
    setupNotesZh.push('无需配置第三方 API Key，落盘后下一轮对话即可被 Antigravity 自动发现并按需调用。');
  }
  if (windowsCompatible) {
    setupNotesZh.push('兼容 Windows PowerShell 与 macOS / Linux 环境。');
  } else {
    setupNotesZh.push('注意：该项目依赖 macOS 原生环境，Windows 下建议通过远程环境或替代方案运行。');
  }

  const whyInstallMap: Record<AgyIntegrationType, string> = {
    mcp_server: `为 Antigravity 直接扩展 ${repo.name} 外部工具调用能力，基于标准 MCP 协议通信，无需手写胶水脚本即可在对话中驱动外部数据或服务。`,
    native_plugin_skill: `提供结构化 SKILL 工作流规范，完美契合 Antigravity 渐进式披露（Progressive Disclosure）机制，平时零上下文负担，触发时赋予专家级SOP。`,
    cross_agent_migrated: `社区高口碑 Agent 技能/规则库，目录结构清晰，可无损转换为 Antigravity 本地插件包，一键解锁成熟提示词工程与领域约束。`,
    agent_cli: `面向 AI 编程智能体优化的命令行工具，安装后可显著提升 Antigravity 在终端执行复杂上下文提取、自动化验证或外部交互时的效率。`,
  };

  return {
    isRecommended: fitScore >= 72,
    fitScore,
    scoreBreakdown: {
      readiness,
      capabilityGain,
      contextEfficiency,
      healthAndSecurity,
    },
    integrationType,
    transportOrFormat,
    contextOverhead,
    windowsCompatible,
    requiresApiKey,
    requiredEnvVars: envVars,
    prerequisites,
    pluginSlug,
    whyInstall: whyInstallMap[integrationType],
    installPrompt,
    workspaceInstallPrompt,
    configFilename,
    configSnippet,
    setupNotesZh,
    detectedFiles,
  };
}

export interface CuratedOverride {
  category?: ProjectCategory;
  oneLineSummaryZh?: string;
  painPointSolvedZh?: string;
  architectureSummaryZh?: string;
  highlightsZh?: string[];
  limitationsOrNotesZh?: string;
  targetUsersZh?: string;
  tags?: string[];
  whyInstall?: string;
  configSnippet?: string;
}

export function loadCuratedOverrides(): Record<string, CuratedOverride> {
  const overridePath = path.join(process.cwd(), 'data', 'curated-overrides.json');
  if (!fs.existsSync(overridePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(overridePath, 'utf-8')) as Record<string, CuratedOverride>;
  } catch {
    return {};
  }
}

function buildHeuristicChineseCopy(
  repo: RawRepoCandidate,
  category: ProjectCategory,
  agy?: AgyRecommendation
) {
  const catLabel = CATEGORY_META[category].shortLabel;
  const cleanDesc = repo.description.trim();

  const oneLineSummaryZh = cleanDesc
    ? `围绕「${catLabel}」场景的高热度开源项目（${repo.language}）：${cleanDesc}`
    : `${repo.owner} 开源的 ${catLabel} 工具与框架，近期在 GitHub 社区获得显著关注。`;

  const painPointMap: Record<ProjectCategory, string> = {
    agent: '解决传统单轮大模型无法自主规划多步任务、缺乏持久化状态记忆与跨工具协同闭环的问题。',
    mcp_tooling:
      '消除 AI 智能体接入外部数据源与开发工具时的重复适配成本，基于统一 MCP 标准实现即插即用。',
    coding_ai:
      '解决 AI 编程助手在大型代码库中缺乏工程规范约束、重复踩坑以及复杂工作流难以标准化复用的痛点。',
    rag: '针对复杂非结构化文档解析失真、长上下文检索召回率低与幻觉难以溯源的核心难题提供开箱方案。',
    llm_finetune:
      '大幅降低开源大模型领域微调、强化学习对齐（RL/GRPO）与显存优化的工程门槛和算力成本。',
    multimodal:
      '打通语音、视觉与文本跨模态实时理解与生成链路，降低本地与生产环境部署多模态模型的复杂度。',
    infra:
      '攻克大模型高并发推理延迟、网关路由治理、评测基准自动化与沙盒安全隔离等底层基础设施挑战。',
  };

  const architectureSummaryZh = `基于 ${repo.language} 构建${
    repo.license ? `（${repo.license} 协议）` : ''
  }，${
    agy
      ? `具备清晰的 Agent 生态集成接口（探测到 ${agy.detectedFiles.join(' / ')}），可直接与 Antigravity 工作流协同。`
      : '采用模块化架构设计，提供完善的配置接口与扩展能力，便于嵌入现有 AI 应用栈。'
  }`;

  const highlightsZh: string[] = [
    `社区增长强劲：总计 ${repo.stars.toLocaleString()} Stars，单日热度增量 +${repo.starsDelta24h.toLocaleString()} ★`,
    agy
      ? `支持以「${agy.integrationType === 'mcp_server' ? 'MCP Server' : agy.integrationType === 'native_plugin_skill' ? '原生 Skill/Plugin' : agy.integrationType === 'cross_agent_migrated' ? '跨生态插件迁移' : 'Agent CLI'}」形态接入 Antigravity（适配度 ${agy.fitScore}/100）`
      : `聚焦 ${CATEGORY_META[category].label} 核心链路，采用 ${repo.language} 实现高性能与易扩展平衡`,
    repo.topics.length > 0
      ? `核心技术标签覆盖：${repo.topics.slice(0, 5).join('、')}`
      : '提供清晰的快速上手文档与标准开源工程结构',
  ];

  const targetUsersZh = agy
    ? '重度使用 Antigravity 等 AI 编程智能体的开发者、全栈工程师与效率工具构建者'
    : `从事 ${CATEGORY_META[category].label} 研发的 AI 工程师、架构师与技术探索者`;

  return {
    oneLineSummaryZh,
    painPointSolvedZh: painPointMap[category],
    architectureSummaryZh,
    highlightsZh,
    targetUsersZh,
  };
}

interface LlmEnrichmentResult {
  category?: ProjectCategory;
  oneLineSummaryZh: string;
  painPointSolvedZh: string;
  architectureSummaryZh: string;
  highlightsZh: string[];
  limitationsOrNotesZh?: string;
  targetUsersZh: string;
  tags?: string[];
  whyInstall?: string;
}

async function enrichViaGemini(
  repo: RawRepoCandidate,
  agy?: AgyRecommendation
): Promise<LlmEnrichmentResult | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const prompt = `你是一位资深 AI 架构师与 Antigravity 插件生态专家。请分析以下 GitHub AI 热点项目，输出结构化 JSON 中文深度解读（禁止输出 Markdown 代码块，仅输出合法 JSON）：

项目ID: ${repo.id}
语言: ${repo.language}
Stars: ${repo.stars} (+${repo.starsDelta24h} today)
原始简介: ${repo.description}
Topics: ${repo.topics.join(', ')}
探测到的文件: ${repo.treePaths.slice(0, 35).join(', ')}
是否可安装至 Antigravity: ${agy ? `是 (${agy.integrationType}, 评分 ${agy.fitScore})` : '否'}
README 摘要:
${repo.readmeExcerpt.slice(0, 2800)}

请返回如下 JSON 字段：
{
  "oneLineSummaryZh": "45字以内精准中文一句话核心定位（不要套话，直接讲清楚它是什么、做什么）",
  "painPointSolvedZh": "60字以内说明它解决了开发者或AI落地的什么具体痛点",
  "architectureSummaryZh": "80字以内概括其核心技术实现机制或架构设计亮点",
  "highlightsZh": ["亮点1（精炼具体）", "亮点2", "亮点3"],
  "limitationsOrNotesZh": "45字以内客观指出使用门槛、平台限制或注意事项",
  "targetUsersZh": "适用人群描述",
  "tags": ["中文或技术短标签1", "标签2", "标签3"]${
    agy
      ? `,\n  "whyInstall": "60字以内说明为什么强烈推荐将它安装进 Antigravity，能带来什么具体能力加成"`
      : ''
  }
}`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });
    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as LlmEnrichmentResult;
  } catch (err) {
    console.warn(`[Gemini] Failed to enrich ${repo.id}:`, err);
    return null;
  }
}

export async function buildTrendingProject(
  repo: RawRepoCandidate,
  overrides: Record<string, CuratedOverride>
): Promise<TrendingProject> {
  const override = overrides[repo.id];
  const category = override?.category || classifyCategory(repo);
  const agy = evaluateAntigravityFit(repo, category);

  const llmResult = await enrichViaGemini(repo, agy);
  const heuristic = buildHeuristicChineseCopy(repo, category, agy);

  if (agy) {
    if (llmResult?.whyInstall) agy.whyInstall = llmResult.whyInstall;
    if (override?.whyInstall) agy.whyInstall = override.whyInstall;
    if (override?.configSnippet) agy.configSnippet = override.configSnippet;
  }

  const baseTags = Array.from(
    new Set([
      ...(override?.tags || []),
      ...(llmResult?.tags || []),
      ...repo.topics.slice(0, 4),
      repo.language !== 'Unknown' ? repo.language : '',
    ].filter(Boolean))
  ).slice(0, 5);

  return {
    id: repo.id,
    owner: repo.owner,
    name: repo.name,
    url: repo.url,
    homepage: repo.homepage,
    avatarUrl: repo.avatarUrl,
    stars: repo.stars,
    starsDelta24h: repo.starsDelta24h,
    starsDelta7d: repo.starsDelta7d,
    forks: repo.forks,
    openIssues: repo.openIssues,
    language: repo.language,
    license: repo.license,
    createdAt: repo.createdAt,
    pushedAt: repo.pushedAt,
    track: agy && repo.track === 'agy_radar' ? 'agy_radar' : repo.track,
    category,
    descriptionRaw: repo.description,
    oneLineSummaryZh:
      override?.oneLineSummaryZh || llmResult?.oneLineSummaryZh || heuristic.oneLineSummaryZh,
    painPointSolvedZh:
      override?.painPointSolvedZh || llmResult?.painPointSolvedZh || heuristic.painPointSolvedZh,
    architectureSummaryZh:
      override?.architectureSummaryZh ||
      llmResult?.architectureSummaryZh ||
      heuristic.architectureSummaryZh,
    highlightsZh:
      override?.highlightsZh || llmResult?.highlightsZh || heuristic.highlightsZh,
    limitationsOrNotesZh:
      override?.limitationsOrNotesZh ||
      llmResult?.limitationsOrNotesZh ||
      (agy?.requiresApiKey
        ? `需自行准备 ${agy.requiredEnvVars.join(' / ')} 密钥方可完整调用外部服务。`
        : undefined),
    targetUsersZh:
      override?.targetUsersZh || llmResult?.targetUsersZh || heuristic.targetUsersZh,
    tags: baseTags,
    antigravity: agy,
  };
}
