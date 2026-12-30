'use client';

import { RepoAvatar } from '@/components/common/RepoAvatar';
import {
  AGY_TYPE_META,
  CATEGORY_META,
  CONTEXT_OVERHEAD_META,
  TrendingProject,
} from '@/lib/schema';
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  FileCode,
  FolderGit2,
  GitFork,
  Globe,
  KeyRound,
  Layers,
  MonitorCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

interface ProjectDetailDrawerProps {
  project: TrendingProject | null;
  onClose: () => void;
}

export function ProjectDetailDrawer({
  project,
  onClose,
}: ProjectDetailDrawerProps) {
  const [installTab, setInstallTab] = useState<'global' | 'workspace' | 'config'>('global');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (project) {
      window.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  const agy = project.antigravity;
  const catMeta = CATEGORY_META[project.category];

  const copyText = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-2xl flex-col border-l border-border bg-card shadow-2xl animate-slide-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border px-6 py-5">
          <div className="flex items-start gap-3.5">
            <RepoAvatar
              src={project.avatarUrl}
              owner={project.owner}
              sizeClass="h-12 w-12 rounded-xl"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-foreground">{project.id}</h2>
                <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                  {catMeta.label}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {project.descriptionRaw || project.oneLineSummaryZh}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="关闭详情抽屉"
            className="cursor-pointer rounded-xl border border-border p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* Action Links & Metrics Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-muted/40 p-4">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5 font-mono font-bold text-foreground">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {project.stars.toLocaleString()}
              </div>
              <div className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                +{project.starsDelta24h.toLocaleString()} ★ 今日新增
              </div>
              <div className="flex items-center gap-1 font-mono text-muted-foreground">
                <GitFork className="h-3.5 w-3.5" />
                {project.forks.toLocaleString()}
              </div>
              <span className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-muted-foreground">
                {project.language}
              </span>
              {project.license && (
                <span className="text-muted-foreground">{project.license}</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {project.homepage && (
                <a
                  href={
                    /^https?:\/\//i.test(project.homepage)
                      ? project.homepage
                      : `https://${project.homepage}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground hover:border-cyan-500/40"
                >
                  <Globe className="h-3.5 w-3.5 text-cyan-500" />
                  官网 / 文档
                </a>
              )}
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-foreground px-3.5 py-1.5 text-xs font-semibold text-background transition-opacity hover:opacity-90"
              >
                前往 GitHub 仓库
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Antigravity Installation Workbench (Highlighted if compatible) */}
          {agy && (
            <div className="rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-cyan-500/8 via-card to-indigo-500/5 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-500">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-foreground">
                      Antigravity 专属适配评估与一键安装工作台
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {AGY_TYPE_META[agy.integrationType].description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      AGY_TYPE_META[agy.integrationType].accentClass
                    }`}
                  >
                    {AGY_TYPE_META[agy.integrationType].badgeText}
                  </span>
                  <div className="rounded-xl bg-cyan-500 px-3 py-1 font-mono text-sm font-extrabold text-slate-950">
                    AGY {agy.fitScore} / 100
                  </div>
                </div>
              </div>

              {/* Why Install */}
              <div className="mt-4 rounded-xl border border-cyan-500/20 bg-card/90 p-3.5 text-xs leading-relaxed text-foreground">
                <span className="font-semibold text-cyan-600 dark:text-cyan-400">
                  推荐安装理由：
                </span>
                {agy.whyInstall}
              </div>

              {/* 4-Dimension Score Breakdown */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  { label: '开箱即用度', val: agy.scoreBreakdown.readiness, max: 35 },
                  { label: '能力增益度', val: agy.scoreBreakdown.capabilityGain, max: 30 },
                  { label: '上下文友好', val: agy.scoreBreakdown.contextEfficiency, max: 20 },
                  { label: '安全与健康', val: agy.scoreBreakdown.healthAndSecurity, max: 15 },
                ].map((dim) => (
                  <div
                    key={dim.label}
                    className="rounded-xl border border-border/80 bg-card/80 p-2.5"
                  >
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span>{dim.label}</span>
                      <span className="font-mono font-semibold text-foreground">
                        {dim.val}/{dim.max}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                        style={{ width: `${Math.round((dim.val / dim.max) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Environment & Context Metadata Pills */}
              <div className="mt-4 flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-muted-foreground">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      CONTEXT_OVERHEAD_META[agy.contextOverhead].dotColor
                    }`}
                  />
                  {CONTEXT_OVERHEAD_META[agy.contextOverhead].label}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-muted-foreground">
                  <MonitorCheck className="h-3.5 w-3.5 text-emerald-500" />
                  {agy.windowsCompatible ? 'Windows / macOS / Linux 兼容' : '仅限 macOS / Unix'}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-muted-foreground">
                  <KeyRound className="h-3.5 w-3.5 text-amber-500" />
                  {agy.requiresApiKey
                    ? `需密钥: ${agy.requiredEnvVars.join(', ')}`
                    : '免第三方 API Key'}
                </span>
              </div>

              {/* Detected Repo Files */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-muted-foreground">探测到的仓库集成信号:</span>
                {agy.detectedFiles.map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/70 px-2 py-0.5 font-mono text-[11px] text-foreground"
                  >
                    <FileCode className="h-3 w-3 text-cyan-500" />
                    {f}
                  </span>
                ))}
              </div>

              {/* Tabbed Installer Box */}
              <div className="mt-5 overflow-hidden rounded-xl border border-border bg-card">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/50 px-3 py-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setInstallTab('global')}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        installTab === 'global'
                          ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Terminal className="mr-1 inline h-3.5 w-3.5" />
                      全局插件安装指令
                    </button>
                    <button
                      type="button"
                      onClick={() => setInstallTab('workspace')}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        installTab === 'workspace'
                          ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <FolderGit2 className="mr-1 inline h-3.5 w-3.5" />
                      项目 .agents/ 集成指令
                    </button>
                    <button
                      type="button"
                      onClick={() => setInstallTab('config')}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        installTab === 'config'
                          ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <Code2 className="mr-1 inline h-3.5 w-3.5" />
                      {agy.configFilename} 模板
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        installTab,
                        installTab === 'global'
                          ? agy.installPrompt
                          : installTab === 'workspace'
                            ? agy.workspaceInstallPrompt
                            : agy.configSnippet
                      )
                    }
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-cyan-600 px-3 py-1 text-xs font-semibold text-white hover:bg-cyan-500"
                  >
                    {copiedKey === installTab ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        已复制！直接粘贴给 Antigravity
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        一键复制
                      </>
                    )}
                  </button>
                </div>

                <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-foreground">
                  {installTab === 'global'
                    ? agy.installPrompt
                    : installTab === 'workspace'
                      ? agy.workspaceInstallPrompt
                      : agy.configSnippet}
                </pre>
              </div>

              {/* Setup Notes */}
              <ul className="mt-3.5 space-y-1.5 text-xs text-muted-foreground">
                {agy.setupNotesZh.map((note, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-500" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AI Deep Technical Breakdown */}
          <div className="space-y-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
              <Layers className="h-4 w-4 text-indigo-500" />
              AI 深度解读与技术拆解
            </h3>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="text-xs font-semibold text-foreground">🎯 核心定位</div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {project.oneLineSummaryZh}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="text-xs font-semibold text-foreground">💡 解决的核心痛点</div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {project.painPointSolvedZh}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <Cpu className="h-3.5 w-3.5 text-cyan-500" />
                架构与核心技术机制
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                {project.architectureSummaryZh}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <div className="text-xs font-semibold text-foreground">✨ 核心亮点</div>
              <ul className="mt-2 space-y-2 text-xs text-muted-foreground">
                {project.highlightsZh.map((hl, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                  <Users className="h-3.5 w-3.5 text-emerald-500" />
                  适用开发者人群
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  {project.targetUsersZh}
                </p>
              </div>

              {project.limitationsOrNotesZh && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <AlertCircle className="h-3.5 w-3.5" />
                    使用门槛与注意事项
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {project.limitationsOrNotesZh}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
