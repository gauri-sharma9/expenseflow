import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  OctagonAlert,
  Pencil,
  Trash2,
} from 'lucide-react';
import { formatINR } from '../utils/format';

const STATUS_META = {
  ok: {
    label: 'On track',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'bg-emerald-600',
    icon: CheckCircle2,
  },
  warning: {
    label: 'Warning · 80%+',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    bar: 'bg-amber-500',
    icon: AlertTriangle,
  },
  limit_reached: {
    label: 'Limit reached',
    badge: 'bg-orange-50 text-orange-800 border-orange-200',
    bar: 'bg-orange-500',
    icon: AlertCircle,
  },
  exceeded: {
    label: 'Over budget',
    badge: 'bg-red-50 text-red-700 border-red-200',
    bar: 'bg-red-600',
    icon: OctagonAlert,
  },
};

export default function BudgetCard({ budget, onEdit, onDelete }) {
  const meta = STATUS_META[budget.status] || STATUS_META.ok;
  const StatusIcon = meta.icon;
  const clampedPercent = Math.min(Math.max(budget.percentUsed, 0), 100);
  const isExceeded = budget.remainingPaise < 0;
  const isExactLimit = budget.remainingPaise === 0;

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-gray-900">
            {budget.category}
          </h3>
          <span
            className={`mt-1.5 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badge}`}
          >
            <StatusIcon size={13} aria-hidden="true" />
            {meta.label}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(budget)}
            aria-label={`Edit ${budget.category} budget`}
            className="rounded-lg p-2 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <Pencil size={16} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(budget)}
            aria-label={`Delete ${budget.category} budget`}
            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-2 text-sm">
        <p className="tabular-nums text-gray-700">
          <span className="font-semibold text-gray-900">
            {formatINR(budget.spentPaise)}
          </span>{' '}
          spent of {formatINR(budget.limitPaise)}
        </p>
        <p className="shrink-0 font-semibold tabular-nums text-gray-900">
          {budget.percentUsed}%
        </p>
      </div>

      <div
        role="progressbar"
        aria-valuenow={Math.round(clampedPercent)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${budget.category} budget used: ${budget.percentUsed}% (${meta.label})`}
        className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-gray-100"
      >
        <div
          className={`h-full rounded-full transition-all ${meta.bar}`}
          style={{ width: `${clampedPercent}%` }}
        />
      </div>

      <p
        className={`mt-2.5 text-xs font-medium tabular-nums ${
          isExceeded
            ? 'text-red-700'
            : isExactLimit
              ? 'text-orange-700'
              : 'text-gray-600'
        }`}
      >
        {isExceeded
          ? `Exceeded by ${formatINR(Math.abs(budget.remainingPaise))}`
          : isExactLimit
            ? '₹0.00 remaining · Budget limit reached'
            : `${formatINR(budget.remainingPaise)} remaining`}
      </p>
    </article>
  );
}
