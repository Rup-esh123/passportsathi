import React from 'react';

const toneStyles = {
  default: {
    iconBg: 'bg-muted text-foreground',
    badge: 'bg-muted text-muted-foreground',
  },
  warning: {
    iconBg: 'bg-warning-soft text-warning',
    badge: 'bg-warning-soft text-warning font-semibold',
  },
  info: {
    iconBg: 'bg-info-soft text-info',
    badge: 'bg-info-soft text-info font-semibold',
  },
  success: {
    iconBg: 'bg-success-soft text-success',
    badge: 'bg-success-soft text-success font-semibold',
  },
  destructive: {
    iconBg: 'bg-destructive-soft text-destructive',
    badge: 'bg-destructive-soft text-destructive font-semibold',
  }
};

export const StatCard = ({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'default',
  className = ''
}) => {
  const currentTone = toneStyles[tone] || toneStyles.default;

  return (
    <div className={`rounded-xl border border-border bg-card p-5 shadow-sm transition hover:shadow-md ${className}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-foreground">{value}</p>
        </div>
        {Icon && (
          <div className={`grid size-9 shrink-0 place-items-center rounded-lg ${currentTone.iconBg}`}>
            <Icon className="size-4.5" />
          </div>
        )}
      </div>
      {hint && (
        <div className="mt-3 flex items-center gap-1.5">
          <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] ${currentTone.badge}`}>
            {hint}
          </span>
        </div>
      )}
    </div>
  );
};

export default StatCard;
