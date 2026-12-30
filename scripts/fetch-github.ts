import * as cheerio from 'cheerio';
import { ProjectCategory, ProjectTrack } from '../src/lib/schema';

export interface RawRepoCandidate {
  id: string; // owner/repo
  owner: string;
  name: string;
  url: string;
  homepage?: string;
  avatarUrl: string;
  description: string;
  language: string;
  license?: string;
  stars: number;
  starsDelta24h: number;
  starsDelta7d?: number;
  forks: number;
  openIssues?: number;
  createdAt: string;
  pushedAt: string;
  topics: string[];
  track: ProjectTrack;
  readmeExcerpt: string;
  treePaths: string[];
  packageJsonText?: string;
  pyprojectText?: string;
}

const AI_KEYWORDS = [
  'ai',
  'llm',
  'agent',
  'agents',
  'multi-agent',
  'agentic',
  'mcp',
  'model context protocol',
  'model-context-protocol',
  'rag',
  'retrieval',
  'embedding',
  'vector',
  'openai',
  'anthropic',
  'claude',
  'claude-code',
  'gemini',
  'cursor',
  'codex',
  'copilot',
  'skill.md',
  'skills',
  'prompt',
  'fine-tune',
  'finetune',
  'finetuning',
  'lora',
  'grpo',
  'rlhf',
  'vlm',
  'vision-language',
  'multimodal',
  'tts',
  'asr',
  'speech',
  'voice',
  'diffusion',
  'transformer',
  'inference',
  'vllm',
  'ollama',
  'gguf',
  'llama',
  'qwen',
  'deepseek',
  'eval',
  'benchmark',
  'browser-use',
  'computer-use',
  'sandbox',
  'code-assistant',
  'coding-agent',
  'deep-research',
  'knowledge-graph',
  'memory',
];

function getGithubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    'User-Agent': 'github-ai-pulse-collector/1.0',
    Accept: 'application/vnd.github+json',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

export function isAiRelated(text: string, topics: string[] = []): boolean {
  const combined = `${text} ${topics.join(' ')}`.toLowerCase();
  return AI_KEYWORDS.some((kw) => {
    if (kw.length <= 3) {
      const regex = new RegExp(`(^|[^a-z0-9])${kw}([^a-z0-9]|$)`, 'i');
      return regex.test(combined);
    }
    return combined.includes(kw);
  });
}

export function classifyCategory(
  repo: Pick<RawRepoCandidate, 'name' | 'description' | 'topics' | 'readmeExcerpt' | 'treePaths'>
): ProjectCategory {
  const text = `${repo.name} ${repo.description} ${repo.topics.join(' ')} ${repo.readmeExcerpt.slice(0, 1200)}`.toLowerCase();
  const paths = repo.treePaths.join(' ').toLowerCase();

  if (
    text.includes('mcp') ||
    text.includes('model context protocol') ||
    text.includes('fastmcp') ||
    text.includes('mcpservers')
  ) {
    return 'mcp_tooling';
  }
  if (
    paths.includes('skill.md') ||
    text.includes('claude code') ||
    text.includes('claude-code') ||
    text.includes('cursor') ||
    text.includes('coding agent') ||
    text.includes('code review') ||
    text.includes('code assistant') ||
    text.includes('swe-bench') ||
    text.includes('ide ')
  ) {
    return 'coding_ai';
  }
  if (
    text.includes('rag') ||
    text.includes('retrieval') ||
    text.includes('vector') ||
    text.includes('knowledge base') ||
    text.includes('knowledge graph') ||
    text.includes('document parser') ||
    text.includes('pdf') ||
    text.includes('ocr')
  ) {
    return 'rag';
  }
  if (
    text.includes('tts') ||
    text.includes('speech') ||
    text.includes('voice') ||
    text.includes('audio') ||
    text.includes('video') ||
    text.includes('image generation') ||
    text.includes('diffusion') ||
    text.includes('vlm') ||
    text.includes('multimodal') ||
    text.includes('vision')
  ) {
    return 'multimodal';
  }
  if (
    text.includes('fine-tun') ||
    text.includes('finetun') ||
    text.includes('lora') ||
    text.includes('rlhf') ||
    text.includes('grpo') ||
    text.includes('pretrain') ||
    text.includes('training') ||
    text.includes('unsloth')
  ) {
    return 'llm_finetune';
  }
  if (
    text.includes('inference') ||
    text.includes('vllm') ||
    text.includes('cuda') ||
    text.includes('kernel') ||
    text.includes('quantiz') ||
    text.includes('gateway') ||
    text.includes('observability') ||
    text.includes('tracing') ||
    text.includes('benchmark')
  ) {
    return 'infra';
  }
  return 'agent';
}

