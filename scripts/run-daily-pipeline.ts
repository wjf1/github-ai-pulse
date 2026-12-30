import * as fs from 'fs';
import * as path from 'path';
import {
  CATEGORY_META,
  DailyReport,
  DailyReportSchema,
  TrendingProject,
} from '../src/lib/schema';
import { buildTrendingProject, loadCuratedOverrides } from './evaluate-agy';
import {
  enrichCandidateMetadata,
  fetchGithubSearchCandidates,
  fetchGithubTrending,
  RawRepoCandidate,
  resolveServerReferenceDate,
} from './fetch-github';

function getLocalDateString(): string {
  const argDate = process.argv.find((a) => a.startsWith('--date='))?.split('=')[1];
  if (argDate && /^\d{4}-\d{2}-\d{2}$/.test(argDate)) {
    return argDate;
  }
  const now = new Date();
  const offsetMs = 8 * 3600 * 1000; // UTC+8 Beijing time
  const bj = new Date(now.getTime() + offsetMs);
  return bj.toISOString().slice(0, 10);
}

function loadStarsHistory(historyFile: string): Record<string, { stars: number; date: string }> {
  if (!fs.existsSync(historyFile)) return {};
  try {
    return JSON.parse(fs.readFileSync(historyFile, 'utf-8'));
  } catch {
    return {};
  }
}

