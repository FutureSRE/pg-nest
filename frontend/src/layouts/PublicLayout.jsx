import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router'
import Navbar from '@/components/common/Navbar'
import Footer from '@/components/common/Footer'
import CompareBar from '@/components/common/CompareBar'
import ScrollToTop from '@/components/common/ScrollToTop'
import PageLoader from '@/components/common/PageLoader'

export default function PublicLayout() {
  const { pathname } = useLocation()
  const showCompareBar = !['/compare'].includes(pathname) && !pathname.startsWith('/book')
  // PG detail pages have their own sticky "Book now" bar on small screens.
  const onDetailsPage = /^\/pgs\/[^/]+$/.test(pathname)

  return (
    <div className="flex min-h-dvh flex-col">
      <ScrollToTop />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow">
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      {showCompareBar && <CompareBar className={onDetailsPage ? 'hidden lg:block' : ''} />}
    </div>
  )
}
