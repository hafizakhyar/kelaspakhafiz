'use client';

import React, { useState } from 'react';

export default function JadwalPage() {
  // Data sementara untuk jadwal pelajaran
  const [schedules] = useState([
    { id: 1, day: 'Senin', time: '07:30 - 09:00', subject: 'Kimia', classRoom: 'XII IPA 1', room: 'Lab Kimia' },
    { id: 2, day: 'Senin', time: '09:15 - 10:45', subject: 'Kimia', classRoom: 'XII IPA 2', room: 'Ruang 201' },
    { id: 3, day: 'Selasa', time: '07:30 - 09:00', subject: 'IPA Terpadu', classRoom: 'X E 3', room: 'Ruang 105' },
    { id: 4, day: 'Rabu', time: '10:00 - 11:30', subject: 'Kimia', classRoom: 'XI IPA 3', room: 'Lab Kimia' },
  ]);

  // Data sementara untuk kalender akademik & agenda sekolah
  const [calendar] = useState([
    { id: 1, date: '15 Agustus 2026', event: 'Ujian Tengah Semester (UTS)', description: 'Pelaksanaan UTS ganjil minggu pertama.' },
    { id: 2, date: '20 September 2026', event: 'Rapat Dewan Guru', description: 'Evaluasi tengah semester dan laporan kehadiran siswa.' },
    { id: 3, date: '10 Oktober 2026', event: 'Studi Banding / Field Trip', description: 'Kegiatan luar kelas siswa kelas XII.' },
  ]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header Halaman */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Jadwal Pelajaran & Kalender Akademik</h1>
          <p className="text-sm text-gray-500">Kelola jadwal mengajar mingguan dan agenda penting sekolah dengan mudah.</p>
        </div>
      </div>

      {/* Bagian 1: Tabel Jadwal Pelajaran */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">📅 Jadwal Mengajar Mingguan</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-700 text-sm border-b">
                <th className="p-3">Hari</th>
                <th className="p-3">Waktu</th>
                <th className="p-3">Mata Pelajaran</th>
                <th className="p-3">Kelas</th>
                <th className="p-3">Ruangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 text-sm text-gray-600">
              {schedules.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="p-3 font-medium text-gray-900">{item.day}</td>
                  <td className="p-3">{item.time}</td>
                  <td className="p-3">{item.subject}</td>
                  <td className="p-3">{item.classRoom}</td>
                  <td className="p-3">{item.room}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bagian 2: Kalender Akademik & Agenda */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">🗓️ Kalender Akademik & Agenda Sekolah</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {calendar.map((item) => (
            <div key={item.id} className="border border-gray-200 rounded-lg p-4 bg-gray-50/50 flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                  {item.date}
                </span>
                <h3 className="font-semibold text-gray-800 mt-3">{item.event}</h3>
                <p className="text-sm text-gray-600 mt-1">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}