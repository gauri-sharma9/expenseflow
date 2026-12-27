import { ALL_CATEGORIES, categoriesFor } from '../utils/constants';

const inputClass =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-auto';

export default function TransactionFilters({ filters, onChange, onReset }) {
  const categories = filters.type
    ? categoriesFor(filters.type)
    : ALL_CATEGORIES;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
      <input
        type="search"
        aria-label="Search transactions by description"
        placeholder="Search description..."
        value={filters.search}
        onChange={(e) => onChange('search', e.target.value)}
        className={`${inputClass} min-w-48 sm:flex-1`}
      />

      <select
        aria-label="Filter by type"
        value={filters.type}
        onChange={(e) => onChange('type', e.target.value)}
        className={inputClass}
      >
        <option value="">All types</option>
        <option value="expense">Expense</option>
        <option value="income">Income</option>
      </select>

      <select
        aria-label="Filter by category"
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
        aria-label="Filter by month"
        value={filters.month}
        onChange={(e) => onChange('month', e.target.value)}
        className={inputClass}
      />

      <button
        type="button"
        onClick={onReset}
        className="rounded-lg px-3 py-2 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        Clear filters
      </button>
    </div>
  );
}