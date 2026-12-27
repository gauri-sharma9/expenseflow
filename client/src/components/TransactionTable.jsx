import { Pencil, Trash2 } from 'lucide-react';
import { formatINR, formatDate } from '../utils/format';

export default function TransactionTable({
  transactions,
  onEdit,
  onDelete,
}) {
  if (!transactions.length) {
    return (
      <div className="rounded-xl border border-dashed bg-white p-10 text-center">
        <p className="font-medium text-gray-700">No transactions found</p>
        <p className="mt-1 text-sm text-gray-500">
          Add a transaction or change your filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="w-full min-w-[700px] text-left text-sm">
        <thead className="bg-gray-50 text-gray-500">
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
          {transactions.map((transaction) => (
            <tr key={transaction._id} className="hover:bg-gray-50">
              <td className="whitespace-nowrap px-4 py-4">
                {formatDate(transaction.date)}
              </td>

              <td className="max-w-48 truncate px-4 py-4 font-medium text-gray-800">
                {transaction.description || '—'}
              </td>

              <td className="px-4 py-4">{transaction.category}</td>

              <td className="px-4 py-4">
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                  transaction.type === 'income'
                    ? 'bg-green-50 text-green-700'
                    : 'bg-orange-50 text-orange-700'
                }`}>
                  {transaction.type}
                </span>
              </td>

              <td className={`whitespace-nowrap px-4 py-4 text-right font-semibold ${
                transaction.type === 'income'
                  ? 'text-green-700'
                  : 'text-gray-800'
              }`}>
                {transaction.type === 'income' ? '+' : '−'}
                {formatINR(transaction.amountPaise)}
              </td>

              <td className="px-4 py-4">
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => onEdit(transaction)}
                    aria-label="Edit transaction"
                    className="rounded-lg p-2 text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => onDelete(transaction)}
                    aria-label="Delete transaction"
                    className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}