function normalizeHomepage(raw?: string | null): string | undefined {
  if (!raw || !raw.trim()) return undefined;
  const trimmed = raw.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function parseFormattedInt(raw: string): number {
  const cleaned = raw.replace(/[^0-9]/g, '');
  return cleaned ? parseInt(cleaned, 10) : 0;
}

/**
 * Resolve GitHub server clock date so relative Search API date filters never break
 * if local machine clock differs from GitHub's clock.
 */
export async function resolveServerReferenceDate(): Promise<Date> {
  try {
    const res = await fetch('https://api.github.com/rate_limit', {
      headers: getGithubHeaders(),
      signal: AbortSignal.timeout(6000),
    });
    const dateHeader = res.headers.get('date');
    if (dateHeader) {
      const parsed = new Date(dateHeader);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
  } catch {
    // ignore network fallback
  }
  return new Date();
}

export async function fetchGithubTrending(
  since: 'daily' | 'weekly' = 'daily',
  languagePath = ''
): Promise<Partial<RawRepoCandidate>[]> {
  const url = `https://github.com/trending${languagePath ? `/${languagePath}` : ''}?since=${since}`;
  let html = '';
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
        Accept: 'text/html',
      },
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) {
      console.warn(`[Trending] HTTP ${res.status} for ${url}`);
      return [];
    }
    html = await res.text();
  } catch (err) {
    console.warn(
      `[Trending] Direct github.com/trending HTML unreachable (${(err as Error).message}); relying on api.github.com multi-track search.`
    );
    return [];
  }
  const $ = cheerio.load(html);
  const items: Partial<RawRepoCandidate>[] = [];

  $('article.Box-row').each((_, el) => {
    const repoHref = $(el).find('h2 a').attr('href')?.trim();
    if (!repoHref) return;
    const parts = repoHref.replace(/^\//, '').split('/');
    if (parts.length < 2) return;
    const [owner, name] = parts;
    const id = `${owner}/${name}`;

    const description = $(el).find('p.col-9').text().trim();
    const language =
      $(el).find('[itemprop="programmingLanguage"]').text().trim() || 'Unknown';

    let stars = 0;
    let forks = 0;
    $(el)
      .find('a.Link--muted')
      .each((idx, linkEl) => {
        const href = $(linkEl).attr('href') || '';
        const val = parseFormattedInt($(linkEl).text());
        if (href.endsWith('/stargazers') || idx === 0) stars = val;
        else if (href.endsWith('/forks') || idx === 1) forks = val;
      });

    const deltaText = $(el).find('span.d-inline-block.float-sm-right').text().trim();
    const deltaVal = parseFormattedInt(deltaText);

    if (!isAiRelated(`${owner} ${name} ${description}`)) {
      return;
    }

    items.push({
      id,
      owner,
      name,
      url: `https://github.com/${id}`,
      avatarUrl: `https://github.com/${owner}.png?size=120`,
      description,
      language,
      stars,
      forks,
      starsDelta24h: since === 'daily' ? deltaVal : Math.max(15, Math.round(deltaVal / 6)),
      starsDelta7d: since === 'weekly' ? deltaVal : undefined,
      track: 'trending_surge',
    });
  });

  return items;
}

interface GithubSearchItem {
  full_name: string;
  name: string;
  html_url: string;
  homepage?: string | null;
  description?: string | null;
  language?: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  created_at: string;
  pushed_at: string;
  topics?: string[];
  license?: { spdx_id?: string | null } | null;
  owner: {
    login: string;
    avatar_url: string;
  };
}

