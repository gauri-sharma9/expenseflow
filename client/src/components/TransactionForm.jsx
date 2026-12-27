import { useState } from 'react';
import { format } from 'date-fns';
import { categoriesFor } from '../utils/constants';
import { paiseToRupees } from '../utils/format';
import getErrorMessage from '../utils/getErrorMessage';

const AMOUNT_PATTERN = /^\d{1,9}(\.\d{1,2})?$/;

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100';

export default function TransactionForm({
  transaction,
  onSave,
  onCancel,
}) {
  const [form, setForm] = useState(() => ({
    type: transaction?.type || 'expense',
    amount: transaction
      ? paiseToRupees(transaction.amountPaise)
      : '',
    category: transaction?.category || 'Food',
    description: transaction?.description || '',
    date: transaction
      ? transaction.date.slice(0, 10)
      : format(new Date(), 'yyyy-MM-dd'),
  }));

  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const categories = categoriesFor(form.type);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleTypeChange = (type) => {
    setForm((previous) => ({
      ...previous,
      type,
      category: categoriesFor(type)[0],
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!AMOUNT_PATTERN.test(form.amount.trim())) {
      setError('Enter a valid amount with up to two decimal places.');
      return;
    }

    if (Number(form.amount) <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }

    if (!form.category || !form.date) {
      setError('Please complete all required fields.');
      return;
    }

    if (form.description.length > 200) {
      setError('Description cannot exceed 200 characters.');
      return;
    }

    setSaving(true);

    try {
      await onSave({
        type: form.type,
        amount: form.amount.trim(),
        category: form.category,
        description: form.description.trim(),
        date: form.date,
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

      <Field label="Transaction type">
        <div className="grid grid-cols-2 gap-3">
          {['expense', 'income'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => handleTypeChange(type)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium capitalize ${
                form.type === type
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-gray-300 text-gray-600'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </Field>

      <Field label="Amount (₹)">
        <input
          type="text"
          inputMode="decimal"
          required
          placeholder="e.g. 1500.00"
          value={form.amount}
          onChange={(e) => updateField('amount', e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Category">
        <select
          value={form.category}
          onChange={(e) => updateField('category', e.target.value)}
          className={inputClass}
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Description">
        <input
          type="text"
          maxLength={200}
          placeholder="What was this transaction for?"
          value={form.description}
          onChange={(e) => updateField('description', e.target.value)}
          className={inputClass}
        />
      </Field>

      <Field label="Date">
        <input
          type="date"
          required
          value={form.date}
          onChange={(e) => updateField('date', e.target.value)}
          className={inputClass}
        />
      </Field>

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : transaction ? 'Save changes' : 'Add transaction'}
        </button>
      </div>
    </form>
  );
}