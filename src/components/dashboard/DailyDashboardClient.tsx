'use client';

import { AntigravitySpotlight } from '@/components/agy/AntigravitySpotlight';
import { ProjectDetailDrawer } from '@/components/detail/ProjectDetailDrawer';
import { DailyPulseHero } from '@/components/digest/DailyPulseHero';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { TrendingFeedSection } from '@/components/trending/TrendingFeedSection';
import { DailyReport, TrendingProject } from '@/lib/schema';
import { useState } from 'react';

interface DailyDashboardClientProps {
  report: DailyReport;
  availableDates: string[];
  agyTotalCount: number;
}

export function DailyDashboardClient({
  report,
  availableDates,
  agyTotalCount,
}: DailyDashboardClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<TrendingProject | null>(
    null
  );

  const handleKeywordClick = (kw: string) => {
    setSearchQuery(kw);
    const feedEl = document.getElementById('trending-feed-anchor');
    feedEl?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleJumpToAntigravity = () => {
    const agyEl = document.getElementById('antigravity-spotlight');
    agyEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        availableDates={availableDates}
        currentDate={report.date}
        agyTotalCount={agyTotalCount}
      />

      <main className="flex-1">
        <DailyPulseHero
          report={report}
          onKeywordClick={handleKeywordClick}
          onJumpToAntigravity={handleJumpToAntigravity}
        />

        <AntigravitySpotlight
          projects={report.projects}
          onSelectProject={setSelectedProject}
        />

        <div id="trending-feed-anchor">
          <TrendingFeedSection
            projects={report.projects}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectProject={setSelectedProject}
          />
        </div>
      </main>

      <footer className="border-t border-border/70 bg-card/50 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <div>
            <strong>AI Pulse · Antigravity Radar</strong> — 每日自动追踪 GitHub AI 热点与可安装 Agent 插件生态
          </div>
          <div className="font-mono">
            支持通过 GitHub Actions 每日定时同步 · 本地手动刷新: <code>npm run sync:daily</code>
          </div>
        </div>
      </footer>

      <ProjectDetailDrawer
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
