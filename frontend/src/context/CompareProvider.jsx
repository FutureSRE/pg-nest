import { useCallback, useMemo } from 'react'
import { CompareContext, MAX_COMPARE } from './CompareContext'
import useLocalStorage from '@/hooks/useLocalStorage'
import useToast from '@/hooks/useToast'

export default function CompareProvider({ children }) {
  const [ids, setIds] = useLocalStorage('pgnest.compare', [])
  const toast = useToast()

  const toggle = useCallback(
    (id) => {
      if (ids.includes(id)) {
        setIds(ids.filter((x) => x !== id))
        return
      }
      if (ids.length >= MAX_COMPARE) {
        toast({ tone: 'warning', title: 'Compare list is full', description: `You can compare up to ${MAX_COMPARE} PGs at a time.` })
        return
      }
      setIds([...ids, id])
    },
    [ids, setIds, toast],
  )

  const value = useMemo(
    () => ({
      ids,
      toggle,
      remove: (id) => setIds(ids.filter((x) => x !== id)),
      add: (id) => !ids.includes(id) && ids.length < MAX_COMPARE && setIds([...ids, id]),
      clear: () => setIds([]),
      isSelected: (id) => ids.includes(id),
      isFull: ids.length >= MAX_COMPARE,
    }),
    [ids, setIds, toggle],
  )

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
}
