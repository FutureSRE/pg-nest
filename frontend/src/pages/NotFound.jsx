import { Link, useLocation } from 'react-router'
import { ArrowLeft, Building2, HelpCircle, Home, Search } from 'lucide-react'
import Container from '@/components/common/Container'
import Button from '@/components/ui/Button'
import useDocumentTitle from '@/hooks/useDocumentTitle'

const SHORTCUTS = [
  { to: '/pgs', label: 'Browse PGs', text: 'Find verified PGs in your city', icon: Search },
  { to: '/register?role=owner', label: 'List your PG', text: 'Reach thousands of residents', icon: Building2 },
  { to: '/faq', label: 'Help centre', text: 'Answers to common questions', icon: HelpCircle },
]

export default function NotFound() {
  useDocumentTitle('Page not found')
  const { pathname } = useLocation()

  return (
    <Container className="flex flex-col items-center py-20 text-center sm:py-28">
      <div className="relative">
        <p className="bg-gradient-to-b from-brand-200 to-brand-50 bg-clip-text text-[120px] leading-none font-black text-transparent select-none sm:text-[180px]">404</p>
        <span className="absolute inset-x-0 bottom-4 mx-auto grid size-16 place-items-center rounded-2xl bg-white text-brand-700 shadow-xl ring-1 ring-slate-200 sm:bottom-8">
          <Home className="size-8" />
        </span>
      </div>
      <h1 className="mt-6 text-3xl font-semibold">This room seems to be vacant</h1>
      <p className="mt-3 max-w-md text-slate-600">
        We couldn’t find <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm text-slate-700">{pathname}</code>. It may have moved, or the link might be broken.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to="/" icon={ArrowLeft}>
          Back to home
        </Button>
        <Button to="/pgs" variant="outline">
          Browse PGs
        </Button>
      </div>
      <div className="mt-14 grid w-full max-w-3xl gap-4 sm:grid-cols-3">
        {SHORTCUTS.map(({ to, label, text, icon: Icon }) => (
          <Link key={to} to={to} className="rounded-2xl border border-slate-200 bg-white p-5 text-left transition hover:border-brand-300 hover:shadow-md">
            <Icon className="size-5 text-brand-600" />
            <p className="mt-3 font-semibold text-slate-900">{label}</p>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
          </Link>
        ))}
      </div>
    </Container>
  )
}
