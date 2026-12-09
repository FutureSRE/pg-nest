import { Suspense } from 'react'
import { Outlet } from 'react-router'
import { BadgeCheck, CalendarCheck, ShieldCheck } from 'lucide-react'
import Logo from '@/components/common/Logo'
import PageLoader from '@/components/common/PageLoader'
import PGImage from '@/components/common/PGImage'

const POINTS = [
  { icon: ShieldCheck, text: 'Every owner and property verified by our team' },
  { icon: CalendarCheck, text: 'Live bed availability and instant booking requests' },
  { icon: BadgeCheck, text: 'Rent, documents and maintenance in one dashboard' },
]

export default function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-brand-900 lg:block">
        <PGImage hue={178} variant={1} className="absolute inset-0 opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-950/90 via-brand-900/70 to-brand-800/40" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Logo light />
          <div className="max-w-md">
            <h2 className="text-3xl leading-tight font-semibold text-white">A calmer way to find and manage PG living.</h2>
            <ul className="mt-8 space-y-4">
              {POINTS.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-brand-50">
                  <span className="grid size-9 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
                    <Icon className="size-4.5" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <figure className="max-w-md rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur">
            <blockquote className="text-sm leading-relaxed text-brand-50">
              “I shortlisted, compared and booked my PG in one evening. The availability calendar saved me three site visits.”
            </blockquote>
            <figcaption className="mt-3 text-xs text-brand-200">Aditi Verma · Software engineer, Bengaluru</figcaption>
          </figure>
        </div>
      </aside>

      <main className="flex flex-col px-4 py-8 sm:px-8">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
    </div>
  )
}
