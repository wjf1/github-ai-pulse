import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Pulse · Antigravity Radar — GitHub AI 每日热点与必装插件精选',
  description:
    '每日自动追踪 GitHub AI 飙升热点与新星黑马，深度筛选可一键安装至 Antigravity 的 MCP Server、SKILL.md 技能包与跨生态插件。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