export async function fetchGithubSearchCandidates(
  serverRefDate: Date
): Promise<Partial<RawRepoCandidate>[]> {
  const daysAgo = (n: number) => {
    const d = new Date(serverRefDate.getTime() - n * 24 * 3600 * 1000);
    return d.toISOString().slice(0, 10);
  };

  // Note: GitHub REST Search API allows at most 5 AND/OR/NOT boolean operators per query!
  const queries: Array<{ q: string; track: ProjectTrack; perPage: number }> = [
    {
      // Surging AI projects from recent wave
      q: `(llm OR agent OR mcp OR rag OR multimodal) created:>${daysAgo(75)} pushed:>${daysAgo(3)} stars:>250`,
      track: 'trending_surge',
      perPage: 12,
    },
    {
      // Rising AI newcomers created in last 21 days
      q: `(agent OR llm OR mcp OR claude OR rag) created:>${daysAgo(21)} stars:>35`,
      track: 'rising_newcomer',
      perPage: 10,
    },
    {
      // Antigravity ecosystem radar: MCP servers & protocol tools
      q: `(topic:mcp-server OR topic:model-context-protocol OR topic:claude-code OR "mcpServers") pushed:>${daysAgo(25)} stars:>80`,
      track: 'agy_radar',
      perPage: 10,
    },
    {
      // Antigravity ecosystem radar: SKILL.md, AGENTS.md, Cursor/Claude skills
      q: `("SKILL.md" OR "AGENTS.md" OR "claude-code" OR "cursor rules") created:>${daysAgo(150)} pushed:>${daysAgo(20)} stars:>60`,
      track: 'agy_radar',
      perPage: 10,
    },
  ];

  const results: Partial<RawRepoCandidate>[] = [];

  for (const { q, track, perPage } of queries) {
    const apiUrl = `https://api.github.com/search/repositories?q=${encodeURIComponent(q)}&sort=stars&order=desc&per_page=${perPage}`;
    try {
      const res = await fetch(apiUrl, { headers: getGithubHeaders() });
      if (!res.ok) {
        console.warn(`[Search API] HTTP ${res.status} for query: ${q}`);
        continue;
      }
      const json = (await res.json()) as { items?: GithubSearchItem[] };
      for (const item of json.items || []) {
        const ageDays = Math.max(
          1,
          (serverRefDate.getTime() - new Date(item.created_at).getTime()) / (24 * 3600 * 1000)
        );
        const estimatedDailyVelocity =
          ageDays <= 30
            ? Math.max(12, Math.round(item.stargazers_count / ageDays))
            : Math.max(15, Math.round(item.stargazers_count * 0.012));

        results.push({
          id: item.full_name,
          owner: item.owner.login,
          name: item.name,
          url: item.html_url,
          homepage: normalizeHomepage(item.homepage),
          avatarUrl: item.owner.avatar_url,
          description: item.description || '',
          language: item.language || 'TypeScript',
          license:
            item.license?.spdx_id && item.license.spdx_id !== 'NOASSERTION'
              ? item.license.spdx_id
              : undefined,
          stars: item.stargazers_count,
          starsDelta24h: estimatedDailyVelocity,
          forks: item.forks_count,
          openIssues: item.open_issues_count,
          createdAt: item.created_at,
          pushedAt: item.pushed_at,
          topics: item.topics || [],
          track,
        });
      }
    } catch (err) {
      console.warn(`[Search API] Failed query ${q}:`, err);
    }
  }

  return results;
}

let rawGithubReachable = true;

