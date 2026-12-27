import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { formatINR } from '../utils/format';

const CATEGORY_COLORS = [
  '#4f46e5', // indigo
  '#059669', // emerald
  '#ea580c', // orange
  '#0284c7', // sky
  '#d97706', // amber
  '#7c3aed', // violet
  '#dc2626', // red
  '#0d9488', // teal
  '#64748b', // slate
];

function CategoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm">
      <p className="font-medium text-gray-900">{item.category}</p>
      <p className="mt-0.5 tabular-nums text-gray-700">
        {formatINR(item.totalPaise)} ({item.percentOfTotal}%)
      </p>
      <p className="text-xs text-gray-500">
        {item.count} {item.count === 1 ? 'entry' : 'entries'}
      </p>
    </div>
  );
}

export default function CategoryBreakdownChart({ categories, totalPaise, type, monthLabel }) {
  if (!categories.length || totalPaise === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 text-center">
        <p className="text-sm text-gray-500">
          No {type} transactions recorded for {monthLabel}.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-5">
      <div
        className="relative h-64 w-full lg:col-span-2"
        role="img"
        aria-label={`${type} category breakdown totaling ${formatINR(totalPaise)}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={categories}
              dataKey="totalPaise"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={94}
              paddingAngle={categories.length > 1 ? 2 : 0}
              stroke="#ffffff"
              strokeWidth={2}
            >
              {categories.map((entry, index) => (
                <Cell
                  key={entry.category}
                  fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                />
              ))}
            </Pie>
            <Tooltip content={<CategoryTooltip />} />
          </PieChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">
            Total {type}
          </span>
          <span className="mt-0.5 text-sm font-semibold tabular-nums text-gray-900">
            {formatINR(totalPaise)}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto lg:col-span-3">
        <table className="w-full min-w-[380px] text-left text-sm">
          <thead className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
            <tr>
              <th className="py-2 pr-3">Category</th>
              <th className="px-3 py-2 text-right">Entries</th>
              <th className="px-3 py-2 text-right">Share</th>
              <th className="py-2 pl-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.map((item, index) => {
              const color = CATEGORY_COLORS[index % CATEGORY_COLORS.length];
              return (
                <tr key={item.category} className="hover:bg-gray-50">
                  <td className="py-2.5 pr-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <span className="font-medium text-gray-900">
                        {item.category}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full max-w-44 overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(Math.max(item.percentOfTotal, 0), 100)}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-gray-600">
                    {item.count}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right tabular-nums text-gray-700">
                    {item.percentOfTotal}%
                  </td>
                  <td className="whitespace-nowrap py-2.5 pl-3 text-right font-semibold tabular-nums text-gray-900">
                    {formatINR(item.totalPaise)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
