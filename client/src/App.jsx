import { useEffect, useState } from 'react';
import axios from 'axios';

export default function App() {
  const [status, setStatus] = useState('Checking API...');

  useEffect(() => {
    axios.get('/api/health')
      .then((res) => setStatus(`API status: ${res.data.status}`))
      .catch(() => setStatus('Cannot reach the API. Is the server running?'));
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="rounded-xl bg-white p-8 text-center shadow">
        <h1 className="text-2xl font-bold text-indigo-600">ExpenseFlow</h1>
        <p className="mt-2 text-gray-600">{status}</p>
      </div>
    </div>
  );
}