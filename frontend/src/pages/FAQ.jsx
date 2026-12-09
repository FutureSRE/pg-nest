import { useState } from 'react'
import { MessageCircleQuestion, Search, SearchX } from 'lucide-react'
import Container from '@/components/common/Container'
import Accordion from '@/components/ui/Accordion'
import Tabs from '@/components/ui/Tabs'
import Button from '@/components/ui/Button'
import EmptyState from '@/components/ui/EmptyState'
import useDocumentTitle from '@/hooks/useDocumentTitle'
import { FAQS } from '@/data/content'

const CATEGORIES = ['All', ...new Set(FAQS.map((f) => f.category))]

export default function FAQ() {
  useDocumentTitle('FAQ')
  const [category, setCategory] = useState('All')
  const [query, setQuery] = useState('')

  const q = query.trim().toLowerCase()
  const visible = FAQS.filter(
    (f) => (category === 'All' || f.category === category) && (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)),
  )

  return (
    <>
      <section className="bg-gradient-to-b from-brand-50/70 to-white">
        <Container className="max-w-3xl py-14 text-center sm:py-20">
          <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Help centre</p>
          <h1 className="mt-3 text-4xl font-bold sm:text-5xl">Frequently asked questions</h1>
          <p className="mt-4 text-lg text-slate-600">Answers about booking, payments, living in a PG and listing your property.</p>
          <label className="relative mx-auto mt-8 block max-w-xl">
            <span className="sr-only">Search questions</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for a question…"
              className="h-13 w-full rounded-2xl border border-slate-200 bg-white pr-4 pl-12 text-base shadow-lg shadow-brand-950/5 focus:border-brand-400 focus:ring-3 focus:ring-brand-100 focus:outline-none"
            />
          </label>
        </Container>
      </section>

      <Container className="max-w-3xl pb-20">
        <Tabs
          tabs={CATEGORIES.map((c) => ({ value: c, label: c, count: c === 'All' ? FAQS.length : FAQS.filter((f) => f.category === c).length }))}
          value={category}
          onChange={setCategory}
          className="mb-6 flex justify-center"
        />
        {visible.length ? (
          <Accordion key={`${category}-${q}`} items={visible.map((f) => ({ id: f.q, title: f.q, content: f.a }))} defaultOpen={visible[0].q} />
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white">
            <EmptyState icon={SearchX} title="No matching questions" description="Try different keywords or browse another category." />
          </div>
        )}

        <div className="mt-12 flex flex-col items-center gap-4 rounded-2xl border border-slate-200 bg-white p-8 text-center sm:flex-row sm:text-left">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">
            <MessageCircleQuestion className="size-6" />
          </span>
          <div className="flex-1">
            <h2 className="text-lg font-semibold">Still have questions?</h2>
            <p className="text-sm text-slate-600">Our support team is happy to help with anything not covered here.</p>
          </div>
          <Button to="/contact">Contact support</Button>
        </div>
      </Container>
    </>
  )
}
