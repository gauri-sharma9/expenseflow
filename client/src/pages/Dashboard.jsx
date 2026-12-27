import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Scale,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import useDashboard from '../hooks/useDashboard';
import IncomeExpenseChart from '../components/IncomeExpenseChart';
import DashboardSkeleton from '../components/DashboardSkeleton';
import {
  currentMonthKey,
  formatDate,
  formatINR,
  formatMonthLabel,
  shiftMonthKey,
} from '../utils/format';

function SummaryCard({ title, value, subtitle, icon: Icon, iconBg, valueClass = 'text-gray-900' }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
          <Icon size={18} aria-hidden="true" />
        </span>
      </div>
      <p className={`mt-3 text-2xl font-semibold tabular-nums tracking-tight ${valueClass}`}>
        {value}
      </p>
      <p className="mt-1 text-xs text-gray-500">{subtitle}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [month, setMonth] = useState(() => currentMonthKey());

  const {
    summary,
    recentTransactions,
    loading,
    error,
    refetch,
  } = useDashboard(month);

  const firstName = user?.name?.trim().split(/\s+/)[0] || '';
  const monthLabel = formatMonthLabel(month);

  const incomePaise = summary?.incomePaise ?? 0;
  const expensePaise = summary?.expensePaise ?? 0;
  const netPaise = summary?.netPaise ?? 0;
  const incomeCount = summary?.incomeCount ?? 0;
  const expenseCount = summary?.expenseCount ?? 0;
  const totalCount = incomeCount + expenseCount;

  const netStatus =
    netPaise > 0
      ? 'Surplus'
      : netPaise < 0
        ? 'Deficit'
        : 'Break-even';

  const netSubtitle =
    incomePaise > 0
      ? `${netStatus} · ${Math.round((netPaise / incomePaise) * 100)}% of income saved`
      : netStatus;

  const netValueClass =
    netPaise > 0
      ? 'text-emerald-700'
      : netPaise < 0
        ? 'text-red-700'
        : 'text-gray-900';

  const handleMonthInput = (event) => {
    if (event.target.value) {
      setMonth(event.target.value);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            {firstName ? `Welcome back, ${firstName}` : 'Dashboard'}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Financial overview for {monthLabel}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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

          <Link
            to="/transactions"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <Plus size={17} />
            Add transaction
          </Link>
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

      {loading && !summary ? (
        <DashboardSkeleton />
      ) : !summary && error ? null : (
        <div className={`space-y-6 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard
              title="Total income"
              value={formatINR(incomePaise)}
              subtitle={`${incomeCount} ${incomeCount === 1 ? 'entry' : 'entries'}`}
              icon={TrendingUp}
              iconBg="bg-emerald-50 text-emerald-700"
            />

            <SummaryCard
              title="Total expenses"
              value={formatINR(expensePaise)}
              subtitle={`${expenseCount} ${expenseCount === 1 ? 'entry' : 'entries'}`}
              icon={TrendingDown}
              iconBg="bg-orange-50 text-orange-700"
            />

            <SummaryCard
              title="Net balance"
              value={formatINR(netPaise)}
              subtitle={netSubtitle}
              icon={Scale}
              iconBg="bg-indigo-50 text-indigo-700"
              valueClass={netValueClass}
            />

            <SummaryCard
              title="Transactions"
              value={totalCount.toLocaleString('en-IN')}
              subtitle={`${incomeCount} income · ${expenseCount} expense`}
              icon={ArrowLeftRight}
              iconBg="bg-gray-100 text-gray-700"
            />
          </div>

          {!error && !loading && totalCount === 0 && (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
              <h3 className="text-base font-semibold text-gray-900">
                No transactions recorded for {monthLabel}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
                Start by recording an income or expense entry. Your summary totals, balance, and chart will update automatically.
              </p>
              <Link
                to="/transactions"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <Plus size={17} />
                Add your first transaction
              </Link>
            </div>
          )}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            <section className="rounded-xl border border-gray-200 bg-white p-5 lg:col-span-2">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="text-base font-semibold text-gray-900">
                  Income vs expenses
                </h3>
                <span className="text-xs text-gray-500">{monthLabel}</span>
              </div>

              <IncomeExpenseChart
                incomePaise={incomePaise}
                expensePaise={expensePaise}
              />

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4 text-sm">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
                    Income
                  </span>
                  <p className="mt-0.5 font-semibold tabular-nums text-gray-900">
                    {formatINR(incomePaise)}
                  </p>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="h-2.5 w-2.5 rounded-full bg-orange-600" aria-hidden="true" />
                    Expenses
                  </span>
                  <p className="mt-0.5 font-semibold tabular-nums text-gray-900">
                    {formatINR(expensePaise)}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-gray-200 bg-white p-5 lg:col-span-3">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-gray-900">
                    Recent transactions
                  </h3>
                  <p className="text-xs text-gray-500">
                    Latest 5 entries in {monthLabel}
                  </p>
                </div>

                <Link
                  to="/transactions"
                  className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all
                  <ArrowRight size={15} />
                </Link>
              </div>

              {recentTransactions.length === 0 ? (
                <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 text-center">
                  <p className="text-sm text-gray-500">
                    No transactions to display for {monthLabel}.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[500px] text-left text-sm">
                    <thead className="border-b border-gray-100 text-xs font-medium uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="py-2.5 pr-3">Date</th>
                        <th className="px-3 py-2.5">Description</th>
                        <th className="px-3 py-2.5">Category</th>
                        <th className="px-3 py-2.5">Type</th>
                        <th className="py-2.5 pl-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {recentTransactions.map((tx) => (
                        <tr key={tx._id} className="hover:bg-gray-50">
                          <td className="whitespace-nowrap py-3 pr-3 text-gray-600">
                            {formatDate(tx.date)}
                          </td>
                          <td className="max-w-44 truncate px-3 py-3 font-medium text-gray-900">
                            {tx.description || '—'}
                          </td>
                          <td className="px-3 py-3 text-gray-600">
                            {tx.category}
                          </td>
                          <td className="px-3 py-3">
                            <span
                              className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                                tx.type === 'income'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-orange-50 text-orange-700'
                              }`}
                            >
                              {tx.type}
                            </span>
                          </td>
                          <td
                            className={`whitespace-nowrap py-3 pl-3 text-right font-semibold tabular-nums ${
                              tx.type === 'income'
                                ? 'text-emerald-700'
                                : 'text-gray-900'
                            }`}
                          >
                            {tx.type === 'income' ? '+' : '−'}
                            {formatINR(tx.amountPaise)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
