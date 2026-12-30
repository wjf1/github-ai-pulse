import { DailyDashboardClient } from '@/components/dashboard/DailyDashboardClient';
import {
  getAntigravityCatalog,
  getAvailableDates,
  getDailyReportByDate,
} from '@/lib/data';
import { notFound } from 'next/navigation';

export function generateStaticParams() {
  const dates = getAvailableDates();
  return dates.map((date) => ({ date }));
}

export default async function ArchiveDatePage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const report = getDailyReportByDate(date);
  if (!report) {
    notFound();
  }

  const availableDates = getAvailableDates();
  const catalog = getAntigravityCatalog();

  return (
    <DailyDashboardClient
      report={report}
      availableDates={availableDates}
      agyTotalCount={catalog.length}
    />
  );
}
