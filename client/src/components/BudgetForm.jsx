import { useState } from 'react';
import { EXPENSE_CATEGORIES } from '../utils/constants';
import { paiseToRupees } from '../utils/format';
import getErrorMessage from '../utils/getErrorMessage';

const AMOUNT_PATTERN = /^\d{1,9}(\.\d{1,2})?$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-50 disabled:text-gray-500';

export default function BudgetForm({
  month,
  budget,
  initialCategory,
  existingCategories = [],
  onSave,
  onCancel,
}) {
  const isEditing = Boolean(budget);

  const [form, setForm] = useState(() => {
    const defaultCategory =
      budget?.category ||
      initialCategory ||
      EXPENSE_CATEGORIES.find((cat) => !existingCategories.includes(cat)) ||
      EXPENSE_CATEGORIES[0];

    return {
      category: defaultCategory,
      month: budget?.month || month,
      limit: budget ? paiseToRupees(budget.limitPaise) : '',
    };
  });

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const willOverwriteExisting =
    !isEditing &&
    form.month === month &&
    existingCategories.includes(form.category);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const trimmedLimit = form.limit.trim();

    if (!EXPENSE_CATEGORIES.includes(form.category)) {
      setError('Select a valid expense category.');
      return;
    }

    if (!MONTH_PATTERN.test(form.month)) {
      setError('Select a valid month in YYYY-MM format.');
      return;
    }

    if (!AMOUNT_PATTERN.test(trimmedLimit)) {
      setError('Enter a valid amount with up to two decimal places.');
      return;
    }

    if (Number(trimmedLimit) <= 0) {
      setError('Monthly limit must be greater than zero.');
      return;
    }

    setSaving(true);

    try {
      await onSave({
        category: form.category,
        month: form.month,
        limit: trimmedLimit,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">
          Expense category
        </span>
        <select
          value={form.category}
          disabled={isEditing}
          onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
          className={inputClass}
        >
          {EXPENSE_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        {willOverwriteExisting && (
          <p className="mt-1 text-xs text-amber-700">
            A budget already exists for {form.category} this month. Saving will update it.
          </p>
        )}
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">
          Month
        </span>
        <input
          type="month"
          required
          disabled={isEditing}
          value={form.month}
          onChange={(e) => setForm((prev) => ({ ...prev, month: e.target.value }))}
          className={inputClass}
        />
      </label>

      <label className="block">
        <span className="mb-1 block text-sm font-medium text-gray-700">
          Monthly limit (₹)
        </span>
        <input
          type="text"
          inputMode="decimal"
          required
          placeholder="e.g. 5000.00"
          value={form.limit}
          onChange={(e) => setForm((prev) => ({ ...prev, limit: e.target.value }))}
          className={inputClass}
        />
      </label>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : isEditing ? 'Save budget' : 'Set budget'}
        </button>
      </div>
    </form>
  );
}
