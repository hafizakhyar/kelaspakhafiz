'use client';

import React, { useState, useEffect, useCallback } from 'react';
import AppLayout from '@/components/AppLayout';
import {
  BarChart, Bar, LineChart, Line, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  Cell, PieChart, Pie,
} from 'recharts';
import {
  TrendingUp, Users, CheckSquare, Activity,
  ChevronDown, RefreshCw, Award, AlertTriangle,
} from 'lucide-react';
import {
  reportService,
  GradeByAssessmentType,
  AttendanceTrendPoint,
  TaskCompletionByKelas,
  PerformanceDistribution,
  KelasOption,
} from '@/lib/services/reportService';

// ─── Colour palette per kelas ───────────────────────────────────────────────
const KELAS_COLORS = ['#818cf8', '#34d399', '#60a5fa', '#f472b6', '#fb923c', '#a78bfa'];

// ─── Custom tooltip ──────────────────────────────────────────────────────────
const DarkTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-white/10 rounded-xl px-4 py-3 shadow-xl text-xs">
      {label && <p className="text-gray-400 mb-2 font-medium">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
          <span className="text-gray-300">{p.name}:</span>
          <span className="text-white font-semibold">{typeof p.value === 'number' ? p.value.toFixed(1) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

// ─── KPI Card ────────────────────────────────────────────────────────────────
interface KPICardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  color: string;
  trend?: 'up' | 'down' | 'neutral';
}
const KPICard = ({ icon, label, value, sub, color, trend = 'neutral' }: KPICardProps) => (
  <div className="bg-card border border-border rounded-2xl p-5 flex gap-4 items-start">
    <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
      {icon}
    </div>
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground mb-0.5">{label}</p>
      <p className="text-2xl font-bold text-foreground leading-tight">{value}</p>
      <p className={`text-xs mt-0.5 ${trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-muted-foreground'}`}>{sub}</p>
    </div>
  </div>
);

// ─── Section wrapper ─────────────────────────────────────────────────────────
const Section = ({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) => (
  <div className="bg-card border border-border rounded-2xl p-6">
    <div className="mb-5">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
    </div>
    {children}
  </div>
);

// ─── Main page ───────────────────────────────────────────────────────────────
export default function LaporanKPIPage() {
  const [kelasOptions, setKelasOptions] = useState<KelasOption[]>([]);
  const [selectedKelas, setSelectedKelas] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [gradeData, setGradeData] = useState<GradeByAssessmentType[]>([]);
  const [attendanceTrend, setAttendanceTrend] = useState<AttendanceTrendPoint[]>([]);
  const [taskData, setTaskData] = useState<TaskCompletionByKelas[]>([]);
  const [distData, setDistData] = useState<PerformanceDistribution[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [grades, attendance, tasks, dist, options] = await Promise.all([
        reportService.getGradeByAssessmentType(selectedKelas),
        reportService.getAttendanceTrend(selectedKelas, 30),
        reportService.getTaskCompletionByKelas(selectedKelas),
        reportService.getPerformanceDistribution(selectedKelas),
        reportService.getKelasOptions(),
      ]);
      setGradeData(grades);
      setAttendanceTrend(attendance);
      setTaskData(tasks);
      setDistData(dist);
      setKelasOptions(options);
    } finally {
      setLoading(false);
    }
  }, [selectedKelas, refreshKey]);

  useEffect(() => { loadData(); }, [loadData]);

  // ── Derived KPIs ────────────────────────────────────────────────────────
  const avgGradeAll = gradeData.length > 0
    ? (gradeData.reduce((s, r) => s + (r.rataTotal ?? 0), 0) / gradeData.length).toFixed(1)
    : '—';

  const avgAttendance = attendanceTrend.length > 0
    ? (attendanceTrend.reduce((s, r) => s + r.persen, 0) / attendanceTrend.length).toFixed(1)
    : '—';

  const avgTaskCompletion = taskData.length > 0
    ? (taskData.reduce((s, r) => s + r.completionRate, 0) / taskData.length).toFixed(1)
    : '—';

  const totalSiswa = distData.reduce((s, r) => s + r.count, 0);
  const aboveKKM = distData.filter((r) => ['70–79', '80–89', '90–100'].includes(r.range)).reduce((s, r) => s + r.count, 0);
  const aboveKKMPct = totalSiswa > 0 ? ((aboveKKM / totalSiswa) * 100).toFixed(0) : '—';

  // ── Radar data (grade by assessment type, averaged across kelas) ─────────
  const radarData = gradeData.length > 0
    ? [
        { subject: 'NH 1', nilai: gradeData.reduce((s, r) => s + (r.nh1 ?? 0), 0) / gradeData.filter((r) => r.nh1 !== null).length || 0 },
        { subject: 'NH 2', nilai: gradeData.reduce((s, r) => s + (r.nh2 ?? 0), 0) / gradeData.filter((r) => r.nh2 !== null).length || 0 },
        { subject: 'NH 3', nilai: gradeData.reduce((s, r) => s + (r.nh3 ?? 0), 0) / gradeData.filter((r) => r.nh3 !== null).length || 0 },
        { subject: 'UTS', nilai: gradeData.reduce((s, r) => s + (r.uts ?? 0), 0) / gradeData.filter((r) => r.uts !== null).length || 0 },
        { subject: 'UAS', nilai: gradeData.reduce((s, r) => s + (r.uas ?? 0), 0) / gradeData.filter((r) => r.uas !== null).length || 0 },
      ]
    : [];

  // ── Bar data for grade by assessment (per kelas) ─────────────────────────
  const gradeBarData = [
    { name: 'NH 1', ...Object.fromEntries(gradeData.map((r) => [r.kelas, r.nh1])) },
    { name: 'NH 2', ...Object.fromEntries(gradeData.map((r) => [r.kelas, r.nh2])) },
    { name: 'NH 3', ...Object.fromEntries(gradeData.map((r) => [r.kelas, r.nh3])) },
    { name: 'UTS', ...Object.fromEntries(gradeData.map((r) => [r.kelas, r.uts])) },
    { name: 'UAS', ...Object.fromEntries(gradeData.map((r) => [r.kelas, r.uas])) },
  ];

  return (
    <AppLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-foreground">Laporan KPI Kelas</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Tren performa kelas: nilai, kehadiran, tugas, dan distribusi siswa</p>
          </div>
          <div className="flex items-center gap-3">
            {/* Kelas filter */}
            <div className="relative">
              <select
                value={selectedKelas}
                onChange={(e) => setSelectedKelas(e.target.value)}
                className="appearance-none bg-card border border-border text-foreground text-sm rounded-xl pl-3 pr-8 py-2 focus:outline-none focus:ring-2 focus:ring-primary/40 cursor-pointer"
              >
                {kelasOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            </div>
            <button
              onClick={() => setRefreshKey((k) => k + 1)}
              className="flex items-center gap-2 bg-card border border-border text-sm text-muted-foreground hover:text-foreground rounded-xl px-3 py-2 transition-colors"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">Perbarui</span>
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            icon={<Award size={20} className="text-indigo-400" />}
            label="Rata-rata Nilai"
            value={loading ? '…' : avgGradeAll}
            sub="Semua jenis penilaian"
            color="bg-indigo-500/10"
          />
          <KPICard
            icon={<Users size={20} className="text-emerald-400" />}
            label="Tingkat Kehadiran"
            value={loading ? '…' : `${avgAttendance}%`}
            sub="30 hari terakhir"
            color="bg-emerald-500/10"
            trend={parseFloat(avgAttendance) >= 80 ? 'up' : 'down'}
          />
          <KPICard
            icon={<CheckSquare size={20} className="text-sky-400" />}
            label="Penyelesaian Tugas"
            value={loading ? '…' : `${avgTaskCompletion}%`}
            sub="Dikumpulkan + dinilai"
            color="bg-sky-500/10"
            trend={parseFloat(avgTaskCompletion) >= 70 ? 'up' : 'down'}
          />
          <KPICard
            icon={<TrendingUp size={20} className="text-violet-400" />}
            label="Di Atas KKM"
            value={loading ? '…' : `${aboveKKMPct}%`}
            sub={`${aboveKKM} dari ${totalSiswa} siswa`}
            color="bg-violet-500/10"
            trend={parseFloat(aboveKKMPct) >= 70 ? 'up' : 'down'}
          />
        </div>

        {/* Row 1: Grade by assessment + Radar */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          <div className="xl:col-span-3">
            <Section title="Rata-rata Nilai per Jenis Penilaian" subtitle="Perbandingan NH1–UAS antar kelas">
              {loading ? (
                <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">Memuat data…</div>
              ) : gradeBarData.length === 0 || gradeData.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <AlertTriangle size={28} className="text-yellow-500/60" />
                  <span className="text-sm">Belum ada data nilai</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={gradeBarData} barCategoryGap="25%" barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<DarkTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af' }} />
                    {gradeData.map((r, i) => (
                      <Bar key={r.kelas} dataKey={r.kelas} fill={KELAS_COLORS[i % KELAS_COLORS.length]} radius={[4, 4, 0, 0]} maxBarSize={18} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Section>
          </div>

          <div className="xl:col-span-2">
            <Section title="Profil Penilaian" subtitle="Rata-rata semua kelas per komponen">
              {loading ? (
                <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">Memuat data…</div>
              ) : radarData.length === 0 ? (
                <div className="h-64 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                  <AlertTriangle size={28} className="text-yellow-500/60" />
                  <span className="text-sm">Belum ada data</span>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <Radar name="Rata-rata" dataKey="nilai" stroke="#818cf8" fill="#818cf8" fillOpacity={0.25} strokeWidth={2} />
                    <Tooltip content={<DarkTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              )}
            </Section>
          </div>
        </div>

        {/* Row 2: Attendance trend */}
        <Section title="Tren Tingkat Kehadiran" subtitle="Persentase kehadiran harian (30 hari terakhir, hari kerja)">
          {loading ? (
            <div className="h-56 flex items-center justify-center text-muted-foreground text-sm">Memuat data…</div>
          ) : attendanceTrend.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <Activity size={28} className="text-yellow-500/60" />
              <span className="text-sm">Belum ada data presensi</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={attendanceTrend}>
                <defs>
                  <linearGradient id="attendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="label" tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                <YAxis domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} unit="%" />
                <Tooltip content={<DarkTooltip />} />
                <Line
                  type="monotone"
                  dataKey="persen"
                  name="Kehadiran"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: '#34d399' }}
                />
                {/* KKM reference line at 75% */}
                <Line
                  type="monotone"
                  dataKey={() => 75}
                  name="Batas 75%"
                  stroke="#ef4444"
                  strokeWidth={1.5}
                  strokeDasharray="5 4"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Section>

        {/* Row 3: Task completion + Performance distribution */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* Task completion */}
          <Section title="Tingkat Penyelesaian Tugas" subtitle="Persentase tugas dikumpulkan & dinilai per kelas">
            {loading ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">Memuat data…</div>
            ) : taskData.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                <CheckSquare size={28} className="text-yellow-500/60" />
                <span className="text-sm">Belum ada data tugas</span>
              </div>
            ) : (
              <div className="space-y-3">
                {taskData.map((t, i) => (
                  <div key={t.kelas} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground">{t.kelas}</span>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="text-green-400 font-semibold">{t.completionRate}%</span>
                        <span>{t.sudahDinilai} dinilai · {t.perluDiperiksa} diperiksa · {t.belumDikumpulkan} belum</span>
                      </div>
                    </div>
                    <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${t.completionRate}%`,
                          background: KELAS_COLORS[i % KELAS_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Section>

          {/* Performance distribution */}
          <Section title="Distribusi Performa Siswa" subtitle="Sebaran nilai rata-rata seluruh siswa">
            {loading ? (
              <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">Memuat data…</div>
            ) : distData.every((d) => d.count === 0) ? (
              <div className="h-64 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                <TrendingUp size={28} className="text-yellow-500/60" />
                <span className="text-sm">Belum ada data nilai</span>
              </div>
            ) : (
              <div className="flex gap-6 items-center">
                <ResponsiveContainer width="55%" height={220}>
                  <PieChart>
                    <Pie
                      data={distData}
                      dataKey="count"
                      nameKey="range"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {distData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<DarkTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-2.5">
                  {distData.map((d) => (
                    <div key={d.range} className="flex items-center gap-2.5">
                      <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: d.color }} />
                      <span className="text-sm text-muted-foreground flex-1">{d.range}</span>
                      <span className="text-sm font-semibold text-foreground">{d.count}</span>
                      <span className="text-xs text-muted-foreground w-10 text-right">
                        {totalSiswa > 0 ? `${((d.count / totalSiswa) * 100).toFixed(0)}%` : '—'}
                      </span>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-border flex justify-between text-xs text-muted-foreground">
                    <span>Total siswa</span>
                    <span className="font-semibold text-foreground">{totalSiswa}</span>
                  </div>
                </div>
              </div>
            )}
          </Section>
        </div>
      </div>
    </AppLayout>
  );
}
