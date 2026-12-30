import { AGY_TYPE_META, CATEGORY_META, DailyReport } from './schema';

export function buildDailyMarkdownDigest(report: DailyReport): string {
  const topTrending = report.projects.slice(0, 5);
  const topAgy = report.projects
    .filter((p) => p.antigravity?.isRecommended)
    .sort((a, b) => (b.antigravity?.fitScore || 0) - (a.antigravity?.fitScore || 0))
    .slice(0, 3);

  const lines: string[] = [
    `# 📡 GitHub AI 每日热点与 Antigravity 精选早报 (${report.date})`,
    '',
    `> **今日风向**：${report.headlineZh}`,
    `> ${report.editorialSummaryZh}`,
    '',
    '## ⚡ 今日最值得装入 Antigravity 的开源项目',
    '',
  ];

  if (topAgy.length === 0) {
    lines.push('- 今日暂无高分新上榜插件，建议前往生态库查看历史高分推荐。', '');
  } else {
    topAgy.forEach((p, idx) => {
      const agy = p.antigravity!;
      const typeLabel = AGY_TYPE_META[agy.integrationType].badgeText;
      lines.push(
        `### ${idx + 1}. [${p.id}](${p.url}) — AGY 适配分 \`${agy.fitScore}/100\` · \`${typeLabel}\``,
        `- **核心定位**：${p.oneLineSummaryZh}`,
        `- **推荐安装理由**：${agy.whyInstall}`,
        `- **快速安装**：复制指令发给 Antigravity 即可自动封装至 \`~/.gemini/config/plugins/${agy.pluginSlug}/\``,
        ''
      );
    });
  }

  lines.push('## 🔥 GitHub AI 每日飙升 Top 5', '');
  topTrending.forEach((p, idx) => {
    const cat = CATEGORY_META[p.category].shortLabel;
    lines.push(
      `${idx + 1}. **[${p.id}](${p.url})** (\`+${p.starsDelta24h.toLocaleString()} ★ today\` | 总计 \`${p.stars.toLocaleString()} ★\` | \`${cat}\`)`,
      `   - ${p.oneLineSummaryZh}`
    );
  });

  lines.push('', '---', '*由 AI Pulse · Antigravity Radar 自动生成*');
  return lines.join('\n');
}
