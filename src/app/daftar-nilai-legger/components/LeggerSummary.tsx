import React from 'react';

interface LeggerSummaryProps {
  totalSiswa: number;
  tuntas: number;
  belumTuntas: number;
  rataKelas: number;
  nilaiTertinggi: number;
  nilaiTerendah: number;
  kkm: number;
}

export default function LeggerSummary({
  totalSiswa,
  tuntas,
  belumTuntas,
  rataKelas,
  nilaiTertinggi,
  nilaiTerendah,
  kkm,
}: LeggerSummaryProps) {
  const pctTuntas = totalSiswa > 0 ? Math.round((tuntas / totalSiswa) * 100) : 0;

  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-600 text-foreground">Ringkasan Nilai Kelas</h3>
        <span className="text-xs text-muted-foreground">KKM: <span className="font-700 text-[var(--warning)] font-tabular">{kkm}</span></span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Siswa', value: String(totalSiswa), color: 'text-foreground' },
          { label: 'Tuntas', value: String(tuntas), color: 'text-[var(--positive)]' },
          { label: 'Belum Tuntas', value: String(belumTuntas), color: 'text-negative' },
          { label: 'Rata-rata Kelas', value: rataKelas.toFixed(1), color: rataKelas >= kkm ? 'text-[var(--positive)]' : 'text-negative' },
          { label: 'Nilai Tertinggi', value: String(nilaiTertinggi), color: 'text-primary' },
          { label: 'Nilai Terendah', value: String(nilaiTerendah), color: nilaiTerendah >= kkm ? 'text-foreground' : 'text-negative' },
        ].map((s) => (
          <div key={`legsum-${s.label}`} className="text-center p-2 rounded-lg bg-muted/40">
            <p className="text-[10px] text-muted-foreground font-500 mb-1 leading-tight">{s.label}</p>
            <p className={`text-2xl font-800 font-tabular ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>
      {/* Ketuntasan bar */}
      <div className="mt-3">
        <div className="flex justify-between text-xs text-muted-foreground mb-1">
          <span>Ketuntasan Klasikal</span>
          <span className="font-600 text-foreground font-tabular">{pctTuntas}%</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--positive)] rounded-full transition-all duration-500"
            style={{ width: `${pctTuntas}%` }}
          />
        </div>
        <p className="text-[10px] text-muted-foreground mt-1">
          {tuntas} dari {totalSiswa} siswa mencapai KKM
        </p>
      </div>
    </div>
  );
}