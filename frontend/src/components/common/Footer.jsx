import { Link } from 'react-router'
import { Mail, MapPin, Phone } from 'lucide-react'
import Logo from './Logo'
import Container from './Container'
import { CITY_NAMES } from '@/data/cities'

const COLUMNS = [
  {
    title: 'Explore',
    links: [
      { to: '/pgs', label: 'Browse PGs' },
      { to: '/compare', label: 'Compare PGs' },
      { to: '/pgs/pg-101/availability', label: 'Availability calendar' },
      { to: '/faq', label: 'Help & FAQ' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About us' },
      { to: '/contact', label: 'Contact' },
      { to: '/register?role=owner', label: 'List your PG' },
      { to: '/login', label: 'Log in' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-brand-950 text-slate-300">
      <Container className="grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            PGNest helps students and professionals find safe, verified paying-guest homes, and gives owners the tools to run them well.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <Mail className="size-4" /> hello@pgnest.example
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4" /> +91 80 4000 0000
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4" /> Koramangala, Bengaluru
            </li>
          </ul>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-semibold text-white">{col.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-slate-400 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h3 className="text-sm font-semibold text-white">Popular cities</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CITY_NAMES.map((city) => (
              <li key={city}>
                <Link to={`/pgs?city=${encodeURIComponent(city)}`} className="text-slate-400 transition hover:text-white">
                  PGs in {city}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 PGNest. All rights reserved.</p>
          <p>Phase 1 demo · All listings, people and figures are fictional sample data.</p>
        </Container>
      </div>
    </footer>
  )
}
