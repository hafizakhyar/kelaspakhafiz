import React from 'react';

type BadgeVariant = 'hadir' | 'izin' | 'sakit' | 'alpa' | 'tuntas' | 'belum' | 'warning' | 'info' | 'default';

interface BadgeProps {
  variant: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  hadir: 'status-hadir',
  izin: 'status-izin',
  sakit: 'status-sakit',
  alpa: 'status-alpa',
  tuntas: 'status-tuntas',
  belum: 'status-belum',
  warning: 'bg-[var(--warning-bg)] text-[var(--warning)]',
  info: 'bg-[var(--info-bg)] text-[var(--info)]',
  default: 'bg-muted text-muted-foreground',
};

export default function Badge({ variant, children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-600 leading-none ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}