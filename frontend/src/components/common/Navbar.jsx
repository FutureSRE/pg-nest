import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import Logo from './Logo'
import Container from './Container'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import { cx } from '@/components/ui/cx'
import useAuth from '@/hooks/useAuth'
import useCompare from '@/hooks/useCompare'
import { ROLE_HOME } from '@/data/users'

const LINKS = [
  { to: '/pgs', label: 'Browse PGs' },
  { to: '/compare', label: 'Compare' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { user, logout } = useAuth()
  const { ids } = useCompare()
  const { pathname } = useLocation()
  const [openPath, setOpenPath] = useState(null)
  // The mobile menu closes automatically after navigation because it is keyed to the path it was opened on.
  const open = openPath === pathname

  const linkClass = ({ isActive }) =>
    cx('rounded-lg px-3 py-2 text-sm font-medium transition', isActive ? 'text-brand-700' : 'text-slate-600 hover:text-slate-900')

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-lg">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
              {link.to === '/compare' && ids.length > 0 && (
                <span className="ml-1.5 rounded-full bg-brand-100 px-1.5 py-px text-xs text-brand-800">{ids.length}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Button to={ROLE_HOME[user.role]} variant="secondary" size="sm" icon={LayoutDashboard}>
                Dashboard
              </Button>
              <Link to={ROLE_HOME[user.role]} title={user.name}>
                <Avatar name={user.name} size="sm" />
              </Link>
              <Button variant="ghost" size="icon-sm" onClick={() => logout()} aria-label="Log out">
                <LogOut className="size-4" />
              </Button>
            </>
          ) : (
            <>
              <Button to="/login" variant="ghost" size="sm">
                Log in
              </Button>
              <Button to="/register" size="sm">
                Sign up
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          onClick={() => setOpenPath(open ? null : pathname)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </Container>

      {open && (
        <div className="animate-fade-in border-t border-slate-200 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  cx('rounded-lg px-3 py-2.5 text-sm font-medium', isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-700 hover:bg-slate-50')
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
              {user ? (
                <>
                  <Button to={ROLE_HOME[user.role]} variant="secondary" icon={LayoutDashboard}>
                    Dashboard
                  </Button>
                  <Button variant="outline" icon={LogOut} onClick={() => logout()}>
                    Log out
                  </Button>
                </>
              ) : (
                <>
                  <Button to="/login" variant="outline">
                    Log in
                  </Button>
                  <Button to="/register">Sign up</Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  )
}
