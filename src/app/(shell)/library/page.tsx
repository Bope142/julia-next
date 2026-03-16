'use client';

import { useState, useMemo, useEffect } from 'react';
import { Topbar } from '@/components/shell/Topbar';
import { Billboard } from '@/components/library/Billboard';
import { FilterBar } from '@/components/library/FilterBar';
import { CrRow } from '@/components/library/CrRow';
import { getReports } from '@/lib/services';
import type { Cr, CrType } from '@/lib/types';

function groupCrsByDate(crs: Cr[]): { label: string; crs: Cr[] }[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1)); // Monday
  const startOfLastWeek = new Date(startOfWeek);
  startOfLastWeek.setDate(startOfWeek.getDate() - 7);

  const groups: Record<string, Cr[]> = {
    "Aujourd'hui": [],
    'Cette semaine': [],
    'Semaine dernière': [],
    'Plus ancien': [],
  };

  crs.forEach((cr) => {
    const crDate = new Date(cr.date);
    const crDay = new Date(crDate.getFullYear(), crDate.getMonth(), crDate.getDate());

    if (crDay.getTime() === today.getTime()) {
      groups["Aujourd'hui"].push(cr);
    } else if (crDay >= startOfWeek) {
      groups['Cette semaine'].push(cr);
    } else if (crDay >= startOfLastWeek) {
      groups['Semaine dernière'].push(cr);
    } else {
      groups['Plus ancien'].push(cr);
    }
  });

  return Object.entries(groups)
    .filter(([, crs]) => crs.length > 0)
    .map(([label, crs]) => ({ label, crs }));
}

export default function LibraryPage() {
  const [activeFilter, setActiveFilter] = useState<CrType | 'tous'>('tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [allCrs, setAllCrs] = useState<Cr[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReports().then((crs) => {
      setAllCrs(crs);
      setLoading(false);
    });
  }, []);

  const sortedCrs = useMemo(() => {
    return [...allCrs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [allCrs]);

  const latestCr = sortedCrs[0];

  const filteredCrs = useMemo(() => {
    let result = sortedCrs;
    if (activeFilter !== 'tous') {
      result = result.filter((cr) => cr.type === activeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((cr) => cr.title.toLowerCase().includes(q));
    }
    return result;
  }, [sortedCrs, activeFilter, searchQuery]);

  const timeGroups = useMemo(() => groupCrsByDate(filteredCrs), [filteredCrs]);

  const favoriteCrs = useMemo(() => filteredCrs.filter((cr) => cr.isFavorite), [filteredCrs]);

  const isLastTimeGroup = (index: number) => index === timeGroups.length - 1 && favoriteCrs.length === 0;

  if (loading) {
    return (
      <>
        <Topbar title="Bibliothèque" />
        <div style={{ padding: '40px', color: 'var(--text-muted)', fontSize: 'var(--font-md)' }}>
          Chargement...
        </div>
      </>
    );
  }

  return (
    <>
      <Topbar title="Bibliothèque" />
      {latestCr && <Billboard cr={latestCr} />}
      <FilterBar
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      {timeGroups.map((group, i) => (
        <CrRow
          key={group.label}
          title={group.label}
          count={group.crs.length}
          crs={group.crs}
          isLast={isLastTimeGroup(i)}
        />
      ))}
      {favoriteCrs.length > 0 && (
        <CrRow
          title="Favoris"
          count={favoriteCrs.length}
          crs={favoriteCrs}
          isLast
          titleIcon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--orange)" stroke="var(--orange)" strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          }
        />
      )}
    </>
  );
}
