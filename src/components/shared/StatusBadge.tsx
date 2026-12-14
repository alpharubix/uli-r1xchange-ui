import React from 'react';
import clsx from 'clsx';

export type BadgeTone = 'emerald' | 'amber' | 'crimson' | 'neutral' | 'navy' | 'cobalt';

const TONE_CLASSES: Record<BadgeTone, string> = {
  emerald: 'bg-[#E6F4F1] text-[#0B7A69] border-[#B6E0D8]',
  amber: 'bg-[#FEF3E7] text-[#B4530A] border-[#F6D3AA]',
  crimson: 'bg-[#FCECEB] text-[#B3261E] border-[#F2C0BD]',
  neutral: 'bg-[#EEF2F7] text-[#5A6675] border-[#D5DCE6]',
  navy: 'bg-[#E8EEF7] text-[#1D4077] border-[#C1D1EA]',
  cobalt: 'bg-[#EAF0FC] text-[#2B62C9] border-[#BFD1F5]',
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  sublabel?: string;
  dot?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
  sublabel,
  dot = true,
  className,
}) => {
  const dotColor =
    tone === 'emerald'
      ? 'bg-[#0B7A69]'
      : tone === 'amber'
      ? 'bg-[#B4530A]'
      : tone === 'crimson'
      ? 'bg-[#B3261E]'
      : tone === 'navy'
      ? 'bg-[#1D4077]'
      : tone === 'cobalt'
      ? 'bg-[#2B62C9]'
      : 'bg-[#5A6675]';

  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight',
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot && <span className={clsx('h-1.5 w-1.5 rounded-full shrink-0', dotColor)} />}
      <span>{label}</span>
      {sublabel && <span className="font-normal opacity-75">· {sublabel}</span>}
    </span>
  );
};
