import { Pencil, Trash2 } from 'lucide-react';
import { formatINR, formatDate } from '../utils/format';

export default function TransactionTable({
  transactions,
  onEdit,
  onDelete,
}) {
  if (!transactions.length) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <p className="font-medium text-gray-900">No transactions found</p>
        <p className="mt-1 text-sm text-gray-500">
          Add a transaction or adjust your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="border-b border-gray-100 bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3">Description</th>
            <th className="px-4 py-3">Category</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3 text-right">Amount</th>
            <th className="px-4 py-3 text-center">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {transactions.map((transaction) => {
            const label = transaction.description || transaction.category;
            return (
              <tr key={transaction._id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-3.5 text-gray-600">
                  {formatDate(transaction.date)}
                </td>

                <td className="max-w-52 truncate px-4 py-3.5 font-medium text-gray-900">
                  {transaction.description || '—'}
                </td>

                <td className="px-4 py-3.5 text-gray-700">{transaction.category}</td>

                <td className="px-4 py-3.5">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                    transaction.type === 'income'
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-orange-50 text-orange-700'
                  }`}>
                    {transaction.type}
                  </span>
                </td>

                <td className={`whitespace-nowrap px-4 py-3.5 text-right font-semibold tabular-nums ${
                  transaction.type === 'income'
                    ? 'text-emerald-700'
                    : 'text-gray-900'
                }`}>
                  {transaction.type === 'income' ? '+' : '−'}
                  {formatINR(transaction.amountPaise)}
                </td>

                <td className="px-4 py-3.5">
                  <div className="flex justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(transaction)}
                      aria-label={`Edit ${label} transaction`}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-indigo-50 hover:text-indigo-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      <Pencil size={16} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(transaction)}
                      aria-label={`Delete ${label} transaction`}
                      className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}