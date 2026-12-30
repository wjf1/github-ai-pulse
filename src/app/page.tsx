import { DailyDashboardClient } from '@/components/dashboard/DailyDashboardClient';
import {
  getAntigravityCatalog,
  getAvailableDates,
  getLatestDailyReport,
} from '@/lib/data';

export default function HomePage() {
  const report = getLatestDailyReport();
  const availableDates = getAvailableDates();
  const catalog = getAntigravityCatalog();

  if (!report) {
    return (
      <div className="flex min-h-screen items-center justify-center p-8 text-center">
        <div className="max-w-md space-y-3 rounded-2xl border border-border bg-card p-6">
          <h1 className="text-lg font-bold">尚未生成每日热点快照</h1>
          <p className="text-xs text-muted-foreground">
            请在工程根目录执行 <code>npm run sync:daily</code> 拉取今日 GitHub AI 热点与 Antigravity 推荐数据。
          </p>
        </div>
      </div>
    );
  }

  return (
    <DailyDashboardClient
      report={report}
      availableDates={availableDates}
      agyTotalCount={catalog.length}
    />
  );
}
