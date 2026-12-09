import { HeartHandshake, Eye, ShieldCheck } from 'lucide-react'
import Container from '@/components/common/Container'
import SectionHeading from '@/components/common/SectionHeading'
import PGImage from '@/components/common/PGImage'
import Button from '@/components/ui/Button'
import Avatar from '@/components/ui/Avatar'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { MILESTONES, STATS, TEAM, VALUES } from '@/data/content'

const VALUE_ICONS = [ShieldCheck, Eye, HeartHandshake]

export default function About() {
  useDocumentTitle('About us')
  return (
    <>
      <section className="bg-gradient-to-b from-brand-50/70 to-white">
        <Container className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">About PGNest</p>
            <h1 className="mt-3 text-4xl leading-tight font-bold sm:text-5xl">Making shared living simple, safe and transparent.</h1>
            <p className="mt-5 text-lg text-slate-600">
              Millions of students and young professionals move to new cities every year. Finding a trustworthy PG shouldn’t mean endless site visits, hidden charges or
              WhatsApp chains. We built PGNest to fix that, for residents and owners alike.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/pgs" size="lg">
                Explore PGs
              </Button>
              <Button to="/contact" variant="outline" size="lg">
                Talk to us
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <PGImage hue={172} variant={0} className="aspect-[3/4] rounded-2xl" />
            <div className="grid gap-4 pt-10">
              <PGImage hue={30} variant={2} className="aspect-square rounded-2xl" />
              <PGImage hue={210} variant={1} className="aspect-[4/3] rounded-2xl" />
            </div>
          </div>
        </Container>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <Container className="grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-bold text-brand-800">{s.value}</p>
              <p className="mt-1 text-sm text-slate-500">{s.label}</p>
            </div>
          ))}
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Our values" title="What we stand for" />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {VALUES.map((v, i) => {
              const Icon = VALUE_ICONS[i]
              return (
                <div key={v.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.text}</p>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeading align="left" eyebrow="Our journey" title="From one neighbourhood to 18 cities" description="A short history of how PGNest grew alongside the people who use it." />
          <ol className="relative space-y-8 border-l-2 border-brand-100 pl-8">
            {MILESTONES.map((m) => (
              <li key={m.year} className="relative">
                <span className="absolute top-1 -left-[41px] grid size-5 place-items-center rounded-full bg-white ring-4 ring-brand-100">
                  <span className="size-2.5 rounded-full bg-brand-600" />
                </span>
                <p className="text-sm font-semibold text-brand-700">{m.year}</p>
                <p className="mt-1 text-slate-700">{m.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Leadership" title="The team behind PGNest" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM.map((member) => (
              <div key={member.name} className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
                <Avatar name={member.name} size="xl" className="mx-auto" />
                <h3 className="mt-4 font-semibold">{member.name}</h3>
                <p className="text-sm text-brand-700">{member.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{member.bio}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">Team members shown are fictional for this demo.</p>
        </Container>
      </section>

      <section className="pb-20">
        <Container>
          <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-brand-900 px-8 py-12 text-center md:flex-row md:text-left">
            <div>
              <h2 className="text-2xl font-semibold text-white">Own a PG? Let’s grow together.</h2>
              <p className="mt-2 text-brand-100">List your property for free and manage it from a modern dashboard.</p>
            </div>
            <Button to="/register?role=owner" variant="accent" size="lg">
              List your PG
            </Button>
          </div>
        </Container>
      </section>
    </>
  )
}
