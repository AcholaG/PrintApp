import { useCallback, useEffect, useState } from 'react';

import { api, ApiError } from '@/lib/api';

type State<T> = { path: string | null; data: T | null; error: string | null; loading: boolean };
const message = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong.');

/** Load an API path (again when it changes); `reload` for pull-to-refresh and after changes. Pass null to skip. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<State<T>>({ path: null, data: null, error: null, loading: false });

  useEffect(() => {
    if (!path) return;
    let live = true;
    api<T>(path).then(
      (data) => { if (live) setState({ path, data, error: null, loading: false }); },
      (e) => { if (live) setState((s) => ({ ...s, path, error: message(e), loading: false })); },
    );
    return () => { live = false; };
  }, [path]);

  const reload = useCallback(async () => {
    if (!path) return;
    setState((s) => ({ ...s, loading: true }));
    try { const data = await api<T>(path); setState({ path, data, error: null, loading: false }); }
    catch (e) { setState((s) => ({ ...s, error: message(e), loading: false })); }
  }, [path]);

  // Until the first answer for this path arrives, it's loading (the previous data stays visible meanwhile).
  const loading = !!path && (state.path !== path || state.loading);
  return { data: state.data, error: state.path === path ? state.error : null, loading, reload };
}
