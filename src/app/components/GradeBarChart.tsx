'use client';

import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from 'recharts';
import { dashboardService, GradePerKelas } from '@/lib/services/dashboardService';
import { Settings, Pencil, X, Check } from 'lucide-react';

const KKM = 75;

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const val = payload[0].value;
  const tuntas = val >= KKM;
  return (
    <div className="bg-card border border-border rounded-xl p-3 shadow-card-lg">
      <p className="text-xs font-600 text-muted-foreground mb-1">{label}</p>
      <p className="text-base font-700 font-tabular text-foreground">{val.toFixed(1)}</p>
      <p className={`text-xs font-500 mt-1 ${tuntas ? 'text-[var(--positive)]' : 'text-negative'}`}>
        {tuntas ? '✓ Di atas KKM' : '✗ Di bawah KKM'}
      </p>
    </div>
  );
}

const CHART_TYPES = ['Bar', 'Horizontal'] as const;
type ChartType = typeof CHART_TYPES[number];

export default function GradeBarChart() {
  const [data, setData] = useState<GradePerKelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [chartType, setChartType] = useState<ChartType>('Bar');
  const [showKKMLine, setShowKKMLine] = useState(true);
  const [barRadius, setBarRadius] = useState(6);
  const [pendingType, setPendingType] = useState<ChartType>('Bar');
  const [pendingKKM, setPendingKKM] = useState(true);

  useEffect(() => {
    dashboardService.getGradePerKelas().then((grades) => {
      setData(grades);
      setLoading(false);
    });
  }, []);

  const openSettings = () => {
    setPendingType(chartType);
    setPendingKKM(showKKMLine);
    setShowSettings(true);
  };

  const applySettings = () => {
    setChartType(pendingType);
    setShowKKMLine(pendingKKM);
    setBarRadius(pendingType === 'Horizontal' ? 4 : 6);
    setShowSettings(false);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-card relative">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-600 text-foreground">Rata-rata Nilai per Kelas</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Kimia · Semester Ganjil 2026</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-500 px-2 py-1 rounded-md bg-[var(--warning-bg)] text-[var(--warning)]">
            KKM 75
          </span>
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
              <p className="text-[10px] font-600 text-muted-foreground uppercase tracking-wider mb-1.5">Jenis Grafik</p>
              <div className="flex gap-1.5">
                {CHART_TYPES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setPendingType(t)}
                    className={`flex-1 text-xs py-1.5 rounded-lg font-600 border transition-all ${
                      pendingType === t
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-muted text-muted-foreground border-border hover:border-primary/40'
                    }`}
                  >
                    {t === 'Bar' ? 'Vertikal' : 'Horizontal'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-foreground font-500">Tampilkan garis KKM</span>
              <button
                onClick={() => setPendingKKM((v) => !v)}
                className={`w-9 h-5 rounded-full transition-colors relative ${pendingKKM ? 'bg-primary' : 'bg-muted'}`}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${pendingKKM ? 'left-4' : 'left-0.5'}`} />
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

      {loading ? (
        <div className="h-[220px] bg-muted/50 rounded-lg animate-pulse" />
      ) : data.length === 0 ? (
        <div className="h-[220px] flex items-center justify-center text-sm text-muted-foreground">
          Belum ada data nilai
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={data}
            layout={chartType === 'Horizontal' ? 'vertical' : 'horizontal'}
            margin={{ top: 4, right: 4, left: chartType === 'Horizontal' ? 20 : -20, bottom: 0 }}
            barSize={32}
          >
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            {chartType === 'Horizontal' ? (
              <>
                <XAxis type="number" domain={[60, 100]} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="kelas" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} width={48} />
              </>
            ) : (
              <>
                <XAxis dataKey="kelas" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
              </>
            )}
            <Tooltip content={<CustomTooltip />} />
            {showKKMLine && (
              <ReferenceLine
                {...(chartType === 'Horizontal' ? { x: KKM } : { y: KKM })}
                stroke="var(--warning)"
                strokeDasharray="4 4"
                label={{ value: 'KKM', position: chartType === 'Horizontal' ? 'top' : 'right', fontSize: 10, fill: 'var(--warning)' }}
              />
            )}
            <Bar dataKey="rata" name="Rata-rata" radius={[barRadius, barRadius, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-grade-${index + 1}`} fill={entry.rata >= KKM ? 'var(--primary)' : 'var(--negative)'} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}