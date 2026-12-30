'use client';

import { RepoAvatar } from '@/components/common/RepoAvatar';
import {
  AGY_TYPE_META,
  CATEGORY_META,
  ProjectCategory,
  TrendingProject,
} from '@/lib/schema';
import {
  ArrowUpDown,
  ExternalLink,
  Flame,
  GitFork,
  Rocket,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';

interface TrendingFeedSectionProps {
  projects: TrendingProject[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProject: (project: TrendingProject) => void;
}

type TrackFilter = 'all' | 'trending_surge' | 'rising_newcomer' | 'agy_only';
type SortMode = 'delta24h' | 'totalStars' | 'agyScore';

export function TrendingFeedSection({
  projects,
  searchQuery,
  onSearchChange,
  onSelectProject,
}: TrendingFeedSectionProps) {
  const [trackFilter, setTrackFilter] = useState<TrackFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProjectCategory>('all');
  const [sortMode, setSortMode] = useState<SortMode>('delta24h');

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (trackFilter === 'trending_surge' && p.track !== 'trending_surge') return false;
        if (trackFilter === 'rising_newcomer' && p.track !== 'rising_newcomer') return false;
        if (trackFilter === 'agy_only' && !p.antigravity?.isRecommended) return false;
        if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;

        if (!q) return true;
        const haystack = [
          p.id,
          p.oneLineSummaryZh,
          p.painPointSolvedZh,
          p.descriptionRaw,
          p.language,
          ...p.tags,
          CATEGORY_META[p.category].label,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (sortMode === 'totalStars') return b.stars - a.stars;
        if (sortMode === 'agyScore') {
          return (
            (b.antigravity?.fitScore || 0) - (a.antigravity?.fitScore || 0) ||
            b.starsDelta24h - a.starsDelta24h
          );
        }
        return b.starsDelta24h - a.starsDelta24h;
      });
  }, [projects, searchQuery, trackFilter, categoryFilter, sortMode]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Section Title & Search */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            🔥 GitHub AI 每日全量热点榜
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            聚合每日飙升项目与早期高潜黑马，点击任意项目卡片可展开 AI 技术架构拆解与安装指南。
          </p>
        </div>

        {/* Search Input + Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-72 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="搜索项目名、痛点、MCP、RAG、语言..."
              className="w-full rounded-xl border border-border bg-card py-2 pr-8 pl-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-cyan-500 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="清空搜索"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs">
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              aria-label="排序方式"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="cursor-pointer bg-transparent font-medium text-foreground focus:outline-none"
            >
              <option value="delta24h" className="bg-card">
                按今日新增 Star 排序
              </option>
              <option value="totalStars" className="bg-card">
                按累计总 Star 排序
              </option>
              <option value="agyScore" className="bg-card">
                按 Antigravity 适配分排序
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Track & Category Filter Rows */}
      <div className="mt-5 space-y-3 rounded-2xl border border-border bg-card/60 p-4">
        {/* Track Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">榜单维度:</span>
          {[
            { id: 'all' as const, label: '全部收录', icon: null },
            {
              id: 'trending_surge' as const,
              label: '今日飙升榜',
              icon: <Flame className="h-3.5 w-3.5 text-orange-500" />,
            },
            {
              id: 'rising_newcomer' as const,
              label: '新星黑马榜',
              icon: <Rocket className="h-3.5 w-3.5 text-violet-500" />,
            },
            {
              id: 'agy_only' as const,
              label: '仅看 Antigravity 可安装',
              icon: <Sparkles className="h-3.5 w-3.5 text-cyan-500" />,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTrackFilter(tab.id)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                trackFilter === tab.id
                  ? 'bg-foreground text-background shadow-xs'
                  : 'border border-border bg-background text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/60 pt-3">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">技术领域:</span>
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              categoryFilter === 'all'
                ? 'bg-cyan-500/15 font-semibold text-cyan-600 dark:text-cyan-300'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            全部领域
          </button>
          {(Object.keys(CATEGORY_META) as ProjectCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                categoryFilter === cat
                  ? 'bg-cyan-500/15 font-semibold text-cyan-600 dark:text-cyan-300'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {CATEGORY_META[cat].shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span>
          共匹配到 <strong className="font-mono text-foreground">{filteredProjects.length}</strong>{' '}
          个 AI 热点项目
        </span>
        {(searchQuery || trackFilter !== 'all' || categoryFilter !== 'all') && (
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              setTrackFilter('all');
              setCategoryFilter('all');
            }}
            className="cursor-pointer text-cyan-600 hover:underline dark:text-cyan-400"
          >
            重置所有筛选条件
          </button>
        )}
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-border bg-card/40 p-12 text-center">
          <p className="text-sm font-medium text-foreground">没有找到符合当前筛选条件的项目</p>
          <p className="mt-1 text-xs text-muted-foreground">
            请尝试清空搜索词或切换「全部领域」查看完整榜单。
          </p>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {filteredProjects.map((project, index) => {
            const rank = String(index + 1).padStart(2, '0');
            const agy = project.antigravity;
            const catMeta = CATEGORY_META[project.category];

            return (
              <article
                key={project.id}
                onClick={() => onSelectProject(project)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-cyan-500/45 hover:shadow-md"
              >
                <div>
                  {/* Header Row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 font-mono text-xs font-bold text-muted-foreground group-hover:border-cyan-500/40 group-hover:text-cyan-500">
                        #{rank}
                      </span>
                      <RepoAvatar
                        src={project.avatarUrl}
                        owner={project.owner}
                        sizeClass="h-9 w-9 rounded-lg"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="truncate text-sm font-bold text-foreground group-hover:text-cyan-500">
                            {project.id}
                          </h3>
                          <a
                            href={project.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            aria-label={`打开 ${project.id} GitHub`}
                            className="shrink-0 text-muted-foreground hover:text-foreground"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="rounded bg-muted px-1.5 py-0.2 font-medium text-foreground/80">
                            {catMeta.shortLabel}
                          </span>
                          <span className="font-mono">{project.language}</span>
                          {project.track === 'rising_newcomer' && (
                            <span className="rounded bg-violet-500/15 px-1.5 py-0.2 font-medium text-violet-500 dark:text-violet-400">
                              新星黑马
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Delta Badge */}
                    <div className="shrink-0 text-right">
                      <div className="inline-flex items-center rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        +{project.starsDelta24h.toLocaleString()} ★
                      </div>
                      <div className="mt-1 flex items-center justify-end gap-2.5 font-mono text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {project.stars.toLocaleString()}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <GitFork className="h-3 w-3" />
                          {project.forks.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Antigravity Recommended Linkage Badge */}
                  {agy?.isRecommended && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-600 dark:text-cyan-300">
                        <Sparkles className="h-3 w-3" />
                        Antigravity 推荐安装 · {agy.fitScore}分
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                          AGY_TYPE_META[agy.integrationType].accentClass
                        }`}
                      >
                        {AGY_TYPE_META[agy.integrationType].badgeText}
                      </span>
                    </div>
                  )}

                  {/* Chinese Summary & Pain Point */}
                  <p className="mt-3 text-xs font-medium leading-relaxed text-foreground">
                    {project.oneLineSummaryZh}
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                    <span className="font-semibold text-foreground/75">解决痛点：</span>
                    {project.painPointSolvedZh}
                  </p>
                </div>

                {/* Tags & Detail CTA */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {project.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-muted/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-cyan-600 group-hover:translate-x-0.5 transition-transform dark:text-cyan-400">
                    深度拆解 →
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
