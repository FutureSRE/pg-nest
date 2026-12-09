import { useState } from 'react'
import { useNavigate } from 'react-router'
import { MapPin, Search, Users } from 'lucide-react'
import Button from '@/components/ui/Button'
import { CITY_NAMES } from '@/data/cities'
import { GENDER_OPTIONS } from '@/data/amenities'

/** Hero search that hands its values to the Browse page through the URL. */
export default function SearchBar() {
  const navigate = useNavigate()
  const [city, setCity] = useState('')
  const [q, setQ] = useState('')
  const [gender, setGender] = useState('')

  const onSubmit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (city) params.set('city', city)
    if (q.trim()) params.set('q', q.trim())
    if (gender) params.set('gender', gender)
    navigate(`/pgs${params.size ? `?${params}` : ''}`)
  }

  const fieldClass = 'h-12 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none'

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-2 rounded-2xl bg-white p-2 shadow-xl shadow-brand-950/15 ring-1 ring-slate-200 md:grid-cols-[0.9fr_1.2fr_1.1fr_auto] md:gap-0"
      role="search"
    >
      <label className="flex items-center gap-2 rounded-xl px-3 md:border-r md:border-slate-200">
        <MapPin className="size-4 shrink-0 text-brand-600" />
        <span className="sr-only">City</span>
        <select value={city} onChange={(e) => setCity(e.target.value)} className={`${fieldClass} cursor-pointer`}>
          <option value="">All cities</option>
          {CITY_NAMES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 rounded-xl px-3 md:border-r md:border-slate-200">
        <Search className="size-4 shrink-0 text-brand-600" />
        <span className="sr-only">Locality or PG name</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Locality or PG name" className={fieldClass} />
      </label>
      <label className="flex items-center gap-2 rounded-xl px-3">
        <Users className="size-4 shrink-0 text-brand-600" />
        <span className="sr-only">PG type</span>
        <select value={gender} onChange={(e) => setGender(e.target.value)} className={`${fieldClass} cursor-pointer`}>
          <option value="">Any PG type</option>
          {GENDER_OPTIONS.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      <Button type="submit" size="lg" icon={Search} className="w-full md:w-auto">
        Search
      </Button>
    </form>
  )
}
