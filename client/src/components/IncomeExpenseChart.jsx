import {
  BarChart,
  Bar,
  Cell,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatINR } from '../utils/format';

const compactINR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatAxisTick(value) {
  const rupees = value / 100;
  if (Math.abs(rupees) >= 100000) {
    return `₹${(rupees / 100000).toFixed(1)}L`;
  }
  if (Math.abs(rupees) >= 1000) {
    return `₹${(rupees / 1000).toFixed(0)}k`;
  }
  return compactINR.format(rupees);
}

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-sm">
      <p className="font-medium text-gray-900">{item.label}</p>
      <p className="mt-0.5 tabular-nums text-gray-700">
        {formatINR(item.amountPaise)}
      </p>
    </div>
  );
}

export default function IncomeExpenseChart({ incomePaise, expensePaise }) {
  const data = [
    { label: 'Income', amountPaise: incomePaise, color: '#059669' },
    { label: 'Expenses', amountPaise: expensePaise, color: '#ea580c' },
  ];

  const hasActivity = incomePaise > 0 || expensePaise > 0;

  if (!hasActivity) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 text-center">
        <p className="text-sm text-gray-500">
          Income and expense bars will appear once you add transactions for this month.
        </p>
      </div>
    );
  }

  return (
    <div className="h-64 w-full" role="img" aria-label={`Income ${formatINR(incomePaise)} versus expenses ${formatINR(expensePaise)}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 12, right: 12, left: 4, bottom: 4 }}
          barCategoryGap="30%"
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#4b5563', fontSize: 13 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={64}
            tickFormatter={formatAxisTick}
            tick={{ fill: '#6b7280', fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f3f4f6' }} />
          <Bar dataKey="amountPaise" radius={[8, 8, 0, 0]} maxBarSize={72}>
            {data.map((entry) => (
              <Cell key={entry.label} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
