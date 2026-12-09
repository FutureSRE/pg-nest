import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { Bell, ChevronDown, Globe, LogOut, Menu, UserRound, X } from 'lucide-react'
import Logo from '@/components/common/Logo'
import Avatar from '@/components/ui/Avatar'
import Badge from '@/components/ui/Badge'
import { cx } from '@/components/ui/cx'
import ScrollToTop from '@/components/common/ScrollToTop'
import { DashboardSkeleton } from '@/components/common/PageLoader'
import useAuth from '@/hooks/useAuth'
import { NAV_CONFIG, NOTIFICATION_PATH } from './navConfig'
import { ROLE_HOME, ROLE_LABELS } from '@/data/users'

function Sidebar({ role, user, onLogout, onNavigate }) {
  const items = NAV_CONFIG[role]
  return (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center border-b border-slate-100 px-5">
        <Logo to={ROLE_HOME[role]} />
      </div>
      <div className="px-5 pt-5 pb-2">
        <Badge tone="brand">{ROLE_LABELS[role]} workspace</Badge>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2 scrollbar-thin" aria-label="Dashboard">
        {items.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cx(
                'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
              )
            }
          >
            {({ isActive }) => (
              <>
                <Icon className={cx('size-[18px]', isActive ? 'text-brand-700' : 'text-slate-400 group-hover:text-slate-600')} />
                <span className="flex-1">{label}</span>
                {badge > 0 && (
                  <span className={cx('rounded-full px-2 py-px text-xs font-semibold', isActive ? 'bg-brand-700 text-white' : 'bg-slate-100 text-slate-600')}>
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-slate-100 p-3">
        <div className="flex items-center gap-3 rounded-xl p-2">
          <Avatar name={user.name} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
            <p className="truncate text-xs text-slate-500">{user.email}</p>
          </div>
          <button type="button" onClick={onLogout} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label="Log out">
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function DashboardLayout({ role }) {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()
  const [drawerPath, setDrawerPath] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const drawerOpen = drawerPath === pathname

  const items = NAV_CONFIG[role]
  const current = items.find((item) => (item.end ? pathname === item.to : pathname.startsWith(item.to)))
  const notificationItem = items.find((item) => item.to === NOTIFICATION_PATH[role])

  const handleLogout = () => logout('/')

  return (
    <div className="min-h-dvh bg-slate-50">
      <ScrollToTop />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 lg:block">
        <Sidebar role={role} user={user} onLogout={handleLogout} />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-slate-950/50" onClick={() => setDrawerPath(null)} aria-hidden="true" />
          <aside className="relative h-full w-72 max-w-[85vw] animate-slide-in shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerPath(null)}
              className="absolute top-4 right-3 z-10 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              aria-label="Close navigation"
            >
              <X className="size-5" />
            </button>
            <Sidebar role={role} user={user} onLogout={handleLogout} onNavigate={() => setDrawerPath(null)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/85 px-4 backdrop-blur-lg sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setDrawerPath(pathname)}
            className="-ml-1 rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Open navigation"
          >
            <Menu className="size-5" />
          </button>
          <nav className="min-w-0 flex-1 text-sm" aria-label="Breadcrumb">
            <ol className="flex items-center gap-1.5 text-slate-500">
              <li className="hidden sm:block">{ROLE_LABELS[role]}</li>
              <li className="hidden sm:block" aria-hidden="true">
                /
              </li>
              <li className="truncate font-medium text-slate-900">{current?.label ?? 'Dashboard'}</li>
            </ol>
          </nav>

          <Link to="/" className="hidden items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 sm:inline-flex">
            <Globe className="size-4" /> View site
          </Link>
          {notificationItem && (
            <Link to={notificationItem.to} className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Notifications">
              <Bell className="size-5" />
              {notificationItem.badge > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-rose-500 ring-2 ring-white" />}
            </Link>
          )}

          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 rounded-lg p-1 pr-2 hover:bg-slate-100"
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              <Avatar name={user.name} size="sm" />
              <span className="hidden text-sm font-medium text-slate-800 md:block">{user.name.split(' ')[0]}</span>
              <ChevronDown className="hidden size-4 text-slate-400 md:block" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} aria-hidden="true" />
                <div role="menu" className="absolute right-0 z-20 mt-2 w-60 animate-scale-in rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2.5">
                    <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.title ?? user.email}</p>
                  </div>
                  {role === 'tenant' && (
                    <Link role="menuitem" to="/tenant/profile" onClick={() => setMenuOpen(false)} className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                      <UserRound className="size-4" /> My profile
                    </Link>
                  )}
                  <Link role="menuitem" to="/" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">
                    <Globe className="size-4" /> Back to website
                  </Link>
                  <button role="menuitem" type="button" onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50">
                    <LogOut className="size-4" /> Log out
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        <div className="border-b border-sky-100 bg-sky-50 px-4 py-2 text-center text-xs text-sky-800 sm:px-6 lg:px-8">
          Demo workspace · Sample data only. Changes are kept in this browser session and are not saved to a server.
        </div>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Suspense fallback={<DashboardSkeleton />}>
            <div key={pathname} className="animate-fade-in">
              <Outlet />
            </div>
          </Suspense>
        </main>
      </div>
    </div>
  )
}
