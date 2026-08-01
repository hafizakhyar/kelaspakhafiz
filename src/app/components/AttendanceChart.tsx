'use client';

import React, { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts';
import { dashboardService, AttendancePerKelas } from '@/lib/services/dashboardService';
import { Settings, Pencil, X, Check } from 'lucide-react';

const CLASS_COLORS = [
  { hadir: '#6366f1', izin: '#a5b4fc', sakit: '#fbbf24', alpa: '#f87171' },
  { hadir: '#10b981', izin: '#6ee7b7', sakit: '#fbbf24', alpa: '#f87171' },
  { hadir: '#3b82f6', izin: '#93c5fd', sakit: '#fbbf24', alpa: '#f87171' },
  { hadir: '#8b5cf6', izin: '#c4b5fd', sakit: '#fbbf24', alpa: '#f87171' },
  { hadir: '#ec4899', izin: '#f9a8d4', sakit: '#fbbf24', alpa: '#f87171' },
  { hadir: '#14b8a6', izin: '#5eead4', sakit: '#fbbf24', alpa: '#f87171' },
];

const PALETTE = [
  '#6366f1', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#14b8a6', '#f59e0b', '#ef4444',
];

interface ChartDataRow {
  kelas: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  total: number;
  persenHadir: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((s, p) => s + (p.value || 0), 0);
  const hadir = payload.find((p) => p.name === 'Hadir')?.value ?? 0;
  const persen = total > 0 ? Math.round((hadir / total) * 1000) / 10 : 0;

  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl p-3.5 shadow-2xl min-w-[180px]">
      <p className="text-xs font-bold text-white mb-2.5 border-b border-gray-700 pb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4 text-xs mb-1.5">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: p.color }} />
            <span className="text-gray-300">{p.name}</span>
          </span>
          <span className="font-bold text-white tabular-nums">{p.value}</span>
        </div>
      ))}
      <div className="border-t border-gray-700 mt-2 pt-2 flex justify-between text-xs">
        <span className="text-gray-400">Kehadiran</span>
        <span className={`font-bold tabular-nums ${persen >= 80 ? 'text-emerald-400' : persen >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
          {persen}%
        </span>
      </div>
    </div>
  );
}

function PersenBadge({ persen }: { persen: number }) {
  const color = persen >= 80 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    : persen >= 60 ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :'bg-red-500/20 text-red-400 border-red-500/30';
  return (
    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${color}`}>
      {persen}%
    </span>
  );
}

type VisibleSeries = { hadir: boolean; izin: boolean; sakit: boolean; alpa: boolean };

