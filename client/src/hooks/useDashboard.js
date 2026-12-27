import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axios';
import getErrorMessage from '../utils/getErrorMessage';

export default function useDashboard(month) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${month}:${reloadKey}`;

  const [state, setState] = useState({
    summary: null,
    recentTransactions: [],
    error: '',
    resolvedKey: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.all([
      api.get('/analytics/summary', {
        params: { month },
        signal: controller.signal,
      }),
      api.get('/transactions', {
        params: { month, page: 1, limit: 5 },
        signal: controller.signal,
      }),
    ])
      .then(([summaryRes, transactionsRes]) => {
        if (!active) return;

        setState({
          summary: summaryRes.data.data,
          recentTransactions: transactionsRes.data.data.transactions,
          error: '',
          resolvedKey: requestKey,
        });
      })
      .catch((err) => {
        if (!active || axios.isCancel(err) || err.code === 'ERR_CANCELED') return;

        setState((previous) => ({
          ...previous,
          error: getErrorMessage(err),
          resolvedKey: requestKey,
        }));
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [month, requestKey]);

  const refetch = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  const loading = state.resolvedKey !== requestKey;
  const error = loading ? '' : state.error;

  return {
    summary: state.summary,
    recentTransactions: state.recentTransactions,
    loading,
    error,
    refetch,
  };
}
