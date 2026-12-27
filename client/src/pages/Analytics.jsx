import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import useAnalytics from '../hooks/useAnalytics';
import CategoryBreakdownChart from '../components/CategoryBreakdownChart';
import MonthlyTrendsChart from '../components/MonthlyTrendsChart';
import {
  currentMonthKey,
  formatINR,
  formatMonthLabel,
  shiftMonthKey,
} from '../utils/format';

const TREND_OPTIONS = [
  { value: 3, label: '3 months' },
  { value: 6, label: '6 months' },
  { value: 12, label: '12 months' },
];

function AnalyticsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading analytics">
      <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="h-5 w-44 rounded bg-gray-200" />
          <div className="h-9 w-40 rounded-lg bg-gray-100" />
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <div className="mx-auto h-56 w-56 rounded-full bg-gray-100 lg:col-span-2" />
          <div className="space-y-3 lg:col-span-3">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="h-10 w-full rounded bg-gray-100" />
            ))}
          </div>
        </div>
      </div>

      <div className="animate-pulse rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="h-5 w-40 rounded bg-gray-200" />
          <div className="h-9 w-52 rounded-lg bg-gray-100" />
        </div>
        <div className="mt-6 h-72 w-full rounded-lg bg-gray-100" />
      </div>
    </div>
  );
}

export default function Analytics() {
  const [month, setMonth] = useState(() => currentMonthKey());
  const [type, setType] = useState('expense');
  const [monthsCount, setMonthsCount] = useState(6);

  const {
    categoryData,
    trendsData,
    hasData,
    loading,
    error,
    refetch,
  } = useAnalytics({ month, type, monthsCount });

  const monthLabel = formatMonthLabel(month);
  const categories = categoryData?.categories ?? [];
  const categoryTotalPaise = categoryData?.totalPaise ?? 0;
  const trendMonths = useMemo(() => trendsData?.months ?? [], [trendsData]);

  const windowTotals = useMemo(() => {
    return trendMonths.reduce(
      (acc, item) => ({
        incomePaise: acc.incomePaise + item.incomePaise,
        expensePaise: acc.expensePaise + item.expensePaise,
        netPaise: acc.netPaise + item.netPaise,
      }),
      { incomePaise: 0, expensePaise: 0, netPaise: 0 }
    );
  }, [trendMonths]);

  const handleMonthInput = (event) => {
    if (event.target.value) {
      setMonth(event.target.value);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Analytics</h2>
          <p className="mt-1 text-sm text-gray-500">
            Category breakdown and multi-month trends ending {monthLabel}.
          </p>
        </div>

        <div className="inline-flex items-center rounded-lg border border-gray-300 bg-white">
          <button
            type="button"
            onClick={() => setMonth((current) => shiftMonthKey(current, -1))}
            aria-label="Previous month"
            className="rounded-l-lg p-2 text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <ChevronLeft size={18} />
          </button>

          <input
            type="month"
            aria-label="Select month"
            value={month}
            onChange={handleMonthInput}
            className="border-x border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />

          <button
            type="button"
            onClick={() => setMonth((current) => shiftMonthKey(current, 1))}
            aria-label="Next month"
            className="rounded-r-lg p-2 text-gray-600 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1 font-medium hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500"
          >
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {loading && !hasData ? (
        <AnalyticsSkeleton />
      ) : !hasData && error ? null : (
        <div className={`space-y-6 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  Category breakdown
                </h3>
                <p className="text-xs text-gray-500">
                  Share of {type} transactions in {monthLabel}
                </p>
              </div>

              <div
                role="group"
                aria-label="Transaction type for category breakdown"
                className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1"
              >
                {[
                  { value: 'expense', label: 'Expenses' },
                  { value: 'income', label: 'Income' },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={type === option.value}
                    onClick={() => setType(option.value)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      type === option.value
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <CategoryBreakdownChart
              categories={categories}
              totalPaise={categoryTotalPaise}
              type={type}
              monthLabel={monthLabel}
            />
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-gray-900">
                  Monthly trends
                </h3>
                <p className="text-xs text-gray-500">
                  Income, expenses, and net balance over the last {monthsCount} months
                </p>
              </div>

              <div
                role="group"
                aria-label="Trend window length"
                className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1"
              >
                {TREND_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={monthsCount === option.value}
                    onClick={() => setMonthsCount(option.value)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      monthsCount === option.value
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-xs font-medium text-gray-500">
                  {monthsCount}-month income
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-emerald-700">
                  {formatINR(windowTotals.incomePaise)}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-xs font-medium text-gray-500">
                  {monthsCount}-month expenses
                </p>
                <p className="mt-1 text-lg font-semibold tabular-nums text-gray-900">
                  {formatINR(windowTotals.expensePaise)}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 px-4 py-3">
                <p className="text-xs font-medium text-gray-500">
                  {monthsCount}-month net
                </p>
                <p
                  className={`mt-1 text-lg font-semibold tabular-nums ${
                    windowTotals.netPaise < 0
                      ? 'text-red-700'
                      : windowTotals.netPaise > 0
                        ? 'text-indigo-700'
                        : 'text-gray-900'
                  }`}
                >
                  {formatINR(windowTotals.netPaise)}
                </p>
              </div>
            </div>

            <MonthlyTrendsChart months={trendMonths} />
          </section>
        </div>
      )}
    </div>
  );
}