async function main() {
  const reportDate = getLocalDateString();
  console.log(`[AI Pulse Pipeline] Starting daily sync for ${reportDate}...`);

  const serverRefDate = await resolveServerReferenceDate();
  console.log(`[AI Pulse Pipeline] GitHub reference clock: ${serverRefDate.toISOString()}`);

  const [dailyTrending, weeklyTrending, searchCandidates] = await Promise.all([
    fetchGithubTrending('daily'),
    fetchGithubTrending('weekly'),
    fetchGithubSearchCandidates(serverRefDate),
  ]);

  console.log(
    `[AI Pulse Pipeline] Raw candidates -> Daily Trending: ${dailyTrending.length}, Weekly Trending: ${weeklyTrending.length}, Search Radar: ${searchCandidates.length}`
  );

  // Merge & deduplicate preserving priority: dailyTrending -> searchCandidates -> weeklyTrending
  const mergedMap = new Map<string, Partial<RawRepoCandidate>>();
  for (const item of [...dailyTrending, ...searchCandidates, ...weeklyTrending]) {
    if (!item.id) continue;
    const key = item.id.toLowerCase();
    const existing = mergedMap.get(key);
    if (!existing) {
      mergedMap.set(key, item);
    } else {
      mergedMap.set(key, {
        ...item,
        ...existing,
        stars: Math.max(existing.stars || 0, item.stars || 0),
        starsDelta24h: Math.max(existing.starsDelta24h || 0, item.starsDelta24h || 0),
        starsDelta7d: existing.starsDelta7d || item.starsDelta7d,
        topics: existing.topics?.length ? existing.topics : item.topics,
        createdAt: existing.createdAt || item.createdAt,
        pushedAt: existing.pushedAt || item.pushedAt,
        license: existing.license || item.license,
      });
    }
  }

  const allPartials = Array.from(mergedMap.values()).slice(0, 26);
  const hasGithubToken = Boolean(process.env.GITHUB_TOKEN);
  const restTreeBudget = hasGithubToken ? 26 : 10;

  console.log(
    `[AI Pulse Pipeline] Enriching ${allPartials.length} repositories (REST tree budget: ${restTreeBudget})...`
  );

  const enrichedCandidates: RawRepoCandidate[] = [];
  for (let i = 0; i < allPartials.length; i++) {
    const allowRest = i < restTreeBudget;
    const enriched = await enrichCandidateMetadata(
      allPartials[i],
      allowRest,
      serverRefDate.toISOString()
    );
    enrichedCandidates.push(enriched);
  }

  // Diff against historical star snapshot if available
  const dataDir = path.join(process.cwd(), 'data');
  const dailyDir = path.join(dataDir, 'daily');
  const agyDir = path.join(dataDir, 'antigravity');
  const historyDir = path.join(dataDir, 'history');
  fs.mkdirSync(dailyDir, { recursive: true });
  fs.mkdirSync(agyDir, { recursive: true });
  fs.mkdirSync(historyDir, { recursive: true });

  const historyFile = path.join(historyDir, 'stars-snapshot.json');
  const prevHistory = loadStarsHistory(historyFile);

  const overrides = loadCuratedOverrides();
  const projects: TrendingProject[] = [];

  for (const candidate of enrichedCandidates) {
    const prev = prevHistory[candidate.id];
    if (prev && prev.date !== reportDate && candidate.stars > prev.stars) {
      candidate.starsDelta24h = Math.max(candidate.starsDelta24h, candidate.stars - prev.stars);
    }
    const proj = await buildTrendingProject(candidate, overrides);
    projects.push(proj);
  }

  // Sort: high 24h velocity & AGY relevance balanced
  projects.sort((a, b) => b.starsDelta24h - a.starsDelta24h);

  // Update star snapshot
  const nextHistory = { ...prevHistory };
  for (const p of projects) {
    nextHistory[p.id] = { stars: p.stars, date: reportDate };
  }
  fs.writeFileSync(historyFile, JSON.stringify(nextHistory, null, 2), 'utf-8');

  const agyProjects = projects
    .filter((p) => p.antigravity?.isRecommended)
    .sort((a, b) => (b.antigravity?.fitScore || 0) - (a.antigravity?.fitScore || 0));

  const topGainer = projects[0];
  const categoryCounts = new Map<string, number>();
  for (const p of projects) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) || 0) + 1);
  }
  const topCategories = Array.from(categoryCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cat]) => CATEGORY_META[cat as keyof typeof CATEGORY_META].shortLabel);

  const hotKeywords = Array.from(
    new Set([
      'MCP Server 生态',
      'SKILL.md 技能包',
      ...topCategories,
      ...projects.flatMap((p) => p.tags).slice(0, 6),
    ])
  ).slice(0, 8);

  const newReposCount = projects.filter((p) => p.track === 'rising_newcomer').length;

  const report: DailyReport = {
    date: reportDate,
    generatedAt: new Date().toISOString(),
    headlineZh: `${topCategories.join(' · ')} 领跑今日 GitHub AI 热榜，${agyProjects.length} 款开源工具入选 Antigravity 推荐安装`,
    editorialSummaryZh: `本期共收录 ${projects.length} 个高活跃 GitHub AI 开源项目，其中 ${
      topGainer ? `${topGainer.id} 以单日 +${topGainer.starsDelta24h.toLocaleString()} Stars 领跑热度榜` : '多智能体与工具协议持续升温'
    }。经目录树与配置探测，精选出 ${agyProjects.length} 个可直接通过 MCP、SKILL.md 或跨生态插件迁移方式装入 Antigravity 的实战工具。`,
    hotKeywords,
    stats: {
      totalProjects: projects.length,
      agyRecommendedCount: agyProjects.length,
      topStarGainerId: topGainer ? topGainer.id : 'N/A',
      topStarGain24h: topGainer ? topGainer.starsDelta24h : 0,
      newReposCount,
    },
    projects,
  };

  // Validate against strict Zod schema
  const validated = DailyReportSchema.parse(report);

  const dailyFilePath = path.join(dailyDir, `${reportDate}.json`);
  fs.writeFileSync(dailyFilePath, JSON.stringify(validated, null, 2), 'utf-8');

  // Merge cumulative Antigravity catalog
  const catalogPath = path.join(agyDir, 'recommendations.json');
  let existingCatalog: Array<TrendingProject & { firstSeenDate: string; lastUpdatedDate: string }> =
    [];
  if (fs.existsSync(catalogPath)) {
    try {
      existingCatalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));
    } catch {
      existingCatalog = [];
    }
  }
  const catalogMap = new Map(existingCatalog.map((item) => [item.id, item]));
  for (const agyProj of agyProjects) {
    const prevItem = catalogMap.get(agyProj.id);
    catalogMap.set(agyProj.id, {
      ...agyProj,
      firstSeenDate: prevItem?.firstSeenDate || reportDate,
      lastUpdatedDate: reportDate,
    });
  }
  const mergedCatalog = Array.from(catalogMap.values()).sort(
    (a, b) => (b.antigravity?.fitScore || 0) - (a.antigravity?.fitScore || 0)
  );
  fs.writeFileSync(catalogPath, JSON.stringify(mergedCatalog, null, 2), 'utf-8');

  console.log(
    `[AI Pulse Pipeline] Saved ${dailyFilePath} (${validated.projects.length} projects, ${agyProjects.length} Antigravity recommendations).`
  );
}

main().catch((err) => {
  console.error('[AI Pulse Pipeline] Fatal error:', err);
  process.exit(1);
});