export default function AttendanceChart() {
  const [data, setData] = useState<AttendancePerKelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'stacked' | 'grouped'>('stacked');
  const [showSettings, setShowSettings] = useState(false);
  const [visibleSeries, setVisibleSeries] = useState<VisibleSeries>({ hadir: true, izin: true, sakit: true, alpa: true });
  const [pendingVisible, setPendingVisible] = useState<VisibleSeries>({ hadir: true, izin: true, sakit: true, alpa: true });
  const [showBreakdown, setShowBreakdown] = useState(true);
  const [pendingBreakdown, setPendingBreakdown] = useState(true);

  useEffect(() => {
    dashboardService.getAttendancePerKelas().then((d) => {
      setData(d);
      setLoading(false);
    });
  }, []);

  const totalHadir = data.reduce((s, d) => s + d.hadir, 0);
  const totalSiswa = data.reduce((s, d) => s + d.total, 0);
  const avgPersen = totalSiswa > 0 ? Math.round((totalHadir / totalSiswa) * 1000) / 10 : 0;
  const bestKelas = data.length > 0 ? data.reduce((best, d) => d.persenHadir > best.persenHadir ? d : best, data[0]) : null;

  const openSettings = () => {
    setPendingVisible({ ...visibleSeries });
    setPendingBreakdown(showBreakdown);
    setShowSettings(true);
  };

  const applySettings = () => {
    setVisibleSeries({ ...pendingVisible });
    setShowBreakdown(pendingBreakdown);
    setShowSettings(false);
  };

  const seriesLabels: { key: keyof VisibleSeries; label: string; color: string }[] = [
    { key: 'hadir', label: 'Hadir', color: '#6366f1' },
    { key: 'izin', label: 'Izin', color: '#a5b4fc' },
    { key: 'sakit', label: 'Sakit', color: '#fbbf24' },
    { key: 'alpa', label: 'Alpa', color: '#f87171' },
  ];

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card relative">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-border">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-700 text-foreground">Kehadiran Per Kelas</h3>
            <p className="text-xs text-muted-foreground mt-0.5">Rekap total seluruh periode · semua kelas</p>
          </div>
          <div className="flex items-center gap-1">
            <div className="flex items-center gap-1 bg-muted rounded-lg p-0.5 mr-1">
              <button
                onClick={() => setActiveView('stacked')}
                className={`text-[11px] px-2.5 py-1 rounded-md font-600 transition-all ${activeView === 'stacked' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Tumpuk
              </button>
              <button
                onClick={() => setActiveView('grouped')}
                className={`text-[11px] px-2.5 py-1 rounded-md font-600 transition-all ${activeView === 'grouped' ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                Kelompok
              </button>
            </div>
            <button
              onClick={openSettings}
              title="Pengaturan grafik"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <Settings size={14} />
            </button>
            <button
              onClick={openSettings}
              title="Edit tampilan"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
            >
              <Pencil size={14} />
            </button>
          </div>
        </div>

        {/* Settings panel */}
        {showSettings && (
          <div className="absolute top-14 right-4 z-30 bg-card border border-border rounded-xl shadow-card-lg p-4 w-64">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-700 text-foreground">Pengaturan Grafik</span>
              <button onClick={() => setShowSettings(false)} className="p-1 rounded hover:bg-muted transition-colors">
                <X size={13} className="text-muted-foreground" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-600 text-muted-foreground uppercase tracking-wider mb-2">Seri Data</p>
                <div className="space-y-1.5">
                  {seriesLabels.map(({ key, label, color }) => (
                    <div key={key} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: color }} />
                        <span className="text-xs text-foreground">{label}</span>
                      </div>
                      <button
                        onClick={() => setPendingVisible((prev) => ({ ...prev, [key]: !prev[key] }))}
                        className={`w-9 h-5 rounded-full transition-colors relative ${pendingVisible[key] ? 'bg-primary' : 'bg-muted'}`}
                      >
                        <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${pendingVisible[key] ? 'left-4' : 'left-0.5'}`} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-foreground font-500">Tampilkan ringkasan kelas</span>
                <button
                  onClick={() => setPendingBreakdown((v) => !v)}
                  className={`w-9 h-5 rounded-full transition-colors relative ${pendingBreakdown ? 'bg-primary' : 'bg-muted'}`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${pendingBreakdown ? 'left-4' : 'left-0.5'}`} />
                </button>
              </div>
            </div>
            <button
              onClick={applySettings}
              className="mt-3 w-full flex items-center justify-center gap-1.5 text-xs font-600 bg-primary text-primary-foreground py-2 rounded-lg hover:opacity-90 transition-opacity"
            >
              <Check size={13} />
              Terapkan
            </button>
          </div>
        )}

        {/* Summary stats */}
        {!loading && data.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-muted/60 rounded-xl p-3">
              <p className="text-[10px] text-muted-foreground font-500 uppercase tracking-wide">Total Hadir</p>
              <p className="text-xl font-800 text-foreground mt-0.5 tabular-nums">{totalHadir.toLocaleString()}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">dari {totalSiswa.toLocaleString()} sesi</p>
            </div>
            <div className="bg-muted/60 rounded-xl p-3">
              <p className="text-[10px] text-muted-foreground font-500 uppercase tracking-wide">Rata-rata</p>
              <p className={`text-xl font-800 mt-0.5 tabular-nums ${avgPersen >= 80 ? 'text-emerald-500' : avgPersen >= 60 ? 'text-yellow-500' : 'text-red-500'}`}>
                {avgPersen}%
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">tingkat kehadiran</p>
            </div>
            <div className="bg-muted/60 rounded-xl p-3">
              <p className="text-[10px] text-muted-foreground font-500 uppercase tracking-wide">Terbaik</p>
              <p className="text-xl font-800 text-foreground mt-0.5 truncate">{bestKelas?.kelas ?? '—'}</p>
              <p className="text-[10px] text-emerald-500 font-600 mt-0.5">{bestKelas?.persenHadir ?? 0}% hadir</p>
            </div>
          </div>
        )}
      </div>

      {/* Chart */}
      <div className="px-5 pt-4 pb-2">
        {loading ? (
          <div className="h-[240px] bg-muted/50 rounded-xl animate-pulse" />
        ) : data.length === 0 ? (
          <div className="h-[240px] flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <svg className="w-10 h-10 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="text-sm">Belum ada data presensi</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }} barGap={2} barCategoryGap="25%">
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="kelas"
                tick={{ fontSize: 11, fill: 'var(--muted-foreground)', fontWeight: 600 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)', radius: 6 }} />
              <Legend
                wrapperStyle={{ fontSize: 11, paddingTop: 12 }}
                iconType="square"
                iconSize={9}
              />
              {visibleSeries.hadir && (
                <Bar dataKey="hadir" name="Hadir" stackId={activeView === 'stacked' ? 'a' : undefined} fill="#6366f1" radius={activeView === 'stacked' ? [0,0,0,0] : [4,4,0,0]}>
                  {data.map((_, i) => (
                    <Cell key={`hadir-${i}`} fill={PALETTE[i % PALETTE.length]} />
                  ))}
                </Bar>
              )}
              {visibleSeries.izin && (
                <Bar dataKey="izin" name="Izin" stackId={activeView === 'stacked' ? 'a' : undefined} fill="#a5b4fc" radius={activeView === 'stacked' ? [0,0,0,0] : [4,4,0,0]} />
              )}
              {visibleSeries.sakit && (
                <Bar dataKey="sakit" name="Sakit" stackId={activeView === 'stacked' ? 'a' : undefined} fill="#fbbf24" radius={activeView === 'stacked' ? [0,0,0,0] : [4,4,0,0]} />
              )}
              {visibleSeries.alpa && (
                <Bar dataKey="alpa" name="Alpa" stackId={activeView === 'stacked' ? 'a' : undefined} fill="#f87171" radius={activeView === 'stacked' ? [4,4,0,0] : [4,4,0,0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Per-class breakdown */}
      {!loading && data.length > 0 && showBreakdown && (
        <div className="px-5 pb-5 pt-2">
          <p className="text-[10px] font-600 text-muted-foreground uppercase tracking-wider mb-2.5">Ringkasan Per Kelas</p>
          <div className="space-y-2">
            {data.map((d, i) => (
              <div key={d.kelas} className="flex items-center gap-3">
                <span
                  className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                  style={{ backgroundColor: PALETTE[i % PALETTE.length] }}
                />
                <span className="text-xs font-600 text-foreground w-16 flex-shrink-0">{d.kelas}</span>
                <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${d.persenHadir}%`,
                      backgroundColor: PALETTE[i % PALETTE.length],
                    }}
                  />
                </div>
                <PersenBadge persen={d.persenHadir} />
                <span className="text-[10px] text-muted-foreground tabular-nums w-20 text-right flex-shrink-0">
                  {d.hadir}/{d.total} hadir
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}