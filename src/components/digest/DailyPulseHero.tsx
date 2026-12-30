'use client';

import { buildDailyMarkdownDigest } from '@/lib/digest';
import { DailyReport } from '@/lib/schema';
import {
  Check,
  Copy,
  FileText,
  Flame,
  Rocket,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { useState } from 'react';

interface DailyPulseHeroProps {
  report: DailyReport;
  onKeywordClick: (kw: string) => void;
  onJumpToAntigravity: () => void;
}

export function DailyPulseHero({
  report,
  onKeywordClick,
  onJumpToAntigravity,
}: DailyPulseHeroProps) {
  const [copiedDigest, setCopiedDigest] = useState(false);
  const [showDigestPreview, setShowDigestPreview] = useState(false);

  const markdownDigest = buildDailyMarkdownDigest(report);

  const handleCopyDigest = async () => {
    try {
      await navigator.clipboard.writeText(markdownDigest);
      setCopiedDigest(true);
      setTimeout(() => setCopiedDigest(false), 2400);
    } catch {
      setShowDigestPreview(true);
    }
  };

  return (
    <section className="relative overflow-hidden border-b border-border/70 bg-radar-grid">
      {/* Ambient radial glow */}
      <div className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[680px] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/15 via-sky-500/10 to-indigo-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          {/* Left Editorial Summary */}
          <div className="max-w-3xl space-y-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                <Sparkles className="h-3.5 w-3.5" />
                {report.date} 期 · AI 开源日报
              </span>
              <span className="text-xs text-muted-foreground">
                数据快照更新于 {new Date(report.generatedAt).toLocaleString('zh-CN', { hour12: false })}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              {report.headlineZh}
            </h1>

            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {report.editorialSummaryZh}
            </p>

            {/* Hot Keywords */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="mr-1 text-xs font-medium text-muted-foreground">
                今日风向词:
              </span>
              {report.hotKeywords.map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => onKeywordClick(kw.replace(/ 生态| 技能包/g, ''))}
                  className="cursor-pointer rounded-lg border border-border bg-card/80 px-2.5 py-1 text-xs font-medium text-foreground/85 transition-all hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-600 dark:hover:text-cyan-300"
                >
                  #{kw}
                </button>
              ))}
            </div>
          </div>

          {/* Right Digest Actions */}
          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyDigest}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-cyan-500/20 transition-all hover:brightness-110 active:scale-[0.99]"
            >
              {copiedDigest ? (
                <>
                  <Check className="h-4 w-4" />
                  已复制今日 AI 早报 (Markdown)
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  一键复制今日 AI 早报
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowDigestPreview(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-cyan-500/40"
            >
              <FileText className="h-4 w-4 text-cyan-500" />
              预览早报
            </button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4">
          <div className="rounded-2xl border border-border/80 bg-card/85 p-4 backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>今日收录 AI 热点</span>
              <Flame className="h-4 w-4 text-orange-500" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-foreground">
              {report.stats.totalProjects}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">个项目</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onJumpToAntigravity}
            className="group cursor-pointer rounded-2xl border border-cyan-500/35 bg-gradient-to-br from-cyan-500/10 via-card to-emerald-500/5 p-4 text-left transition-all hover:border-cyan-400"
          >
            <div className="flex items-center justify-between text-xs font-medium text-cyan-600 dark:text-cyan-400">
              <span>Antigravity 值得安装</span>
              <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-bold text-foreground">
                {report.stats.agyRecommendedCount}
              </span>
              <span className="text-xs text-cyan-600 underline-offset-2 group-hover:underline dark:text-cyan-400">
                直达安装专区 ↓
              </span>
            </div>
          </button>

          <div className="rounded-2xl border border-border/80 bg-card/85 p-4 backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>24h 增长冠军</span>
              <TrendingUp className="h-4 w-4 text-emerald-500" />
            </div>
            <div className="mt-2 font-mono text-xl font-bold text-emerald-600 dark:text-emerald-400">
              +{report.stats.topStarGain24h.toLocaleString()} ★
            </div>
            <div className="truncate text-[11px] text-muted-foreground">
              {report.stats.topStarGainerId}
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card/85 p-4 backdrop-blur-xs">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>近期新星黑马</span>
              <Rocket className="h-4 w-4 text-violet-500" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-foreground">
              {report.stats.newReposCount}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">个早期高潜</span>
            </div>
          </div>
        </div>
      </div>

      {/* Markdown Digest Modal */}
      {showDigestPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-fade-in"
          onClick={() => setShowDigestPreview(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-2xl border border-border bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-cyan-500" />
                <h3 className="text-sm font-bold text-foreground">
                  今日 AI 热点与 Antigravity 早报 (Markdown 源码)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowDigestPreview(false)}
                className="cursor-pointer rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-5">
              <pre className="whitespace-pre-wrap rounded-xl border border-border bg-muted/60 p-4 font-mono text-xs leading-relaxed text-foreground">
                {markdownDigest}
              </pre>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3.5">
              <button
                type="button"
                onClick={handleCopyDigest}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-500"
              >
                {copiedDigest ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedDigest ? '已复制到剪贴板' : '复制 Markdown'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
