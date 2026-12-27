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
    setPage(1);
    refetch();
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
          onClick={openAdd}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add transaction
        </button>
      </div>

      <TransactionFilters
        filters={filters}
        onChange={updateFilter}
        onReset={resetFilters}
      />

      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={refetch} className="flex items-center gap-2 font-medium">
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      )}

      {loading && transactions.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
          Loading transactions...
        </div>
      ) : (
        <div className={loading ? 'opacity-50' : ''}>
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
          message={`Are you sure you want to delete this ${deleting.type} of ₹${(deleting.amountPaise / 100).toFixed(2)}? This action cannot be undone.`}
          onConfirm={deleteTransaction}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}