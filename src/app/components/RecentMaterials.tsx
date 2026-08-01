'use client';

import React, { useEffect, useState } from 'react';
import { BookOpen, Clock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface LatestMateri {
  kelas: string;
  materi: string;
  bab: string;
  tanggal: string;
}

function formatTanggal(tanggal: string): string {
  const d = new Date(tanggal);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

export default function RecentMaterials() {
  const [data, setData] = useState<LatestMateri[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLatest() {
      const supabase = createClient();
      try {
        const { data: rows, error } = await supabase
          .from('jurnal_mengajar')
          .select('kelas, materi, bab, tanggal')
          .order('tanggal', { ascending: false })
          .order('kelas', { ascending: true });

        if (error || !rows) {
          setLoading(false);
          return;
        }

        // Get latest entry per kelas
        const seen = new Set<string>();
        const latest: LatestMateri[] = [];
        for (const row of rows) {
          if (!seen.has(row.kelas)) {
            seen.add(row.kelas);
            latest.push({ kelas: row.kelas, materi: row.materi, bab: row.bab, tanggal: row.tanggal });
          }
        }
        // Sort by kelas name
        latest.sort((a, b) => a.kelas.localeCompare(b.kelas));
        setData(latest);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchLatest();
  }, []);

  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-card h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-600 text-foreground">Materi Terakhir per Kelas</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Dari Jurnal Mengajar</p>
        </div>
        <div className="p-2 rounded-lg bg-primary/10">
          <BookOpen size={14} className="text-primary" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-2 flex-1">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-12 bg-muted/50 rounded-lg animate-pulse" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-4">
          <BookOpen size={28} className="text-muted-foreground/40 mb-2" />
          <p className="text-xs text-muted-foreground">Belum ada jurnal mengajar</p>
          <a href="/jurnal-mengajar" className="text-xs text-primary mt-1 hover:underline">
            Isi jurnal sekarang
          </a>
        </div>
      ) : (
        <div className="space-y-2 flex-1 overflow-y-auto">
          {data.map((item) => (
            <div
              key={`rm-${item.kelas}`}
              className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 hover:bg-muted/70 transition-colors"
            >
              <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="text-[10px] font-700 text-primary leading-tight text-center">{item.kelas}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-600 text-foreground truncate">{item.materi}</p>
                <p className="text-[10px] text-muted-foreground truncate mt-0.5">{item.bab}</p>
              </div>
              <div className="flex-shrink-0 flex items-center gap-1 text-[10px] text-muted-foreground">
                <Clock size={10} />
                <span>{formatTanggal(item.tanggal)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <a
        href="/jurnal-mengajar"
        className="mt-3 text-center text-xs text-primary hover:underline font-500"
      >
        Lihat semua jurnal →
      </a>
    </div>
  );
}
