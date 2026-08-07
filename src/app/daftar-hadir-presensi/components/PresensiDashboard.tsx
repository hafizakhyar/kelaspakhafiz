'use client';

import React from 'react';

export interface PresensiDashboardStat {
  tanggal: string;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  total: number;
  hadirPct: number;
}

interface PresensiDashboardProps {
  kelas: string;
  startDate: string;
  endDate: string;
  totalStudents: number;
  totalDays: number;
  hadir: number;
  izin: number;
  sakit: number;
  alpa: number;
  attendanceRate: number;
  dailyStats: PresensiDashboardStat[];
}

function formatDateLabel(date: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(date));
}

export default function PresensiDashboard({
  kelas,
  startDate,
  endDate,
  totalStudents,
  totalDays,
  hadir,
  izin,
  sakit,
  alpa,
  attendanceRate,
  dailyStats,
}: PresensiDashboardProps) {
  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-card space-y-5">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-lg font-700 text-foreground">Dashboard Kehadiran</h3>
          <p className="text-sm text-muted-foreground">
            {kelas} · {formatDateLabel(startDate)} sampai {formatDateLabel(endDate)}
          </p>
        </div>
        <div className="rounded-xl bg-muted/70 px-3 py-2 text-sm text-muted-foreground">
          {totalDays} hari · {totalStudents} siswa
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Hadir', value: hadir, color: 'text-[var(--positive)]', bg: 'bg-[var(--positive)]/10' },
          { label: 'Izin', value: izin, color: 'text-[var(--info)]', bg: 'bg-[var(--info)]/10' },
          { label: 'Sakit', value: sakit, color: 'text-[var(--warning)]', bg: 'bg-[var(--warning)]/10' },
          { label: 'Alpa', value: alpa, color: 'text-negative', bg: 'bg-negative/10' },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl border border-border p-4">
            <p className="text-xs font-600 uppercase tracking-[0.2em] text-muted-foreground">{item.label}</p>
            <p className={`mt-2 text-3xl font-700 ${item.color}`}>{item.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-border p-4 bg-muted/70">
          <p className="text-xs font-600 uppercase tracking-[0.2em] text-muted-foreground">Tingkat Kehadiran</p>
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Jumlah hadir</span>
              <span>{hadir}</span>
            </div>
            <div className="mt-3 h-3 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--positive)] transition-all duration-300"
                style={{ width: `${attendanceRate}%` }}
              />
            </div>
            <div className="mt-2 text-sm font-600 text-foreground">{attendanceRate}% dari total kemungkinan</div>
          </div>
        </div>

        <div className="rounded-2xl border border-border p-4 bg-muted/70">
          <p className="text-xs font-600 uppercase tracking-[0.2em] text-muted-foreground">Rata-rata per hari</p>
          <div className="mt-4 text-sm text-foreground">
            <p>{totalDays > 0 ? Math.round((hadir / totalDays) * 10) / 10 : 0} kehadiran per hari</p>
            <p className="mt-2 text-muted-foreground">Rata-rata berdasarkan jumlah catatan pertemuan.</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-600 uppercase tracking-[0.18em] text-muted-foreground">Tanggal</th>
              <th className="px-4 py-3 text-right text-xs font-600 uppercase tracking-[0.18em] text-muted-foreground">Hadir</th>
              <th className="px-4 py-3 text-right text-xs font-600 uppercase tracking-[0.18em] text-muted-foreground">Izin</th>
              <th className="px-4 py-3 text-right text-xs font-600 uppercase tracking-[0.18em] text-muted-foreground">Sakit</th>
              <th className="px-4 py-3 text-right text-xs font-600 uppercase tracking-[0.18em] text-muted-foreground">Alpa</th>
              <th className="px-4 py-3 text-right text-xs font-600 uppercase tracking-[0.18em] text-muted-foreground">Total</th>
            </tr>
          </thead>
          <tbody>
            {dailyStats.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-sm text-muted-foreground">
                  Tidak ada data presensi untuk periode ini.
                </td>
              </tr>
            ) : (
              dailyStats.map((row) => (
                <tr key={row.tanggal} className="border-t border-border">
                  <td className="px-4 py-3 text-foreground">{formatDateLabel(row.tanggal)}</td>
                  <td className="px-4 py-3 text-right text-foreground">{row.hadir}</td>
                  <td className="px-4 py-3 text-right text-foreground">{row.izin}</td>
                  <td className="px-4 py-3 text-right text-foreground">{row.sakit}</td>
                  <td className="px-4 py-3 text-right text-foreground">{row.alpa}</td>
                  <td className="px-4 py-3 text-right text-muted-foreground">{row.total}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
