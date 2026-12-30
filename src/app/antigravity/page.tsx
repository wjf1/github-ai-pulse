import { AntigravityCatalogClient } from '@/components/agy/AntigravityCatalogClient';
import { getAntigravityCatalog, getAvailableDates } from '@/lib/data';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Antigravity 值得安装项目推荐库 · AI Pulse',
  description:
    '精选适配 Antigravity 的 MCP Server、SKILL.md 技能插件、Claude Code / Cursor 可迁移规则与 Agent CLI 工具，提供一键复制安装指令。',
};

export default function AntigravityDirectoryPage() {
  const catalog = getAntigravityCatalog();
  const availableDates = getAvailableDates();

  return (
    <AntigravityCatalogClient
      catalog={catalog}
      availableDates={availableDates}
    />
  );
}
