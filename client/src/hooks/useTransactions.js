import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axios';
import getErrorMessage from '../utils/getErrorMessage';

export default function useTransactions(params) {
  const [reloadKey, setReloadKey] = useState(0);
  const paramKey = JSON.stringify(params);
  const requestKey = `${paramKey}:${reloadKey}`;

  const [state, setState] = useState({
    transactions: [],
    pagination: null,
    error: '',
    resolvedKey: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    api.get('/transactions', {
      params: JSON.parse(paramKey),
      signal: controller.signal,
    })
      .then((res) => {
        if (!active) return;

        setState({
          ...res.data.data,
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
  }, [paramKey, requestKey]);

  const refetch = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  const loading = state.resolvedKey !== requestKey;
  const error = loading ? '' : state.error;

  return {
    transactions: state.transactions,
    pagination: state.pagination,
    loading,
    error,
    refetch,
  };
}