async function fetchRawFileIfExists(id: string, filePath: string): Promise<string | undefined> {
  if (!rawGithubReachable) return undefined;
  try {
    const res = await fetch(`https://raw.githubusercontent.com/${id}/HEAD/${filePath}`, {
      headers: { 'User-Agent': 'github-ai-pulse-collector/1.0' },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return undefined;
    const text = await res.text();
    return text.slice(0, 18000);
  } catch (err) {
    const msg = (err as Error).message || '';
    if (msg.includes('timeout') || msg.includes('fetch failed')) {
      rawGithubReachable = false;
    }
    return undefined;
  }
}

async function fetchApiReadmeFallback(id: string): Promise<string | undefined> {
  try {
    const res = await fetch(`https://api.github.com/repos/${id}/readme`, {
      headers: {
        ...getGithubHeaders(),
        Accept: 'application/vnd.github.raw+json',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) return undefined;
    const text = await res.text();
    return text.slice(0, 8000);
  } catch {
    return undefined;
  }
}

export async function enrichCandidateMetadata(
  partial: Partial<RawRepoCandidate>,
  allowRestTreeCheck: boolean,
  fallbackIsoDate: string
): Promise<RawRepoCandidate> {
  const id = partial.id!;
  let createdAt = partial.createdAt || fallbackIsoDate;
  let pushedAt = partial.pushedAt || fallbackIsoDate;
  let license = partial.license;
  let homepage = partial.homepage;
  let topics = partial.topics || [];
  let openIssues = partial.openIssues;
  let defaultBranch = 'HEAD';
  let treePaths: string[] = [];

  // Use REST API conservatively if unauthenticated
  if (allowRestTreeCheck) {
    try {
      if (!partial.createdAt) {
        const repoRes = await fetch(`https://api.github.com/repos/${id}`, {
          headers: getGithubHeaders(),
        });
        if (repoRes.ok) {
          const info = (await repoRes.json()) as GithubSearchItem & { default_branch?: string };
          createdAt = info.created_at || createdAt;
          pushedAt = info.pushed_at || pushedAt;
          homepage = normalizeHomepage(info.homepage) || homepage;
          topics = info.topics || topics;
          openIssues = info.open_issues_count;
          defaultBranch = info.default_branch || 'HEAD';
          if (info.license?.spdx_id && info.license.spdx_id !== 'NOASSERTION') {
            license = info.license.spdx_id;
          }
        }
      }

      const treeRes = await fetch(
        `https://api.github.com/repos/${id}/git/trees/${defaultBranch}?recursive=1`,
        { headers: getGithubHeaders() }
      );
      if (treeRes.ok) {
        const treeJson = (await treeRes.json()) as {
          tree?: Array<{ path: string; type: string }>;
        };
        treePaths = (treeJson.tree || [])
          .map((t) => t.path)
          .filter((p) => !p.startsWith('node_modules/') && !p.startsWith('vendor/'))
          .slice(0, 400);
      }
    } catch {
      // non-fatal
    }
  }

  // Raw file fetches via raw.githubusercontent.com DO NOT consume REST API quota!
  const [readmeMain, readmeLower, packageJsonText, pyprojectText, pluginJson, rootSkillMd] =
    await Promise.all([
      fetchRawFileIfExists(id, 'README.md'),
      fetchRawFileIfExists(id, 'readme.md'),
      fetchRawFileIfExists(id, 'package.json'),
      fetchRawFileIfExists(id, 'pyproject.toml'),
      fetchRawFileIfExists(id, 'plugin.json'),
      fetchRawFileIfExists(id, 'SKILL.md'),
    ]);

  // Probe common Antigravity / Claude / Cursor customization files if tree wasn't fetched
  if (treePaths.length === 0) {
    const probes = [
      'AGENTS.md',
      'GEMINI.md',
      'CLAUDE.md',
      '.claude-plugin/plugin.json',
      'mcp_config.json',
      '.mcp.json',
    ];
    const probeResults = await Promise.all(
      probes.map(async (p) => ((await fetchRawFileIfExists(id, p)) ? p : null))
    );
    for (const hit of probeResults) {
      if (hit) treePaths.push(hit);
    }
    if (packageJsonText) treePaths.push('package.json');
    if (pyprojectText) treePaths.push('pyproject.toml');
    if (pluginJson) treePaths.push('plugin.json');
    if (rootSkillMd) treePaths.push('SKILL.md');
  }

  let readmeExcerpt = (readmeMain || readmeLower || '').slice(0, 8000);
  if (!readmeExcerpt && allowRestTreeCheck) {
    readmeExcerpt = (await fetchApiReadmeFallback(id)) || '';
  }
  if (!readmeExcerpt) {
    readmeExcerpt = partial.description || '';
  }

  return {
    id,
    owner: partial.owner!,
    name: partial.name!,
    url: partial.url || `https://github.com/${id}`,
    homepage: homepage || undefined,
    avatarUrl: partial.avatarUrl || `https://github.com/${partial.owner}.png?size=120`,
    description: partial.description || '',
    language: partial.language || 'TypeScript',
    license,
    stars: partial.stars || 0,
    starsDelta24h: Math.max(5, partial.starsDelta24h || 10),
    starsDelta7d: partial.starsDelta7d,
    forks: partial.forks || 0,
    openIssues,
    createdAt,
    pushedAt,
    topics,
    track: partial.track || 'trending_surge',
    readmeExcerpt,
    treePaths,
    packageJsonText,
    pyprojectText,
  };
}
