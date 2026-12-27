import { ChevronLeft, ChevronRight } from 'lucide-react';
import { shiftMonthKey } from '../utils/format';

export default function MonthPicker({ value, onChange, label = 'Select month' }) {
  const handleInput = (event) => {
    if (event.target.value) {
      onChange(event.target.value);
    }
  };

  return (
    <div className="inline-flex items-center rounded-lg border border-gray-300 bg-white shadow-xs">
      <button
        type="button"
        onClick={() => onChange(shiftMonthKey(value, -1))}
        aria-label="Previous month"
        className="rounded-l-lg p-2 text-gray-600 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>

      <input
        type="month"
        aria-label={label}
        value={value}
        onChange={handleInput}
        className="border-x border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      />

      <button
        type="button"
        onClick={() => onChange(shiftMonthKey(value, 1))}
        aria-label="Next month"
        className="rounded-r-lg p-2 text-gray-600 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
