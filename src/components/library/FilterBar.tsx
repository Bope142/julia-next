'use client';

import { useState } from 'react';
import type { CrType } from '@/lib/types';
import { CR_TYPE_LABELS } from '@/lib/types';
import styles from './FilterBar.module.css';

const FILTER_TYPES: (CrType | 'tous')[] = ['tous', 'strategique', 'operationnel', 'quotidien', 'hebdo', 'partenaire', 'fondateur'];

const FILTER_LABELS: Record<string, string> = {
  tous: 'Tous',
  ...CR_TYPE_LABELS,
};

interface FilterBarProps {
  activeFilter: CrType | 'tous';
  onFilterChange: (filter: CrType | 'tous') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

export function FilterBar({ activeFilter, onFilterChange, searchQuery, onSearchChange }: FilterBarProps) {
  return (
    <div className={styles.filtersBar}>
      {FILTER_TYPES.map((type) => (
        <button
          key={type}
          className={activeFilter === type ? styles.chipActive : styles.chip}
          onClick={() => onFilterChange(type)}
        >
          {FILTER_LABELS[type]}
        </button>
      ))}
      <input
        className={styles.search}
        type="text"
        placeholder="Filtrer par titre..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  );
}
