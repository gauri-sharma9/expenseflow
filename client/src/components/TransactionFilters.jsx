import { categoriesFor } from '../utils/constants';

const inputClass =
  'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500';

export default function TransactionFilters({ filters, onChange, onReset }) {
  const categories = filters.type
    ? categoriesFor(filters.type)
    : [
        'Food', 'Transport', 'Shopping', 'Bills',
        'Entertainment', 'Health', 'Education', 'Other',
        'Salary', 'Freelance', 'Investment', 'Gift',
      ];

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4">
      <input
        type="search"
        placeholder="Search description..."
        value={filters.search}
        onChange={(e) => onChange('search', e.target.value)}
        className={`${inputClass} min-w-48 flex-1`}
      />

      <select
        value={filters.type}
        onChange={(e) => onChange('type', e.target.value)}
        className={inputClass}
      >
        <option value="">All types</option>
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>

      <select
        value={filters.category}
        onChange={(e) => onChange('category', e.target.value)}
        className={inputClass}
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>{category}</option>
        ))}
      </select>

      <input
        type="month"
        value={filters.month}
        onChange={(e) => onChange('month', e.target.value)}
        className={inputClass}
      />

      <button
        onClick={onReset}
        className="rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 hover:bg-indigo-50"
      >
        Clear filters
      </button>
    </div>
  );
}