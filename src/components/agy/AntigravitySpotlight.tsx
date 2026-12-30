'use client';

import { RepoAvatar } from '@/components/common/RepoAvatar';
import {
  AGY_TYPE_META,
  AgyIntegrationType,
  CONTEXT_OVERHEAD_META,
  TrendingProject,
} from '@/lib/schema';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  FolderGit2,
  KeyRound,
  MonitorCheck,
  Sparkles,
  Star,
  Terminal,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface AntigravitySpotlightProps {
  projects: TrendingProject[];
  onSelectProject: (project: TrendingProject) => void;
}

export function AntigravitySpotlight({
  projects,
  onSelectProject,
}: AntigravitySpotlightProps) {
  const agyProjects = projects
    .filter((p) => p.antigravity?.isRecommended)
    .sort((a, b) => (b.antigravity?.fitScore || 0) - (a.antigravity?.fitScore || 0));

  const [typeFilter, setTypeFilter] = useState<'all' | AgyIntegrationType>('all');
  const [installScope, setInstallScope] = useState<'global' | 'workspace'>('global');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedConfigId, setExpandedConfigId] = useState<string | null>(null);

  const filtered =
    typeFilter === 'all'
      ? agyProjects
      : agyProjects.filter((p) => p.antigravity?.integrationType === typeFilter);

  const countByType = (t: AgyIntegrationType) =>
    agyProjects.filter((p) => p.antigravity?.integrationType === t).length;

  const handleCopyPrompt = async (proj: TrendingProject) => {
    const agy = proj.antigravity;
    if (!agy) return;
    const text =
      installScope === 'global' ? agy.installPrompt : agy.workspaceInstallPrompt;
    await navigator.clipboard.writeText(text);
    setCopiedId(proj.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleCopySnippet = async (id: string, snippet: string) => {
    await navigator.clipboard.writeText(snippet);
    setCopiedId(`${id}:snippet`);
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <section id="antigravity-spotlight" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-gradient-to-b from-cyan-500/[0.07] via-card to-card p-5 shadow-lg shadow-cyan-950/10 sm:p-7">
        {/* Top Glow Bar */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400 to-transparent" />

        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold tracking-wide text-cyan-600 dark:text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                ANTIGRAVITY 值得安装项目推荐
              </span>
              <span className="rounded-full border border-border bg-card/80 px-2.5 py-0.5 text-[11px] text-muted-foreground">
                基于目录树探测 SKILL.md · MCP · Claude/Cursor 生态兼容性
              </span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              今日可直装赋能 Antigravity 的精选工具
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              点击「一键复制安装指令」后直接粘贴进 Antigravity 对话框，即可按官方插件规范自动封装并启用，无需手改底层配置。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Global vs Workspace Scope Switcher */}
            <div className="inline-flex items-center rounded-xl border border-border bg-background/80 p-1 text-xs">
              <button
                type="button"
                onClick={() => setInstallScope('global')}
                title="安装到 ~/.gemini/config/plugins/，对本机所有项目生效"
                className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition-all ${
                  installScope === 'global'
                    ? 'bg-cyan-500 text-slate-950 shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                全局插件模式
              </button>
              <button
                type="button"
                onClick={() => setInstallScope('workspace')}
                title="安装到当前仓库 .agents/，随 Git 团队共享"
                className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 font-medium transition-all ${
                  installScope === 'workspace'
                    ? 'bg-cyan-500 text-slate-950 shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <FolderGit2 className="h-3.5 w-3.5" />
                工作区 .agents 模式
              </button>
            </div>

            <Link
              href="/antigravity/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-600 transition-colors hover:bg-cyan-500/20 dark:text-cyan-300"
            >
              查看完整必装生态库
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Integration Type Filter Bar */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/60 pt-4">
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
              typeFilter === 'all'
                ? 'bg-foreground text-background'
                : 'border border-border bg-card text-muted-foreground hover:text-foreground'
            }`}
          >
            全部推荐 ({agyProjects.length})
          </button>

          {(
            [
              'mcp_server',
              'native_plugin_skill',
              'cross_agent_migrated',
              'agent_cli',
            ] as AgyIntegrationType[]
          ).map((t) => {
            const count = countByType(t);
            const meta = AGY_TYPE_META[t];
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                  typeFilter === t
                    ? meta.accentClass + ' font-semibold ring-1 ring-current/30'
                    : 'border-border bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {meta.badgeText} ({count})
              </button>
            );
          })}
        </div>

        {/* Cards Grid */}
        {filtered.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-border bg-background/50 p-10 text-center text-sm text-muted-foreground">
            当前分类下暂无今日新上榜项目，可切换其他分类或前往「完整必装生态库」浏览历史高分推荐。
          </div>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((project) => {
              const agy = project.antigravity!;
              const typeMeta = AGY_TYPE_META[agy.integrationType];
              const ctxMeta = CONTEXT_OVERHEAD_META[agy.contextOverhead];
              const isConfigOpen = expandedConfigId === project.id;
              const isPromptCopied = copiedId === project.id;
              const isSnippetCopied = copiedId === `${project.id}:snippet`;

              return (
                <article
                  key={project.id}
                  className="group flex flex-col justify-between rounded-2xl border border-border/90 bg-background/85 p-5 transition-all hover:-translate-y-0.5 hover:border-cyan-500/45 hover:shadow-lg hover:shadow-cyan-950/15"
                >
                  <div>
                    {/* Card Top: Repo Info + Fit Score */}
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
                              onClick={() => onSelectProject(project)}
                              className="cursor-pointer truncate text-left text-sm font-bold text-foreground hover:text-cyan-500"
                            >
                              {project.name}
                            </button>
                            <a
                              href={project.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`打开 ${project.id} GitHub`}
                              className="shrink-0 text-muted-foreground hover:text-foreground"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </div>
                          <div className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                            <span className="truncate">{project.owner}</span>
                            <span>·</span>
                            <span>{project.language}</span>
                          </div>
                        </div>
                      </div>

                      {/* AGY Score Pill */}
                      <div
                        title="Antigravity 综合适配度评分 (0-100)"
                        className="shrink-0 rounded-xl border border-cyan-500/35 bg-gradient-to-br from-cyan-500/20 to-emerald-500/15 px-2.5 py-1 text-right"
                      >
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                          AGY 适配分
                        </div>
                        <div className="font-mono text-sm font-extrabold text-foreground">
                          {agy.fitScore}
                          <span className="text-[10px] font-normal text-muted-foreground">
                            /100
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Compatibility Badges */}
                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${typeMeta.accentClass}`}
                      >
                        {typeMeta.badgeText}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
                        <span className={`h-1.5 w-1.5 rounded-full ${ctxMeta.dotColor}`} />
                        {agy.contextOverhead === 'low'
                          ? '按需加载·低开销'
                          : agy.contextOverhead === 'medium'
                            ? '适中上下文开销'
                            : '多工具集'}
                      </span>
                      {agy.windowsCompatible && (
                        <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
                          <MonitorCheck className="h-3 w-3 text-emerald-500" />
                          Win/Mac
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
                        <KeyRound className="h-3 w-3 text-amber-500" />
                        {agy.requiresApiKey ? '需密钥' : '免 Key'}
                      </span>
                    </div>

                    {/* One-line Chinese summary */}
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-foreground/90">
                      {project.oneLineSummaryZh}
                    </p>

                    {/* Why Install Highlight Box */}
                    <div className="mt-3 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.05] p-3 text-xs leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                        ⚡ 必装理由：
                      </span>
                      {agy.whyInstall}
                    </div>
                  </div>

                  {/* Card Bottom: Stars + One-Click Copy Actions */}
                  <div className="mt-4 space-y-2.5 border-t border-border/70 pt-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {project.stars.toLocaleString()}
                        </span>
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          +{project.starsDelta24h.toLocaleString()} ★
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="cursor-pointer text-xs font-medium text-cyan-600 hover:underline dark:text-cyan-400"
                      >
                        完整安装向导 →
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(project)}
                        className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                          isPromptCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                        }`}
                      >
                        {isPromptCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            已复制！粘贴给 Antigravity 即可安装
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            复制{installScope === 'global' ? '全局' : '工作区'}安装指令
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedConfigId(isConfigOpen ? null : project.id)
                        }
                        title={`预览 ${agy.configFilename}`}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-border bg-card px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-cyan-500/40"
                      >
                        <Code2 className="h-3.5 w-3.5 text-cyan-500" />
                        配置
                        {isConfigOpen ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </button>
                    </div>

                    {/* Collapsible Inline Config Preview */}
                    {isConfigOpen && (
                      <div className="overflow-hidden rounded-xl border border-border bg-muted/60 animate-fade-in">
                        <div className="flex items-center justify-between border-b border-border px-3 py-1.5 text-[11px] font-mono text-muted-foreground">
                          <span>~/.gemini/config/plugins/{agy.pluginSlug}/{agy.configFilename}</span>
                          <button
                            type="button"
                            onClick={() =>
                              handleCopySnippet(project.id, agy.configSnippet)
                            }
                            className="cursor-pointer font-sans font-semibold text-cyan-600 hover:underline dark:text-cyan-400"
                          >
                            {isSnippetCopied ? '已复制 JSON' : '复制代码'}
                          </button>
                        </div>
                        <pre className="max-h-44 overflow-auto p-3 font-mono text-[11px] leading-relaxed text-foreground">
                          {agy.configSnippet}
                        </pre>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
