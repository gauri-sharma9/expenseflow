
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import Modal from './Modal';
import getErrorMessage from '../utils/getErrorMessage';

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleConfirm = async () => {
    setBusy(true);
    setError('');

    try {
      await onConfirm();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-sm text-gray-600">{message}</p>

      {error && (
        <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div
  style={{
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: '12px',
    marginTop: '24px',
  }}
>
  <button
    type="button"
    onClick={onCancel}
    disabled={busy}
    style={{
      padding: '10px 20px',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      background: 'white',
      color: '#374151',
      cursor: 'pointer',
    }}
  >
    Cancel
  </button>

  <button
    type="button"
    onClick={handleConfirm}
    disabled={busy}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      padding: '10px 20px',
      border: 'none',
      borderRadius: '8px',
      background: '#dc2626',
      color: 'white',
      fontWeight: '600',
      cursor: 'pointer',
    }}
  >
    <Trash2 size={16} />
    {busy ? 'Deleting...' : confirmLabel}
  </button>
</div>
    </Modal>
  );
}
