"use client";

import React, { useEffect, useState } from 'react';

const presets = {
  compact: {
    '--card-padding': '0.75rem',
    '--card-radius': '0.5rem',
    '--kpi-value-size': '1.5rem',
    '--kpi-title-size': '0.625rem',
    '--kpi-subtitle-size': '0.6875rem',
    '--kpi-icon-size': '2rem',
  },
  normal: {
    '--card-padding': '1.25rem',
    '--card-radius': '0.75rem',
    '--kpi-value-size': '2rem',
    '--kpi-title-size': '0.6875rem',
    '--kpi-subtitle-size': '0.75rem',
    '--kpi-icon-size': '2.5rem',
  },
  spacious: {
    '--card-padding': '1.75rem',
    '--card-radius': '1rem',
    '--kpi-value-size': '2.5rem',
    '--kpi-title-size': '0.75rem',
    '--kpi-subtitle-size': '0.875rem',
    '--kpi-icon-size': '3rem',
  },
};

export default function UiSizeControls() {
  const [density, setDensity] = useState<'compact' | 'normal' | 'spacious' | 'custom'>('normal');
  const [stylePreset, setStylePreset] = useState<'minimal' | 'formal' | 'default'>('default');

  const [cardPadding, setCardPadding] = useState<number>(20); // px
  const [cardRadius, setCardRadius] = useState<number>(12); // px
  const [kpiValueSize, setKpiValueSize] = useState<number>(32); // px
  const [kpiIconSize, setKpiIconSize] = useState<number>(40); // px
  const [kpiTitleSize, setKpiTitleSize] = useState<number>(11); // px
  const [kpiSubtitleSize, setKpiSubtitleSize] = useState<number>(12); // px

  useEffect(() => {
    const savedDensity = (localStorage.getItem('ui-density') as any) || 'normal';
    const savedStyle = (localStorage.getItem('ui-style') as any) || 'default';
    setDensity(savedDensity);
    setStylePreset(savedStyle);

    // load granular values if present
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
        setDensity('custom');
      } catch (e) {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (density === 'custom') {
      root.style.setProperty('--card-padding', `${cardPadding}px`);
      root.style.setProperty('--card-radius', `${cardRadius}px`);
      root.style.setProperty('--kpi-value-size', `${kpiValueSize}px`);
      root.style.setProperty('--kpi-icon-size', `${kpiIconSize}px`);
      root.style.setProperty('--kpi-title-size', `${kpiTitleSize}px`);
      root.style.setProperty('--kpi-subtitle-size', `${kpiSubtitleSize}px`);
      localStorage.setItem('ui-size-px', JSON.stringify({ cardPadding, cardRadius, kpiValueSize, kpiIconSize, kpiTitleSize, kpiSubtitleSize }));
      localStorage.setItem('ui-density', 'custom');
      return;
    }

    const values = presets[density as 'compact' | 'normal' | 'spacious'];
    if (values) {
      Object.entries(values).forEach(([k, v]) => document.documentElement.style.setProperty(k, v as string));
      localStorage.setItem('ui-density', density);
    }
  }, [density, cardPadding, cardRadius, kpiValueSize, kpiIconSize, kpiTitleSize, kpiSubtitleSize]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('ui-minimal', 'ui-formal');
    if (stylePreset === 'minimal') root.classList.add('ui-minimal');
    else if (stylePreset === 'formal') root.classList.add('ui-formal');
    localStorage.setItem('ui-style', stylePreset);
  }, [stylePreset]);

  function resetGranular() {
    localStorage.removeItem('ui-size-px');
    setDensity('normal');
    setCardPadding(20);
    setCardRadius(12);
    setKpiValueSize(32);
    setKpiIconSize(40);
    setKpiTitleSize(11);
    setKpiSubtitleSize(12);
  }

  return (
    <div className="fixed top-4 right-4 z-50 w-[360px]">
      <div className="bg-card border border-border rounded-xl p-3 shadow-card">
        <div className="flex items-center justify-between mb-2">
          <div className="text-sm font-semibold">Tampilan UI</div>
          <div className="text-xs text-muted-foreground">{density === 'custom' ? 'Custom' : density}</div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <button className={`flex-1 px-2 py-1 rounded-md text-sm ${density === 'compact' ? 'bg-primary text-primary-foreground' : 'bg-transparent border border-border'}`} onClick={() => setDensity('compact')}>Compact</button>
          <button className={`flex-1 px-2 py-1 rounded-md text-sm ${density === 'normal' ? 'bg-primary text-primary-foreground' : 'bg-transparent border border-border'}`} onClick={() => setDensity('normal')}>Normal</button>
          <button className={`flex-1 px-2 py-1 rounded-md text-sm ${density === 'spacious' ? 'bg-primary text-primary-foreground' : 'bg-transparent border border-border'}`} onClick={() => setDensity('spacious')}>Spacious</button>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <button className={`flex-1 px-2 py-1 rounded-md text-sm ${stylePreset === 'default' ? 'bg-primary text-primary-foreground' : 'bg-transparent border border-border'}`} onClick={() => setStylePreset('default')}>Default</button>
          <button className={`flex-1 px-2 py-1 rounded-md text-sm ${stylePreset === 'minimal' ? 'bg-primary text-primary-foreground' : 'bg-transparent border border-border'}`} onClick={() => setStylePreset('minimal')}>Minimal</button>
          <button className={`flex-1 px-2 py-1 rounded-md text-sm ${stylePreset === 'formal' ? 'bg-primary text-primary-foreground' : 'bg-transparent border border-border'}`} onClick={() => setStylePreset('formal')}>Formal</button>
        </div>

        <details className="mb-2">
          <summary className="text-sm font-medium cursor-pointer">Pengaturan granular</summary>
          <div className="mt-2 space-y-3">
            <div>
              <label className="text-xs text-muted-foreground">Card padding: {cardPadding}px</label>
              <input type="range" min={8} max={40} value={cardPadding} onChange={(e) => { setCardPadding(Number(e.target.value)); setDensity('custom'); }} className="w-full" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Card radius: {cardRadius}px</label>
              <input type="range" min={4} max={24} value={cardRadius} onChange={(e) => { setCardRadius(Number(e.target.value)); setDensity('custom'); }} className="w-full" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">KPI value size: {kpiValueSize}px</label>
              <input type="range" min={16} max={48} value={kpiValueSize} onChange={(e) => { setKpiValueSize(Number(e.target.value)); setDensity('custom'); }} className="w-full" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">KPI icon size: {kpiIconSize}px</label>
              <input type="range" min={20} max={64} value={kpiIconSize} onChange={(e) => { setKpiIconSize(Number(e.target.value)); setDensity('custom'); }} className="w-full" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Title size: {kpiTitleSize}px</label>
              <input type="range" min={9} max={16} value={kpiTitleSize} onChange={(e) => { setKpiTitleSize(Number(e.target.value)); setDensity('custom'); }} className="w-full" />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">Subtitle size: {kpiSubtitleSize}px</label>
              <input type="range" min={9} max={18} value={kpiSubtitleSize} onChange={(e) => { setKpiSubtitleSize(Number(e.target.value)); setDensity('custom'); }} className="w-full" />
            </div>
            <div className="flex gap-2">
              <button className="flex-1 px-2 py-1 rounded-md text-sm bg-neutral-100 border border-border" onClick={resetGranular}>Reset</button>
              <button className="flex-1 px-2 py-1 rounded-md text-sm bg-primary text-primary-foreground" onClick={() => { /* close details by toggling nothing; state persisted */ }}>Apply</button>
            </div>
          </div>
        </details>
      </div>
    </div>
  );
}
