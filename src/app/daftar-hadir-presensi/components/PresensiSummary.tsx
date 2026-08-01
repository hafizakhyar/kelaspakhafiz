import React from 'react';

interface PresensiSummaryProps {
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  total: number;
}

export default function PresensiSummary({
  hadir,
  izin,
  sakit,
  alpa,
  total,
}: PresensiSummaryProps) {
  const pctHadir = total > 0 ? Math.round((hadir / total) * 100) : 0;
  const pctIzin = total > 0 ? Math.round((izin / total) * 100) : 0;
  const pctSakit = total > 0 ? Math.round((sakit / total) * 100) : 0;
  const pctAlpa = total > 0 ? Math.round((alpa / total) * 100) : 0;

  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-600 text-foreground">Ringkasan Kehadiran Hari Ini</h3>
        <span
          className={`text-sm font-700 font-tabular ${
            pctHadir >= 90 ? 'text-[var(--positive)]' : pctHadir >= 75 ? 'text-[var(--warning)]' : 'text-negative'
          }`}
        >
          {pctHadir}% Hadir
        </span>
      </div>

      {/* Progress bar */}
      <div className="flex h-2.5 rounded-full overflow-hidden mb-3 bg-muted">
        <div
          className="bg-[var(--positive)] transition-all duration-500"
          style={{ width: `${pctHadir}%` }}
        />
        <div
          className="bg-[var(--info)] transition-all duration-500"
          style={{ width: `${pctIzin}%` }}
        />
        <div
          className="bg-[var(--warning)] transition-all duration-500"
          style={{ width: `${pctSakit}%` }}
        />
        <div
          className="bg-negative transition-all duration-500"
          style={{ width: `${pctAlpa}%` }}
        />
      </div>

      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Hadir', count: hadir, pct: pctHadir, color: 'text-[var(--positive)]', dot: 'bg-[var(--positive)]' },
          { label: 'Izin', count: izin, pct: pctIzin, color: 'text-[var(--info)]', dot: 'bg-[var(--info)]' },
          { label: 'Sakit', count: sakit, pct: pctSakit, color: 'text-[var(--warning)]', dot: 'bg-[var(--warning)]' },
          { label: 'Alpa', count: alpa, pct: pctAlpa, color: 'text-negative', dot: 'bg-negative' },
        ].map((s) => (
          <div key={`sum-${s.label}`} className="text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <span className={`w-2 h-2 rounded-full ${s.dot}`} />
              <span className="text-[10px] text-muted-foreground font-500">{s.label}</span>
            </div>
            <p className={`text-xl font-800 font-tabular ${s.color}`}>{s.count}</p>
            <p className="text-[10px] text-muted-foreground">{s.pct}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}