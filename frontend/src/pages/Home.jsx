import { Link } from 'react-router'
import {
  ArrowRight,
  BadgeCheck,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  IndianRupee,
  Quote,
  Receipt,
  Search,
  ShieldCheck,
  Star,
  Wrench,
} from 'lucide-react'
import Container from '@/components/common/Container'
import SearchBar from '@/components/common/SearchBar'
import SectionHeading from '@/components/common/SectionHeading'
import PGCard from '@/components/common/PGCard'
import PGImage from '@/components/common/PGImage'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import Avatar from '@/components/ui/Avatar'
import useAsync from '@/hooks/useAsync'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { pgService } from '@/services/pgService'
import { CITIES } from '@/data/cities'
import { FEATURES, HOW_IT_WORKS, STATS, TESTIMONIALS } from '@/data/content'
import { formatNumber } from '@/services/format'

const FEATURE_ICONS = { ShieldCheck, IndianRupee, CalendarCheck, Receipt, Wrench, BarChart3 }
const STEP_ICONS = [Search, CalendarCheck, CheckCircle2]
const POPULAR = ['Koramangala', 'HSR Layout', 'Hinjewadi', 'Gachibowli', 'Andheri East']

function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/80 via-white to-white">
      <div className="pointer-events-none absolute -top-40 -right-40 size-[520px] rounded-full bg-brand-100/60 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute top-40 -left-40 size-[380px] rounded-full bg-accent-100/50 blur-3xl" aria-hidden="true" />
      <Container className="relative grid items-center gap-12 pt-14 pb-16 lg:grid-cols-[1.15fr_1fr] lg:pt-20 lg:pb-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-medium text-brand-800 shadow-sm">
            <BadgeCheck className="size-3.5 text-brand-600" /> 4,500+ verified PGs across 18 cities
          </span>
          <h1 className="mt-5 text-4xl leading-[1.1] font-bold sm:text-5xl lg:text-[3.4rem]">
            Find a PG that feels <span className="text-brand-700">like home.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            Search verified paying-guest homes, compare them side by side, check live bed availability and book in minutes, without brokers.
          </p>
          <div className="mt-8">
            <SearchBar />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-slate-500">Popular:</span>
            {POPULAR.map((p) => (
              <Link
                key={p}
                to={`/pgs?q=${encodeURIComponent(p)}`}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 transition hover:border-brand-300 hover:text-brand-800"
              >
                {p}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative mx-auto hidden w-full max-w-md lg:block">
          <PGImage hue={172} variant={1} className="aspect-[4/5] rounded-3xl shadow-2xl shadow-brand-900/20" label="Illustration of a PG building" />
          <div className="absolute top-8 -left-10 w-56 animate-fade-in rounded-2xl bg-white p-4 shadow-xl ring-1 ring-slate-200">
            <p className="text-xs text-slate-500">Maple Nest Residency</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">Double sharing · ₹12,500</p>
            <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <span className="size-2 rounded-full bg-emerald-500" /> 5 beds available this week
            </div>
          </div>
          <div className="absolute -right-8 bottom-10 w-60 rounded-2xl bg-white p-4 shadow-xl ring-1 ring-slate-200">
            <div className="flex items-center gap-3">
              <Avatar name="Rohan D" size="sm" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Booking confirmed</p>
                <p className="text-xs text-slate-500">Move-in on 20 Dec</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1 text-accent-400">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="size-3.5 fill-current" />
              ))}
              <span className="ml-1 text-xs text-slate-500">“Smooth from search to keys”</span>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

export default function Home() {
  useDocumentTitle()
  const { data: featured, initialLoading } = useAsync(() => pgService.featured(), [])

  return (
    <>
      <Hero />

      <section className="border-y border-slate-200 bg-white">
        <Container className="grid grid-cols-2 divide-slate-200 py-8 md:grid-cols-4 md:divide-x">
          {STATS.map((s) => (
            <div key={s.label} className="px-4 py-3 text-center">
              <p className="text-2xl font-bold text-slate-900 sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-sm text-slate-500">{s.label}</p>
            </div>
          ))}
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading
            align="left"
            eyebrow="Featured stays"
            title="Handpicked PGs residents love"
            description="Top-rated, verified properties with beds available right now."
            action={
              <Button to="/pgs" variant="outline" iconRight={ArrowRight}>
                View all PGs
              </Button>
            }
          />
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {initialLoading
              ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-[380px] rounded-2xl" />)
              : featured.slice(0, 6).map((pg, i) => <PGCard key={pg.id} pg={pg} index={i} />)}
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Popular cities" title="Explore PGs near where you work or study" />
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {CITIES.map((city, i) => (
              <Link key={city.name} to={`/pgs?city=${encodeURIComponent(city.name)}`} className="group overflow-hidden rounded-2xl ring-1 ring-slate-200 transition hover:-translate-y-0.5 hover:shadow-lg">
                <PGImage hue={city.hue} variant={i} className="aspect-[4/3]">
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                    <p className="font-semibold">{city.name}</p>
                    <p className="text-xs text-white/80">{formatNumber(city.listings)} PGs</p>
                  </div>
                </PGImage>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="How it works" title="From search to move-in in three steps" />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((step, i) => {
              const Icon = STEP_ICONS[i]
              return (
                <li key={step.title} className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="absolute top-6 right-6 text-5xl font-bold text-slate-100">0{i + 1}</span>
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-700 text-white">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
                </li>
              )
            })}
          </ol>
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Why PGNest" title="Built for peace of mind" description="Everything you need to choose confidently and live comfortably." />
          <div className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = FEATURE_ICONS[f.icon]
              return (
                <div key={f.title} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-semibold">{f.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.text}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="relative overflow-hidden rounded-3xl bg-brand-900 px-6 py-12 sm:px-12 lg:py-16">
            <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-brand-600/30 blur-3xl" aria-hidden="true" />
            <div className="relative grid items-center gap-10 lg:grid-cols-2">
              <div>
                <p className="text-sm font-semibold tracking-wide text-accent-300 uppercase">For PG owners</p>
                <h2 className="mt-2 text-3xl font-semibold text-white">Run your PG business from one dashboard</h2>
                <p className="mt-4 text-brand-100">
                  Track occupancy and revenue, manage rooms and beds, approve bookings, follow up on rent and resolve maintenance tickets, all in one place.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button to="/register?role=owner" variant="accent" size="lg">
                    List your PG
                  </Button>
                  <Button to="/login" variant="white" size="lg">
                    Explore the owner demo
                  </Button>
                </div>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {['Occupancy & revenue analytics', 'Bed-level room management', 'Booking approvals', 'Rent tracking & reminders', 'Maintenance workflow', 'Tenant records & KYC'].map((item) => (
                  <li key={item} className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-white ring-1 ring-white/10">
                    <CheckCircle2 className="size-4 shrink-0 text-accent-300" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Testimonials" title="Trusted by residents and owners" />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50/60 p-6">
                <Quote className="size-7 text-brand-300" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-700">“{t.text}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <Avatar name={t.name} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container className="text-center">
          <h2 className="text-3xl font-semibold">Ready to find your next home?</h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-600">Browse verified PGs, compare your favourites and reserve a bed today.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button to="/pgs" size="lg" iconRight={ArrowRight}>
              Start browsing
            </Button>
            <Button to="/register" variant="outline" size="lg">
              Create a free account
            </Button>
          </div>
        </Container>
      </section>
    </>
  )
}
