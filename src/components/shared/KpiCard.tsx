import React from 'react';
import clsx from 'clsx';

interface KpiCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon?: React.ReactNode;
  accentColor?: string;
  onClick?: () => void;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  label,
  value,
  subtext,
  icon,
  accentColor = '#1D4077',
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={clsx(
        'rounded-xl border border-[#D5DCE6] bg-white p-4 shadow-card transition-all',
        onClick && 'cursor-pointer hover:border-[#9EB2CE] hover:shadow-elevated'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-[#5A6675]">
          {label}
        </span>
        {icon && (
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${accentColor}14`, color: accentColor }}
          >
            {icon}
          </div>
        )}
      </div>
      <div className="mt-2 text-2xl font-bold tracking-tight text-[#12294D] tabular-nums">
        {value}
      </div>
      {subtext && <div className="mt-1 text-xs text-[#5A6675]">{subtext}</div>}
    </div>
  );
};
