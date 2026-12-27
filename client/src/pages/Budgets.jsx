import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  Plus,
  RefreshCw,
} from 'lucide-react';
import api from '../api/axios';
import useBudgets from '../hooks/useBudgets';
import BudgetCard from '../components/BudgetCard';
import BudgetForm from '../components/BudgetForm';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import {
  currentMonthKey,
  formatINR,
  formatMonthLabel,
  shiftMonthKey,
} from '../utils/format';

function BudgetsSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading budgets">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="animate-pulse rounded-xl border border-gray-200 bg-white p-5">
            <div className="h-4 w-28 rounded bg-gray-200" />
            <div className="mt-3 h-7 w-32 rounded bg-gray-200" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="animate-pulse rounded-xl border border-gray-200 bg-white p-5">
            <div className="h-5 w-32 rounded bg-gray-200" />
            <div className="mt-2 h-5 w-24 rounded-full bg-gray-100" />
            <div className="mt-5 h-4 w-48 rounded bg-gray-200" />
            <div className="mt-2 h-2.5 w-full rounded-full bg-gray-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Budgets() {
  const [month, setMonth] = useState(() => currentMonthKey());
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [prefillCategory, setPrefillCategory] = useState('');
  const [deleting, setDeleting] = useState(null);

  const {
    budgets,
    unbudgeted,
    hasData,
    loading,
    error,
    refetch,
  } = useBudgets(month);

  const monthLabel = formatMonthLabel(month);

  const existingCategories = useMemo(
    () => budgets.map((item) => item.category),
    [budgets]
  );

  const totals = useMemo(() => {
    return budgets.reduce(
      (acc, item) => ({
        limitPaise: acc.limitPaise + item.limitPaise,
        spentPaise: acc.spentPaise + item.spentPaise,
        attentionCount:
          acc.attentionCount + (item.status !== 'ok' ? 1 : 0),
      }),
      { limitPaise: 0, spentPaise: 0, attentionCount: 0 }
    );
  }, [budgets]);

  const remainingTotal = totals.limitPaise - totals.spentPaise;

  const openAdd = (category = '') => {
    setEditing(null);
    setPrefillCategory(category);
    setShowForm(true);
  };

  const openEdit = (budget) => {
    setEditing(budget);
    setPrefillCategory('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
    setPrefillCategory('');
  };

  const saveBudget = async (payload) => {
    await api.put('/budgets', payload);
    closeForm();

    if (payload.month !== month) {
      setMonth(payload.month);
    } else {
      refetch();
    }
  };

  const deleteBudget = async () => {
    await api.delete(`/budgets/${deleting._id}`);
    setDeleting(null);
    refetch();
  };

  const handleMonthInput = (event) => {
    if (event.target.value) {
      setMonth(event.target.value);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Budgets</h2>
          <p className="mt-1 text-sm text-gray-500">
            Track monthly spending limits for {monthLabel}.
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

          <button
            type="button"
            onClick={() => openAdd()}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <Plus size={17} />
            Add budget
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
        <BudgetsSkeleton />
      ) : !hasData && error ? null : (
        <div className={`space-y-6 transition-opacity ${loading ? 'opacity-60' : ''}`}>
          {budgets.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <p className="text-sm font-medium text-gray-500">Total budgeted</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-gray-900">
                  {formatINR(totals.limitPaise)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Across {budgets.length} {budgets.length === 1 ? 'category' : 'categories'}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <p className="text-sm font-medium text-gray-500">Spent on budgeted</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums text-gray-900">
                  {formatINR(totals.spentPaise)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {totals.attentionCount === 0
                    ? 'All budgets on track'
                    : `${totals.attentionCount} ${totals.attentionCount === 1 ? 'budget needs' : 'budgets need'} attention`}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <p className="text-sm font-medium text-gray-500">
                  {remainingTotal < 0 ? 'Total over budget' : 'Total remaining'}
                </p>
                <p
                  className={`mt-2 text-2xl font-semibold tabular-nums ${
                    remainingTotal < 0 ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {formatINR(Math.abs(remainingTotal))}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {remainingTotal < 0
                    ? 'Over combined monthly limits'
                    : 'Available under combined limits'}
                </p>
              </div>
            </div>
          )}

          {budgets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <PiggyBank size={24} aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-gray-900">
                No budgets set for {monthLabel}
              </h3>
              <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
                Set monthly limits by expense category to get early warnings at 80% and track over-budget spending.
              </p>
              <button
                type="button"
                onClick={() => openAdd()}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                <Plus size={17} />
                Create your first budget
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {budgets.map((budget) => (
                <BudgetCard
                  key={budget._id}
                  budget={budget}
                  onEdit={openEdit}
                  onDelete={setDeleting}
                />
              ))}
            </div>
          )}

          {unbudgeted.length > 0 && (
            <section className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="mb-4">
                <h3 className="text-base font-semibold text-gray-900">
                  Unbudgeted spending
                </h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  Expense categories with activity in {monthLabel} that don&apos;t have a monthly limit yet.
                </p>
              </div>

              <div className="divide-y divide-gray-100">
                {unbudgeted.map((item) => (
                  <div
                    key={item.category}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {item.category}
                      </p>
                      <p className="text-xs tabular-nums text-gray-500">
                        {formatINR(item.spentPaise)} spent this month
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openAdd(item.category)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <Plus size={14} />
                      Set budget
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {showForm && (
        <Modal
          title={editing ? `Edit ${editing.category} budget` : 'Set monthly budget'}
          onClose={closeForm}
        >
          <BudgetForm
            month={month}
            budget={editing}
            initialCategory={prefillCategory}
            existingCategories={existingCategories}
            onSave={saveBudget}
            onCancel={closeForm}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete budget?"
          message={`Remove the ${deleting.category} budget of ${formatINR(deleting.limitPaise)} for ${formatMonthLabel(deleting.month)}? Your transactions will not be deleted.`}
          onConfirm={deleteBudget}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
