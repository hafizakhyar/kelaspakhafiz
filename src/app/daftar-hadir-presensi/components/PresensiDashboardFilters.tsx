'use client';

import React from 'react';

type RangeType = 'week' | 'last7' | 'custom';

interface PresensiDashboardFiltersProps {
  rangeType: RangeType;
  startDate: string;
  endDate: string;
  onRangeTypeChange: (rangeType: RangeType) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onApply: () => void;
  isLoading: boolean;
}

export default function PresensiDashboardFilters({
  rangeType,
  startDate,
  endDate,
  onRangeTypeChange,
  onStartDateChange,
  onEndDateChange,
  onApply,
  isLoading,
}: PresensiDashboardFiltersProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-card space-y-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-600 text-foreground">Filter Dashboard</span>
        <span className="text-xs text-muted-foreground">Pilih periode ringkasan presensi</span>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="flex items-center gap-2 rounded-xl border border-border bg-muted/70 px-3 py-3 cursor-pointer hover:border-primary transition-colors">
          <input
            type="radio"
            name="dashboardRange"
            value="week"
            checked={rangeType === 'week'}
            onChange={() => onRangeTypeChange('week')}
            className="w-4 h-4 text-primary border-border"
          />
          <div>
            <p className="text-sm font-600 text-foreground">Pekan Ini</p>
            <p className="text-xs text-muted-foreground">Mulai Senin sampai Minggu</p>
          </div>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-border bg-muted/70 px-3 py-3 cursor-pointer hover:border-primary transition-colors">
          <input
            type="radio"
            name="dashboardRange"
            value="last7"
            checked={rangeType === 'last7'}
            onChange={() => onRangeTypeChange('last7')}
            className="w-4 h-4 text-primary border-border"
          />
          <div>
            <p className="text-sm font-600 text-foreground">7 Hari Terakhir</p>
            <p className="text-xs text-muted-foreground">Rentang hari terakhir secara otomatis</p>
          </div>
        </label>

        <label className="flex items-center gap-2 rounded-xl border border-border bg-muted/70 px-3 py-3 cursor-pointer hover:border-primary transition-colors">
          <input
            type="radio"
            name="dashboardRange"
            value="custom"
            checked={rangeType === 'custom'}
            onChange={() => onRangeTypeChange('custom')}
            className="w-4 h-4 text-primary border-border"
          />
          <div>
            <p className="text-sm font-600 text-foreground">Rentang Tanggal</p>
            <p className="text-xs text-muted-foreground">Pilih tanggal mulai dan akhir</p>
          </div>
        </label>
      </div>

      {rangeType === 'custom' && (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-500 uppercase tracking-wide text-muted-foreground">Mulai</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => onStartDateChange(e.target.value)}
              className="bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-500 uppercase tracking-wide text-muted-foreground">Akhir</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => onEndDateChange(e.target.value)}
              className="bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={onApply}
        disabled={isLoading || (rangeType === 'custom' && (!startDate || !endDate || startDate > endDate))}
        className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-600 text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-60"
      >
        {isLoading ? 'Memuat...' : 'Tampilkan Dashboard'}
      </button>
    </div>
  );
}
