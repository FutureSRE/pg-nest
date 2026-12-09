import { useCallback, useEffect, useState } from 'react'

/**
 * Runs an async loader (a service call) and tracks its result.
 * Re-runs whenever `deps` change. Previous data is kept while a new request is in flight,
 * so filters can update without the page flashing back to a skeleton.
 *
 *   const { data, loading, error, setData, reload } = useAsync(() => pgService.list(filters), [filters])
 */
export default function useAsync(loader, deps = []) {
  const key = JSON.stringify(deps)
  const [nonce, setNonce] = useState(0)
  const requestKey = `${key}#${nonce}`
  const [state, setState] = useState({ key: null, data: undefined, error: null })

  useEffect(() => {
    let active = true
    loader()
      .then((data) => active && setState({ key: requestKey, data, error: null }))
      .catch((error) => active && setState((s) => ({ key: requestKey, data: s.data, error })))
    return () => {
      active = false
    }
    // The loader is recreated every render; `requestKey` captures everything it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  const setData = useCallback(
    (updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })),
    [],
  )
  const reload = useCallback(() => setNonce((n) => n + 1), [])

  return {
    data: state.data,
    error: state.key === requestKey ? state.error : null,
    loading: state.key !== requestKey,
    initialLoading: state.data === undefined && !state.error,
    setData,
    reload,
  }
}
