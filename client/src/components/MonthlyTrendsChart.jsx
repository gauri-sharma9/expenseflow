import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR, formatMonthLabel, formatShortMonth } from '../utils/format';

const compactINR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatAxisTick(value) {
  const rupees = value / 100;
  const abs = Math.abs(rupees);
  const sign = rupees < 0 ? '−' : '';

  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(1)}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(0)}k`;
  }
  return compactINR.format(rupees);
}

function TrendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm shadow-sm">
      <p className="font-medium text-gray-900">{formatMonthLabel(item.month)}</p>
      <dl className="mt-1.5 space-y-1 text-xs tabular-nums">
        <div className="flex items-center justify-between gap-4">
          <dt className="inline-flex items-center gap-1.5 text-gray-600">
            <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
            Income
          </dt>
          <dd className="font-semibold text-gray-900">{formatINR(item.incomePaise)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="inline-flex items-center gap-1.5 text-gray-600">
            <span className="h-2 w-2 rounded-full bg-orange-600" aria-hidden="true" />
            Expenses
          </dt>
          <dd className="font-semibold text-gray-900">{formatINR(item.expensePaise)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-gray-100 pt-1">
          <dt className="inline-flex items-center gap-1.5 text-gray-600">
            <span className="h-2 w-2 rounded-full bg-indigo-600" aria-hidden="true" />
            Net
          </dt>
          <dd className={`font-semibold ${item.netPaise < 0 ? 'text-red-700' : 'text-indigo-700'}`}>
            {formatINR(item.netPaise)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function MonthlyTrendsChart({ months }) {
  const hasAnyActivity = months.some(
    (item) => item.incomePaise > 0 || item.expensePaise > 0
  );

  if (!hasAnyActivity) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 text-center">
        <p className="text-sm text-gray-500">
          No transaction activity in this period. Add income or expense entries to see monthly trends.
        </p>
      </div>
    );
  }

  const chartData = months.map((item) => ({
    ...item,
    label: formatShortMonth(item.month),
  }));

  const hasNegativeNet = months.some((item) => item.netPaise < 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-600" aria-hidden="true" />
          Income
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-orange-600" aria-hidden="true" />
          Expenses
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-indigo-600" aria-hidden="true" />
          Net balance
        </span>
      </div>

      <div
        className="h-72 w-full"
        role="img"
        aria-label={`Monthly income, expense, and net trend across ${months.length} months`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={chartData}
            margin={{ top: 10, right: 12, left: 4, bottom: 4 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#4b5563', fontSize: 12 }}
              interval="preserveStartEnd"
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={68}
              tickFormatter={formatAxisTick}
              tick={{ fill: '#6b7280', fontSize: 12 }}
            />
            {hasNegativeNet && <ReferenceLine y={0} stroke="#9ca3af" strokeDasharray="4 4" />}
            <Tooltip content={<TrendTooltip />} cursor={{ fill: '#f3f4f6' }} />
            <Bar
              dataKey="incomePaise"
              name="Income"
              fill="#059669"
              radius={[6, 6, 0, 0]}
              maxBarSize={28}
            />
            <Bar
              dataKey="expensePaise"
              name="Expenses"
              fill="#ea580c"
              radius={[6, 6, 0, 0]}
              maxBarSize={28}
            />
            <Line
              type="monotone"
              dataKey="netPaise"
              name="Net balance"
              stroke="#4f46e5"
              strokeWidth={2.5}
              dot={{ r: 3.5, fill: '#4f46e5', strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      <div className="overflow-x-auto border-t border-gray-100 pt-4">
        <table className="w-full min-w-[440px] text-left text-sm">
          <thead className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
            <tr>
              <th className="py-2 pr-3">Month</th>
              <th className="px-3 py-2 text-right">Income</th>
              <th className="px-3 py-2 text-right">Expenses</th>
              <th className="py-2 pl-3 text-right">Net balance</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {months.map((item) => (
              <tr key={item.month} className="hover:bg-gray-50">
                <td className="whitespace-nowrap py-2 pr-3 font-medium text-gray-900">
                  {formatMonthLabel(item.month)}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-emerald-700">
                  {formatINR(item.incomePaise)}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-gray-800">
                  {formatINR(item.expensePaise)}
                </td>
                <td
                  className={`whitespace-nowrap py-2 pl-3 text-right font-semibold tabular-nums ${
                    item.netPaise < 0
                      ? 'text-red-700'
                      : item.netPaise > 0
                        ? 'text-indigo-700'
                        : 'text-gray-600'
                  }`}
                >
                  {formatINR(item.netPaise)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
