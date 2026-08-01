import React from 'react';
import { CalendarDays, Clock } from 'lucide-react';
import Badge from '@/components/ui/Badge';

interface ScheduleItem {
  id: string;
  title: string;
  kelas: string;
  tanggal: string;
  waktu: string;
  type: 'kuis' | 'lomba' | 'ulangan';
}

const schedules: ScheduleItem[] = [
  {
    id: 'sch-1',
    title: 'Kuis Kimia Bab 3',
    kelas: 'X IPA 1',
    tanggal: 'Rabu, 31 Jul 2026',
    waktu: '08:00–09:00',
    type: 'kuis',
  },
  {
    id: 'sch-2',
    title: 'Ulangan Harian Ikatan Kimia',
    kelas: 'X IPA 2',
    tanggal: 'Kamis, 1 Agu 2026',
    waktu: '10:00–11:00',
    type: 'ulangan',
  },
  {
    id: 'sch-3',
    title: 'Olimpiade Kimia Kabupaten',
    kelas: 'XII IPA (3 siswa)',
    tanggal: 'Sabtu, 9 Agu 2026',
    waktu: '08:00–12:00',
    type: 'lomba',
  },
];

const typeLabel: Record<ScheduleItem['type'], string> = {
  kuis: 'Kuis',
  lomba: 'Lomba',
  ulangan: 'Ulangan',
};

const typeBadge: Record<ScheduleItem['type'], 'info' | 'warning' | 'tuntas'> = {
  kuis: 'info',
  lomba: 'warning',
  ulangan: 'tuntas',
};

export default function UpcomingSchedule() {
  return (
    <div className="bg-card border border-border rounded-xl p-5 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-600 text-foreground">Jadwal Mendatang</h3>
        <button className="text-xs text-primary hover:underline">Kelola jadwal</button>
      </div>
      <div className="space-y-3">
        {schedules.map((item) => (
          <div
            key={item.id}
            className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <CalendarDays size={16} className="text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-500 text-foreground truncate">{item.title}</p>
                <Badge variant={typeBadge[item.type]}>{typeLabel[item.type]}</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">{item.kelas}</p>
              <div className="flex items-center gap-3 mt-1">
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <CalendarDays size={11} />
                  {item.tanggal}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Clock size={11} />
                  {item.waktu}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}