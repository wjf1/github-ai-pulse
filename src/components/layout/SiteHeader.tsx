'use client';

import {
  Calendar,
  Compass,
  Flame,
  Moon,
  Sparkles,
  Sun,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface SiteHeaderProps {
  availableDates: string[];
  currentDate?: string;
  agyTotalCount: number;
}

export function SiteHeader({
  availableDates,
  currentDate,
  agyTotalCount,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('ai-pulse-theme');
    const preferDark = saved ? saved === 'dark' : true;
    setIsDark(preferDark);
    document.documentElement.classList.toggle('dark', preferDark);
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    localStorage.setItem('ai-pulse-theme', next ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', next);
  };

  const latestDate = availableDates[0];
  const isAgyPage = pathname?.startsWith('/antigravity');

  const handleDateChange = (selectedDate: string) => {
    if (selectedDate === latestDate) {
      router.push('/');
    } else {
      router.push(`/archive/${selectedDate}/`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-sky-500 to-indigo-600 text-white shadow-md shadow-cyan-500/20 transition-transform group-hover:scale-105">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-foreground">
                  AI Pulse
                </span>
                <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-500 dark:text-cyan-400">
                  Antigravity Radar
                </span>
              </div>
              <p className="hidden text-xs text-muted-foreground sm:block">
                GitHub AI 每日热点与 Antigravity 插件精选雷达
              </p>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden items-center gap-1 rounded-xl border border-border bg-muted/50 p-1 md:flex">
            <Link
              href="/"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                !isAgyPage
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Flame className="h-3.5 w-3.5 text-orange-500" />
              每日 AI 热点榜
            </Link>
            <Link
              href="/antigravity/"
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                isAgyPage
                  ? 'bg-card text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Compass className="h-3.5 w-3.5 text-cyan-500" />
              Antigravity 必装库
              <span className="rounded-full bg-cyan-500/15 px-1.5 py-0.2 text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                {agyTotalCount}
              </span>
            </Link>
          </nav>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Live status */}
          <div className="hidden items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400 lg:flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            每日 08:00 自动更新
          </div>

          {/* Date Selector */}
          {availableDates.length > 0 && !isAgyPage && (
            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-1.5 text-xs shadow-2xs">
              <Calendar className="h-3.5 w-3.5 text-cyan-500" />
              <span className="hidden text-muted-foreground sm:inline">期数:</span>
              <select
                aria-label="选择历史日期榜单"
                value={currentDate || latestDate}
                onChange={(e) => handleDateChange(e.target.value)}
                className="cursor-pointer bg-transparent font-mono text-xs font-semibold text-foreground focus:outline-none"
              >
                {availableDates.map((d, idx) => (
                  <option key={d} value={d} className="bg-card text-foreground">
                    {d} {idx === 0 ? '(最新)' : ''}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* GitHub Trending Source Link */}
          <a
            href="https://github.com/trending"
            target="_blank"
            rel="noopener noreferrer"
            title="查看 GitHub 官方 Trending"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-cyan-500/40 hover:text-foreground"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
          </a>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="切换明暗主题"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-cyan-500/40 hover:text-foreground"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Secondary Nav */}
      <div className="flex items-center gap-2 border-t border-border/60 px-4 py-2 md:hidden">
        <Link
          href="/"
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium ${
            !isAgyPage
              ? 'bg-primary/15 text-primary'
              : 'bg-muted/60 text-muted-foreground'
          }`}
        >
          <Flame className="h-3.5 w-3.5 text-orange-500" />
          每日 AI 热点榜
        </Link>
        <Link
          href="/antigravity/"
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium ${
            isAgyPage
              ? 'bg-cyan-500/15 text-cyan-500'
              : 'bg-muted/60 text-muted-foreground'
          }`}
        >
          <Compass className="h-3.5 w-3.5 text-cyan-500" />
          Antigravity 必装库 ({agyTotalCount})
        </Link>
      </div>
    </header>
  );
}
