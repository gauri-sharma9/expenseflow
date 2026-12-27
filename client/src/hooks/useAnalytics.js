import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axios';
import getErrorMessage from '../utils/getErrorMessage';

export default function useAnalytics({ month, type, monthsCount }) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${month}:${type}:${monthsCount}:${reloadKey}`;

  const [state, setState] = useState({
    categoryData: null,
    trendsData: null,
    error: '',
    resolvedKey: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    Promise.all([
      api.get('/analytics/categories', {
        params: { month, type },
        signal: controller.signal,
      }),
      api.get('/analytics/trends', {
        params: { month, months: monthsCount },
        signal: controller.signal,
      }),
    ])
      .then(([categoriesRes, trendsRes]) => {
        if (!active) return;

        setState({
          categoryData: categoriesRes.data.data,
          trendsData: trendsRes.data.data,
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
  }, [month, type, monthsCount, requestKey]);

  const refetch = useCallback(() => {
    setReloadKey((previous) => previous + 1);
  }, []);

  const loading = state.resolvedKey !== requestKey;
  const error = loading ? '' : state.error;

  return {
    categoryData: state.categoryData,
    trendsData: state.trendsData,
    hasData: state.categoryData !== null && state.trendsData !== null,
    loading,
    error,
    refetch,
  };
}
