import React from 'react';
import { CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';
import type { HealthStatus } from '../types/greentrack';

interface HealthLabelProps {
  status: HealthStatus;
  score?: number;
}

export function HealthLabel({ status, score }: HealthLabelProps) {
  const config = {
    healthy: {
      label: 'Healthy',
      textColor: 'text-[#15803D] dark:text-[#4ADE80]',
      Icon: CheckCircle2,
    },
    needs_care: {
      label: 'Needs Care',
      textColor: 'text-[#B45309] dark:text-[#FBBF24]',
      Icon: AlertTriangle,
    },
    at_risk: {
      label: 'At Risk',
      textColor: 'text-[#B91C1C] dark:text-[#F87171]',
      Icon: AlertOctagon,
    },
  }[status];

  const Icon = config.Icon;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${config.textColor}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{config.label}</span>
      {typeof score === 'number' && (
        <span className="font-mono tabular-nums text-[#5A6B5D] dark:text-[#9CB0A1]">
          · {score}/100
        </span>
      )}
    </span>
  );
}
