import { useMemo, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import api from '../api/axios';
import useTransactions from '../hooks/useTransactions';
import useDebounce from '../hooks/useDebounce';
import TransactionForm from '../components/TransactionForm';
import TransactionTable from '../components/TransactionTable';
import TransactionFilters from '../components/TransactionFilters';
import Pagination from '../components/Pagination';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatINR } from '../utils/format';

const LIMIT = 10;

export default function Transactions() {
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    category: '',
    month: '',
  });

  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 400);

  const params = useMemo(() => ({
    page,
    limit: LIMIT,
    ...(debouncedSearch.trim() && { search: debouncedSearch.trim() }),
    ...(filters.type && { type: filters.type }),
    ...(filters.category && { category: filters.category }),
    ...(filters.month && { month: filters.month }),
  }), [page, debouncedSearch, filters.type, filters.category, filters.month]);

  const {
    transactions,
    pagination,
    loading,
    error,
    refetch,
  } = useTransactions(params);

  const updateFilter = (field, value) => {
    setFilters((previous) => {
      const next = { ...previous, [field]: value };

      if (field === 'type') next.category = '';

      return next;
    });

    setPage(1);
  };

  const resetFilters = () => {
    setFilters({ search: '', type: '', category: '', month: '' });
    setPage(1);
  };

  const saveTransaction = async (payload) => {
    if (editing) {
      await api.put(`/transactions/${editing._id}`, payload);
    } else {
      await api.post('/transactions', payload);
    }

    setShowForm(false);
    setEditing(null);
    if (page !== 1) {
      setPage(1);
    } else {
      refetch();
    }
  };

  const deleteTransaction = async () => {
    await api.delete(`/transactions/${deleting._id}`);

    setDeleting(null);

    if (transactions.length === 1 && page > 1) {
      setPage((previous) => previous - 1);
    } else {
      refetch();
    }
  };

  const openEdit = (transaction) => {
    setEditing(transaction);
    setShowForm(true);
  };

  const openAdd = () => {
    setEditing(null);
    setShowForm(true);
  };

  const totalPages = pagination?.totalPages || 1;
  const total = pagination?.total || 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Transactions</h2>
          <p className="mt-1 text-sm text-gray-500">
            Track and manage your income and expenses.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
        >
          <Plus size={17} aria-hidden="true" />
          Add transaction
        </button>
      </div>

      <TransactionFilters
        filters={filters}
        onChange={updateFilter}
        onReset={resetFilters}
      />

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={refetch}
            className="inline-flex items-center gap-2 rounded-lg px-2.5 py-1 font-medium hover:bg-red-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <RefreshCw size={15} aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {loading && transactions.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-5" aria-busy="true" aria-label="Loading transactions">
          {[0, 1, 2, 3, 4].map((row) => (
            <div key={row} className="h-11 w-full animate-pulse rounded-lg bg-gray-100" />
          ))}
        </div>
      ) : error && transactions.length === 0 ? null : (
        <div className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
          <TransactionTable
            transactions={transactions}
            onEdit={openEdit}
            onDelete={setDeleting}
          />
        </div>
      )}

      {!loading && !error && (
        <Pagination
          page={page}
          totalPages={totalPages}
          total={total}
          onChange={setPage}
        />
      )}

      {showForm && (
        <Modal
          title={editing ? 'Edit transaction' : 'Add transaction'}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
        >
          <TransactionForm
            transaction={editing}
            onSave={saveTransaction}
            onCancel={() => {
              setShowForm(false);
              setEditing(null);
            }}
          />
        </Modal>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete transaction?"
          message={`Are you sure you want to delete this ${deleting.type} of ${formatINR(deleting.amountPaise)}? This action cannot be undone.`}
          onConfirm={deleteTransaction}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}