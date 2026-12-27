import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axios';
import getErrorMessage from '../utils/getErrorMessage';

export default function useBudgets(month) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${month}:${reloadKey}`;

  const [state, setState] = useState({
    data: null,
    error: '',
    resolvedKey: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    api.get('/budgets/status', {
      params: { month },
      signal: controller.signal,
    })
      .then((res) => {
        if (!active) return;

        setState({
          data: res.data.data,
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
    budgets: state.data?.budgets ?? [],
    unbudgeted: state.data?.unbudgeted ?? [],
    hasData: state.data !== null,
    loading,
    error,
    refetch,
  };
}
