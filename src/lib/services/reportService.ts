import { MOCK_CRS } from '@/lib/mock/crs';
import { MOCK_CR_DETAIL } from '@/lib/mock/cr-detail';
import type { Cr, CrDetail } from '@/lib/types';

const USE_API = process.env.NEXT_PUBLIC_USE_API === 'true';

export async function getReports(): Promise<Cr[]> {
  if (USE_API) {
    const res = await fetch('/api/reports');
    if (!res.ok) return [];
    const data = await res.json();
    return data.reports;
  }
  return MOCK_CRS;
}

export async function getReportById(id: string): Promise<CrDetail | null> {
  if (USE_API) {
    const res = await fetch(`/api/reports/${id}`);
    if (!res.ok) return null;
    const data = await res.json();
    return data.report;
  }
  return MOCK_CR_DETAIL;
}

export async function getRecentReports(limit: number = 5): Promise<Cr[]> {
  if (USE_API) {
    const res = await fetch(`/api/reports?limit=${limit}`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.reports;
  }
  return MOCK_CRS.slice(0, limit);
}
