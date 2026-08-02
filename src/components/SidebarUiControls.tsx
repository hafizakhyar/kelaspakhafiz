"use client";

import React, { useEffect, useState } from 'react';
import { profileService } from '@/lib/services/profileService';

export default function SidebarUiControls() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [cardPadding, setCardPadding] = useState<number>(20);
  const [cardRadius, setCardRadius] = useState<number>(12);
  const [kpiValueSize, setKpiValueSize] = useState<number>(32);
  const [kpiIconSize, setKpiIconSize] = useState<number>(40);
  const [kpiTitleSize, setKpiTitleSize] = useState<number>(11);
  const [kpiSubtitleSize, setKpiSubtitleSize] = useState<number>(12);

  useEffect(() => {
    // apply persisted local custom values if exist
    const sp = localStorage.getItem('ui-size-px');
    if (sp) {
      try {
        const parsed = JSON.parse(sp);
        if (parsed.cardPadding) setCardPadding(parsed.cardPadding);
        if (parsed.cardRadius) setCardRadius(parsed.cardRadius);
        if (parsed.kpiValueSize) setKpiValueSize(parsed.kpiValueSize);
        if (parsed.kpiIconSize) setKpiIconSize(parsed.kpiIconSize);
        if (parsed.kpiTitleSize) setKpiTitleSize(parsed.kpiTitleSize);
        if (parsed.kpiSubtitleSize) setKpiSubtitleSize(parsed.kpiSubtitleSize);
        applyCustom(parsed);
      } catch (e) {
        // ignore
      }
    } else {
      // try load from profile
      profileService.getProfile().then((p) => {
        const ui = p?.dashboard_preferences?.ui_size_preset;
        if (ui) {
          if (ui.cardPadding) setCardPadding(ui.cardPadding);
          if (ui.cardRadius) setCardRadius(ui.cardRadius);
          if (ui.kpiValueSize) setKpiValueSize(ui.kpiValueSize);
          if (ui.kpiIconSize) setKpiIconSize(ui.kpiIconSize);
          if (ui.kpiTitleSize) setKpiTitleSize(ui.kpiTitleSize);
          if (ui.kpiSubtitleSize) setKpiSubtitleSize(ui.kpiSubtitleSize);
          applyCustom(ui);
        }
      }).catch(()=>{});
    }
  }, []);

  function applyCustom(values: any) {
    const root = document.documentElement;
    if (values.cardPadding) root.style.setProperty('--card-padding', `${values.cardPadding}px`);
    if (values.cardRadius) root.style.setProperty('--card-radius', `${values.cardRadius}px`);
    if (values.kpiValueSize) root.style.setProperty('--kpi-value-size', `${values.kpiValueSize}px`);
    if (values.kpiIconSize) root.style.setProperty('--kpi-icon-size', `${values.kpiIconSize}px`);
    if (values.kpiTitleSize) root.style.setProperty('--kpi-title-size', `${values.kpiTitleSize}px`);
    if (values.kpiSubtitleSize) root.style.setProperty('--kpi-subtitle-size', `${values.kpiSubtitleSize}px`);
  }

  async function saveToProfile() {
    setSaving(true);
    try {
      const prefs = (await profileService.getProfile())?.dashboard_preferences || {};
      const ui = { cardPadding, cardRadius, kpiValueSize, kpiIconSize, kpiTitleSize, kpiSubtitleSize };
      const newPrefs = { ...prefs, ui_size_preset: ui };
      const ok = await profileService.updateDashboardPreferences(newPrefs as any);
      if (ok) {
        localStorage.setItem('ui-size-px', JSON.stringify(ui));
      }
    } catch (e) {
      // ignore
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="px-2">
      <div className="mt-2">
        <button onClick={() => setOpen((s) => !s)} className="w-full flex items-center justify-between gap-2 px-2 py-2 rounded-lg text-sm hover:bg-muted transition-colors">
          <span>Pengaturan Tampilan</span>
          <span className="text-xs text-muted-foreground">{open ? 'Tutup' : 'Buka'}</span>
        </button>
        {open && (
          <div className="mt-2 bg-card border border-border rounded-lg p-2 space-y-2">
            <div>
              <label className="text-[11px] text-muted-foreground">Card padding: {cardPadding}px</label>
              <input type="range" min={8} max={40} value={cardPadding} onChange={(e) => { setCardPadding(Number(e.target.value)); applyCustom({ cardPadding: Number(e.target.value) }); localStorage.setItem('ui-size-px', JSON.stringify({ cardPadding: Number(e.target.value), cardRadius, kpiValueSize, kpiIconSize, kpiTitleSize, kpiSubtitleSize })); }} className="w-full" />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">Card radius: {cardRadius}px</label>
              <input type="range" min={4} max={24} value={cardRadius} onChange={(e) => { setCardRadius(Number(e.target.value)); applyCustom({ cardRadius: Number(e.target.value) }); localStorage.setItem('ui-size-px', JSON.stringify({ cardPadding, cardRadius: Number(e.target.value), kpiValueSize, kpiIconSize, kpiTitleSize, kpiSubtitleSize })); }} className="w-full" />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">KPI value: {kpiValueSize}px</label>
              <input type="range" min={16} max={48} value={kpiValueSize} onChange={(e) => { setKpiValueSize(Number(e.target.value)); applyCustom({ kpiValueSize: Number(e.target.value) }); localStorage.setItem('ui-size-px', JSON.stringify({ cardPadding, cardRadius, kpiValueSize: Number(e.target.value), kpiIconSize, kpiTitleSize, kpiSubtitleSize })); }} className="w-full" />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">KPI icon: {kpiIconSize}px</label>
              <input type="range" min={20} max={64} value={kpiIconSize} onChange={(e) => { setKpiIconSize(Number(e.target.value)); applyCustom({ kpiIconSize: Number(e.target.value) }); localStorage.setItem('ui-size-px', JSON.stringify({ cardPadding, cardRadius, kpiValueSize, kpiIconSize: Number(e.target.value), kpiTitleSize, kpiSubtitleSize })); }} className="w-full" />
            </div>
            <div className="flex gap-2">
              <button className="flex-1 px-2 py-1 rounded-md text-sm bg-transparent border border-border" onClick={() => { localStorage.removeItem('ui-size-px'); }}>Reset Local</button>
              <button className="flex-1 px-2 py-1 rounded-md text-sm bg-primary text-primary-foreground" onClick={saveToProfile} disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan ke Profil'}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
