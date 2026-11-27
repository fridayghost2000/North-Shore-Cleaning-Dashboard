import { CheckCircle2, Clock, Calendar, AlertCircle, XCircle } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

interface BadgeProps {
  status: string;
  showIcon?: boolean;
  className?: string;
}

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap transition-colors',
  {
    variants: {
      tone: {
        emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        amber: 'bg-amber-50 text-amber-700 border-amber-200',
        blue: 'bg-blue-50 text-blue-700 border-blue-200',
        rose: 'bg-rose-50 text-rose-700 border-rose-200',
        purple: 'bg-purple-50 text-purple-700 border-purple-200',
        slate: 'bg-slate-100 text-slate-600 border-slate-200',
      },
    },
    defaultVariants: {
      tone: 'slate',
    },
  }
);

const statusMap: Record<string, { tone: 'emerald' | 'amber' | 'blue' | 'rose' | 'purple' | 'slate'; icon?: typeof CheckCircle2 }> = {
  Completed: { tone: 'emerald', icon: CheckCircle2 },
  Passed: { tone: 'emerald', icon: CheckCircle2 },
  Paid: { tone: 'emerald', icon: CheckCircle2 },
  Active: { tone: 'emerald' },
  Available: { tone: 'emerald' },
  'In Stock': { tone: 'emerald' },

  'In Progress': { tone: 'amber', icon: Clock },
  'On Job': { tone: 'blue', icon: Clock },
  Pending: { tone: 'amber', icon: Clock },
  'Needs Attention': { tone: 'amber', icon: AlertCircle },
  Maintenance: { tone: 'amber' },

  Scheduled: { tone: 'blue', icon: Calendar },

  Cancelled: { tone: 'slate', icon: XCircle },
  Inactive: { tone: 'slate' },
  'Off Duty': { tone: 'slate' },
  'On Leave': { tone: 'purple' },

  Overdue: { tone: 'rose', icon: AlertCircle },
  'Low Stock': { tone: 'rose', icon: AlertCircle },
};

export function StatusBadge({ status, showIcon = true, className }: BadgeProps) {
  const entry = statusMap[status] ?? { tone: 'slate' as const };
  const Icon = entry.icon;

  return (
    <span className={cn(badgeVariants({ tone: entry.tone }), className)}>
      {showIcon && Icon && <Icon className="w-3 h-3 flex-shrink-0" />}
      {status}
    </span>
  );
}
