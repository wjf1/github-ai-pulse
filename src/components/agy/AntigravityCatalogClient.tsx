'use client';

import { RepoAvatar } from '@/components/common/RepoAvatar';
import { ProjectDetailDrawer } from '@/components/detail/ProjectDetailDrawer';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { CatalogProject } from '@/lib/data';
import {
  AGY_TYPE_META,
  AgyContextOverhead,
  AgyIntegrationType,
  CONTEXT_OVERHEAD_META,
  TrendingProject,
} from '@/lib/schema';
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  FolderGit2,
  KeyRound,
  MonitorCheck,
  Search,
  Sparkles,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface AntigravityCatalogClientProps {
  catalog: CatalogProject[];
  availableDates: string[];
}

export function AntigravityCatalogClient({
  catalog,
  availableDates,
}: AntigravityCatalogClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | AgyIntegrationType>('all');
  const [overheadFilter, setOverheadFilter] = useState<'all' | AgyContextOverhead>('all');
  const [freeKeyOnly, setFreeKeyOnly] = useState(false);
  const [windowsOnly, setWindowsOnly] = useState(false);
  const [installScope, setInstallScope] = useState<'global' | 'workspace'>('global');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<TrendingProject | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((p) => {
      const agy = p.antigravity;
      if (!agy) return false;
      if (typeFilter !== 'all' && agy.integrationType !== typeFilter) return false;
      if (overheadFilter !== 'all' && agy.contextOverhead !== overheadFilter) return false;
      if (freeKeyOnly && agy.requiresApiKey) return false;
      if (windowsOnly && !agy.windowsCompatible) return false;

      if (!q) return true;
      const haystack = [
        p.id,
        p.oneLineSummaryZh,
        agy.whyInstall,
        p.language,
        ...p.tags,
        ...agy.detectedFiles,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [catalog, searchQuery, typeFilter, overheadFilter, freeKeyOnly, windowsOnly]);

  const handleCopyPrompt = async (proj: CatalogProject) => {
    const agy = proj.antigravity;
    if (!agy) return;
    const text =
      installScope === 'global' ? agy.installPrompt : agy.workspaceInstallPrompt;
    await navigator.clipboard.writeText(text);
    setCopiedId(proj.id);
    setTimeout(() => setCopiedId(null), 2400);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        availableDates={availableDates}
        agyTotalCount={catalog.length}
      />

      <main className="flex-1">
        {/* Hero Banner */}
        <section className="relative overflow-hidden border-b border-border/70 bg-radar-grid">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[620px] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/20 via-emerald-500/10 to-indigo-500/15 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
              <div className="max-w-3xl space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-600 dark:text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  ANTIGRAVITY ECOSYSTEM DIRECTORY
                </span>
                <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                  Antigravity 值得安装开源项目精选库
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  持续沉淀每日 GitHub AI 热榜中适配 Antigravity 的高质量 <strong>MCP Server</strong>、<strong>原生 SKILL.md 技能插件</strong>、<strong>Claude Code / Cursor 可迁移规则包</strong> 与 <strong>Agent CLI 工具</strong>。所有配置模板均严格对齐 Antigravity 官方插件规范。
                </p>
              </div>

              {/* Install Scope Switch */}
              <div className="inline-flex shrink-0 items-center self-start rounded-xl border border-border bg-card p-1 text-xs lg:self-auto">
                <button
                  type="button"
                  onClick={() => setInstallScope('global')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 font-semibold transition-all ${
                    installScope === 'global'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  全局安装 (~/.gemini/config/plugins)
                </button>
                <button
                  type="button"
                  onClick={() => setInstallScope('workspace')}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 font-semibold transition-all ${
                    installScope === 'workspace'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <FolderGit2 className="h-3.5 w-3.5" />
                  项目安装 (.agents/)
                </button>
              </div>
            </div>

            {/* Quick How-To Steps */}
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                {
                  step: 'STEP 01',
                  title: '挑选高适配分插件',
                  desc: '参考 AGY 适配分、上下文开销标签与免 Key 标识筛选最契合你工作流的项目。',
                },
                {
                  step: 'STEP 02',
                  title: '一键复制安装指令',
                  desc: '点击卡片上的「复制安装指令」按钮，自动生成遵循 plugin.json 规范的封装提示词。',
                },
                {
                  step: 'STEP 03',
                  title: '粘贴至 Antigravity 自动落盘',
                  desc: '直接发送给 Antigravity，Agent 将自动拉取配置、校验 JSON 并返回 customization:// 管理入口。',
                },
              ].map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-border/80 bg-card/80 p-4 backdrop-blur-xs"
                >
                  <div className="font-mono text-[11px] font-bold text-cyan-500">{s.step}</div>
                  <div className="mt-1 text-xs font-bold text-foreground">{s.title}</div>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Filter Workbench */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
              {/* Search */}
              <div className="relative flex-1 md:max-w-md">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索插件名称、能力描述、SKILL.md、MCP..."
                  className="w-full rounded-xl border border-border bg-background py-2 pr-8 pl-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Checkboxes */}
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={freeKeyOnly}
                    onChange={(e) => setFreeKeyOnly(e.target.checked)}
                    className="accent-cyan-500"
                  />
                  <KeyRound className="h-3.5 w-3.5 text-amber-500" />
                  仅看免 API Key
                </label>

                <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 font-medium text-foreground">
                  <input
                    type="checkbox"
                    checked={windowsOnly}
                    onChange={(e) => setWindowsOnly(e.target.checked)}
                    className="accent-cyan-500"
                  />
                  <MonitorCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Windows PowerShell 兼容
                </label>
              </div>
            </div>

            {/* Integration Type & Context Overhead Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-semibold text-muted-foreground">接入形态:</span>
                <button
                  type="button"
                  onClick={() => setTypeFilter('all')}
                  className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    typeFilter === 'all'
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  全部 ({catalog.length})
                </button>
                {(
                  [
                    'mcp_server',
                    'native_plugin_skill',
                    'cross_agent_migrated',
                    'agent_cli',
                  ] as AgyIntegrationType[]
                ).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium ${
                      typeFilter === t
                        ? 'bg-cyan-500/15 font-semibold text-cyan-600 dark:text-cyan-300'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {AGY_TYPE_META[t].badgeText}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-semibold text-muted-foreground">上下文占用:</span>
                {(
                  [
                    { id: 'all', label: '不限' },
                    { id: 'low', label: '极低 (按需渐进)' },
                    { id: 'medium', label: '适中 (MCP工具)' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setOverheadFilter(item.id)}
                    className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium ${
                      overheadFilter === item.id
                        ? 'bg-emerald-500/15 font-semibold text-emerald-600 dark:text-emerald-300'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Catalog Cards Grid */}
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project) => {
              const agy = project.antigravity!;
              const typeMeta = AGY_TYPE_META[agy.integrationType];
              const ctxMeta = CONTEXT_OVERHEAD_META[agy.contextOverhead];
              const isCopied = copiedId === project.id;

              return (
                <article
                  key={project.id}
                  className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-cyan-500/45 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <RepoAvatar
                          src={project.avatarUrl}
                          owner={project.owner}
                          sizeClass="h-10 w-10 rounded-xl"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedProject(project)}
                              className="cursor-pointer truncate text-left text-sm font-bold text-foreground hover:text-cyan-500"
                            >
                              {project.name}
                            </button>
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-muted-foreground hover:text-foreground"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                          <div className="font-mono text-[11px] text-muted-foreground">
                            {project.owner} · 收录于 {project.lastUpdatedDate}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 rounded-xl bg-cyan-500/15 px-2.5 py-1 text-right font-mono text-sm font-extrabold text-cyan-600 dark:text-cyan-300">
                        {agy.fitScore}分
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${typeMeta.accentClass}`}
                      >
                        {typeMeta.badgeText}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-0.5 text-[11px] text-muted-foreground">
                        <span className={`h-1.5 w-1.5 rounded-full ${ctxMeta.dotColor}`} />
                        {ctxMeta.label}
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-relaxed text-foreground">
                      {project.oneLineSummaryZh}
                    </p>

                    <div className="mt-3 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.04] p-3 text-xs leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                        推荐理由：
                      </span>
                      {agy.whyInstall}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2.5 border-t border-border/60 pt-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {project.stars.toLocaleString()}
                        </span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          +{project.starsDelta24h.toLocaleString()} ★
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        plugins/{agy.pluginSlug}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(project)}
                        className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                          isCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            已复制安装指令
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            一键复制安装指令
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:border-cyan-500/40"
                      >
                        <Code2 className="h-3.5 w-3.5 text-cyan-500" />
                        配置详情
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <ProjectDetailDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
