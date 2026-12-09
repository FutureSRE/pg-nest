import { useEffect } from 'react'

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · PGNest` : 'PGNest · Find your next home away from home'
  }, [title])
}
