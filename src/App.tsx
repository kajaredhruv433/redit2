import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clock3, Coffee, Compass, Copy, Eye, EyeOff, Heart, Hotel, Landmark, LockKeyhole, LogOut, Luggage, MapPin, Menu, Pencil, Plus, Search, Sparkles, Trash2, Trees, TriangleAlert, Utensils, X } from 'lucide-react'
import { destinationById, destinations, type Category, type Destination, type Place } from './destinations'
import { MAX_TRIP_DAYS, categoryColors, categoryLabels, createTrip, currencySymbol, dateRange, defaultTripName, formatTime, lengthLabel, longDay, money, newId, samplePlanner, shareText, shortDate, sortStops, spent, stopFromPlace, tripDate, tripStatus, upcomingFriday, weekday, type Planner, type Stop, type Trip } from './planner'
import './App.css'

type User = { id: string; email: string; name: string }

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response
  try { response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } }) }
  catch { throw new Error('Could not reach the Roamly server. Check your connection and try again.') }
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || `The server could not finish your request (error ${response.status}). Please try again.`)
  return body as T
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: (user: User, isNew: boolean) => void }) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const submit = async (event: FormEvent) => {
    event.preventDefault(); setError(''); setBusy(true)
    const endpoint = mode === 'login' ? 'signin' : 'signup'
    try { const result = await api<{ user: User }>(`/api/auth/${endpoint}`, { method: 'POST', body: JSON.stringify({ name, email, password }) }); onAuthenticated(result.user, mode === 'signup') }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not sign in.') } finally { setBusy(false) }
  }
  return <main className="auth-screen"><section className="auth-card"><a className="brand auth-brand" href="#top"><span className="brand-mark"><Compass size={22}/></span><span>roamly<span className="brand-dot">.</span></span></a><div className="eyebrow"><span className="eyebrow-line"/> YOUR LITTLE ESCAPE</div><h1>{mode === 'signup' ? 'Make room for a getaway.' : 'Welcome back.'}</h1><p className="auth-intro">Sign in to keep your plans and favorite places together.</p><form onSubmit={submit} className="auth-form">{mode === 'signup' && <label>Your name<input autoComplete="name" required minLength={2} maxLength={60} value={name} onChange={event => setName(event.target.value)} placeholder="Alex Morgan"/></label>}<label>Email address<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com"/></label><label>Password<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={mode === 'signup' ? 10 : undefined} value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === 'signup' ? 'At least 10 characters' : 'Your password'}/><button type="button" className="password-toggle" onClick={() => setShowPassword(shown => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} title={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>{error && <div className="auth-error" role="alert">{error}</div>}<button className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create your account' : 'Sign in'} <ArrowRight size={16}/></button></form><p className="auth-switch">{mode === 'signup' ? 'Already planned with us?' : 'New to Roamly?'} <button onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setError('') }}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></p><div className="auth-note"><LockKeyhole size={14}/> Your trip is saved to your private account.</div></section></main>
}

function CategoryIcon({ category, size = 17 }: { category: Category; size?: number }) {
  if (category === 'food') return <Utensils size={size} />
  if (category === 'coffee') return <Coffee size={size} />
  if (category === 'stay') return <Hotel size={size} />
  if (category === 'culture') return <Landmark size={size} />
  return <Trees size={size} />
}

const artStyle = (destination: Destination) => ({ background: `linear-gradient(145deg, ${destination.art[0]}, ${destination.art[1]} 58%, ${destination.art[2]})` })
const clampPercent = (value: number) => Math.min(92, Math.max(8, value))

function TripMap({ stops, destination }: { stops: Stop[]; destination: Destination }) {
  const pins = stops.flatMap((stop) => {
    const place = stop.placeId ? destination.places.find((item) => item.id === stop.placeId) : undefined
    return place ? [{ stop, x: clampPercent(place.x), y: clampPercent(place.y) }] : []
  })
  return <div className="map-art" role="img" aria-label={`Illustrated map of ${destination.city} with ${pins.length} stops for this day`}>
    <svg viewBox="0 0 520 310" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="520" height="310" fill="#e7efe9" /><path d="M-20 240C70 200 112 260 190 233S315 212 365 247s90 33 185-17v100H-20Z" fill="#b7d9d4" /><path d="M-20 254C70 214 112 274 190 247S315 226 365 261s90 33 185-17" fill="none" stroke="#f7fbf5" strokeWidth="3" />
      <path d="m32 30 71 63 51-17 53 46 63-36 63 27 53-46 95 27M-5 140l86-20 58 31 62-15 55 30 63-17 63 27 139-29M68 0l23 54-13 50 34 55-12 54m100-223 18 62-20 52 24 53-16 50m156-202-18 60 19 53-25 51 19 54" fill="none" stroke="#fffdf8" strokeWidth="12" strokeLinecap="round" />
      <g fill="#c4d5c9"><circle cx="146" cy="110" r="18"/><circle cx="294" cy="70" r="13"/><circle cx="406" cy="206" r="19"/><circle cx="252" cy="50" r="8"/><circle cx="452" cy="48" r="12"/><circle cx="45" cy="165" r="10"/></g>
    </svg>
    {pins.length > 1 && <svg className="map-route" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points={pins.map((pin) => `${pin.x},${pin.y}`).join(' ')} vectorEffect="non-scaling-stroke"/></svg>}
    {pins.map((pin, index) => <span className="map-pin" key={pin.stop.id} style={{ left: `${pin.x}%`, top: `${pin.y}%` }} title={`${index + 1}. ${pin.stop.title}`}><span>{index + 1}</span></span>)}
    <div className="map-label"><MapPin size={13} /> {destination.city}, {destination.country}</div>
    {pins.length === 0 && <div className="map-empty">No mapped stops on this day</div>}
  </div>
}

function Modal({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header className="modal-header"><div><h2 id="modal-title">{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="modal-close" aria-label="Close" onClick={onClose}><X size={18}/></button></header>
      {children}
    </section>
  </div>
}

type TripFormValues = { destinationId: string; name: string; startDate: string; days: number; budget: number; withStarterPlan: boolean }

function TripDialog({ trip, initialDestinationId, onSave, onDelete, onClose }: { trip?: Trip; initialDestinationId?: string; onSave: (values: TripFormValues) => void; onDelete?: () => void; onClose: () => void }) {
  const editing = Boolean(trip)
  const [destinationId, setDestinationId] = useState(trip?.destinationId ?? initialDestinationId ?? destinations[0].id)
  const destination = destinationById(destinationId) ?? destinations[0]
  const [days, setDays] = useState(trip?.days ?? destination.defaultDays)
  const [name, setName] = useState(trip?.name ?? defaultTripName(destination, destination.defaultDays))
  const [nameEdited, setNameEdited] = useState(editing)
  const [startDate, setStartDate] = useState(trip?.startDate ?? upcomingFriday())
  const [budget, setBudget] = useState(String(trip?.budget ?? destination.suggestedBudget))
  const [budgetEdited, setBudgetEdited] = useState(editing)
  const [withStarterPlan, setWithStarterPlan] = useState(true)
  const [error, setError] = useState('')
  const droppedStops = trip ? trip.stops.filter((stop) => stop.day >= days).length : 0
  const starterCount = destination.starterPlan.filter(([, day]) => day < days).length

  const chooseDestination = (id: string) => {
    const next = destinationById(id)
    if (!next) return
    setDestinationId(id); setDays(next.defaultDays)
    if (!nameEdited) setName(defaultTripName(next, next.defaultDays))
    if (!budgetEdited) setBudget(String(next.suggestedBudget))
  }
  const chooseDays = (value: number) => { setDays(value); if (!nameEdited) setName(defaultTripName(destination, value)) }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const budgetValue = Number(budget)
    if (!name.trim()) return setError('Give your trip a name.')
    if (!startDate) return setError('Pick a start date.')
    if (!Number.isFinite(budgetValue) || budgetValue < 0) return setError('Enter a budget of 0 or more.')
    onSave({ destinationId, name: name.trim(), startDate, days, budget: Math.round(budgetValue), withStarterPlan })
  }

  return <Modal title={editing ? 'Edit trip' : 'Plan a new trip'} subtitle={editing ? `${destination.city}, ${destination.country}` : 'Pick a place and dates. You can change everything later.'} onClose={onClose}>
    <form className="modal-form" onSubmit={submit}>
      {!editing && <label>Destination<select value={destinationId} onChange={(event) => chooseDestination(event.target.value)}>{destinations.map((item) => <option key={item.id} value={item.id}>{item.city}, {item.country}</option>)}</select></label>}
      <label>Trip name<input value={name} maxLength={60} onChange={(event) => { setName(event.target.value); setNameEdited(true) }} autoFocus={editing}/></label>
      <div className="form-row">
        <label>Start date<input type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} required/></label>
        <label>Length<select value={days} onChange={(event) => chooseDays(Number(event.target.value))}>{Array.from({ length: MAX_TRIP_DAYS }, (_, index) => index + 1).map((value) => <option key={value} value={value}>{value} {value === 1 ? 'day' : 'days'}</option>)}</select></label>
      </div>
      <label>Budget<span className="money-field"><span>{currencySymbol(destination.currency)}</span><input type="number" min={0} step={1} inputMode="numeric" value={budget} onChange={(event) => { setBudget(event.target.value); setBudgetEdited(true) }}/></span><small className="field-hint">Suggested for {destination.city}: {money(destination.suggestedBudget, destination.currency)} per person</small></label>
      {!editing && <label className="check-field"><input type="checkbox" checked={withStarterPlan} onChange={(event) => setWithStarterPlan(event.target.checked)}/><span><strong>Start with a suggested plan</strong><small>{starterCount} stops you can rearrange or remove</small></span></label>}
      {droppedStops > 0 && <div className="form-warning"><TriangleAlert size={15}/> {droppedStops} {droppedStops === 1 ? 'stop is' : 'stops are'} planned on days you're removing and will be deleted.</div>}
      {error && <div className="auth-error" role="alert">{error}</div>}
      <footer className="modal-footer">{onDelete && <button type="button" className="danger-button" onClick={onDelete}><Trash2 size={15}/> Delete trip</button>}<span className="footer-spacer"/><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">{editing ? 'Save changes' : 'Create trip'}</button></footer>
    </form>
  </Modal>
}

function StopDialog({ trip, destination, stop, place, day, onSave, onDelete, onClose }: { trip: Trip; destination: Destination; stop?: Stop; place?: Place; day: number; onSave: (stop: Stop) => void; onDelete?: () => void; onClose: () => void }) {
  const initial = stop ?? (place ? stopFromPlace(place, trip, day) : undefined)
  const [placeId, setPlaceId] = useState(initial?.placeId ?? '')
  const [title, setTitle] = useState(initial?.title ?? '')
  const [area, setArea] = useState(initial?.area ?? '')
  const [category, setCategory] = useState<Category>(initial?.category ?? 'outdoors')
  const [stopDay, setStopDay] = useState(stop?.day ?? day)
  const [time, setTime] = useState(initial?.time ?? '10:00')
  const [duration, setDuration] = useState(initial?.duration ?? '1 hour')
  const [price, setPrice] = useState(String(initial?.price ?? 0))
  const [error, setError] = useState('')

  const applyPlace = (id: string) => {
    setPlaceId(id)
    const picked = destination.places.find((item) => item.id === id)
    if (!picked) return
    const next = stopFromPlace(picked, trip, stopDay)
    setTitle(next.title); setArea(next.area); setCategory(next.category); setTime(next.time); setDuration(next.duration); setPrice(String(next.price))
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const priceValue = Number(price)
    if (!title.trim()) return setError('Give this stop a name.')
    if (!time) return setError('Pick a time.')
    if (!Number.isFinite(priceValue) || priceValue < 0) return setError('Enter a cost of 0 or more.')
    onSave({ id: stop?.id ?? newId(), placeId: placeId || undefined, day: stopDay, time, title: title.trim(), area: area.trim(), category, price: Math.round(priceValue), duration: duration.trim() })
  }

  return <Modal title={stop ? 'Edit stop' : 'Add a stop'} subtitle={`${trip.name} · ${destination.city}`} onClose={onClose}>
    <form className="modal-form" onSubmit={submit}>
      {!stop && <label>Start from an idea<select value={placeId} onChange={(event) => { if (event.target.value) applyPlace(event.target.value); else setPlaceId('') }}><option value="">My own stop</option>{destination.places.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>}
      <label>What<input value={title} maxLength={80} onChange={(event) => setTitle(event.target.value)} placeholder="Dinner with friends" autoFocus/></label>
      <label>Where<input value={area} maxLength={80} onChange={(event) => setArea(event.target.value)} placeholder="Neighbourhood or address"/></label>
      <div className="form-row">
        <label>Day<select value={stopDay} onChange={(event) => setStopDay(Number(event.target.value))}>{Array.from({ length: trip.days }, (_, index) => <option key={index} value={index}>{weekday(tripDate(trip, index))}, {shortDate(tripDate(trip, index))}</option>)}</select></label>
        <label>Time<input type="time" value={time} onChange={(event) => setTime(event.target.value)} required/></label>
      </div>
      <div className="form-row">
        <label>Type<select value={category} onChange={(event) => setCategory(event.target.value as Category)}>{(Object.keys(categoryLabels) as Category[]).map((value) => <option key={value} value={value}>{categoryLabels[value]}</option>)}</select></label>
        <label>How long<input value={duration} maxLength={30} onChange={(event) => setDuration(event.target.value)} placeholder="1 hour"/></label>
      </div>
      <label>Estimated cost<span className="money-field"><span>{currencySymbol(destination.currency)}</span><input type="number" min={0} step={1} inputMode="numeric" value={price} onChange={(event) => setPrice(event.target.value)}/></span></label>
      {error && <div className="auth-error" role="alert">{error}</div>}
      <footer className="modal-footer">{onDelete && <button type="button" className="danger-button" onClick={onDelete}><Trash2 size={15}/> Remove</button>}<span className="footer-spacer"/><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">{stop ? 'Save stop' : `Add to ${weekday(tripDate(trip, stopDay))}`}</button></footer>
    </form>
  </Modal>
}

function ExploreView({ trips, onPlan, onOpenTrip }: { trips: Trip[]; onPlan: (destinationId: string) => void; onOpenTrip: (tripId: string) => void }) {
  return <>
    <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> EXPLORE</div><h1>Where to <em>next?</em></h1><p className="welcome-copy">{destinations.length} destinations with handpicked places, local prices and a ready-made plan to start from.</p></div></section>
    <section className="destination-grid">{destinations.map((destination) => {
      const existing = trips.find((trip) => trip.destinationId === destination.id)
      return <article className="destination-card" key={destination.id}>
        <div className="destination-art" style={artStyle(destination)}><span className="destination-code">{destination.code}</span><span className="destination-best">{destination.bestFor}</span></div>
        <div className="destination-copy">
          <h2>{destination.city}<small>{destination.country}</small></h2>
          <p>{destination.description}</p>
          <dl className="destination-facts"><div><dt>Ideal length</dt><dd>{destination.defaultDays} days</dd></div><div><dt>Budget</dt><dd>~{money(destination.suggestedBudget, destination.currency)}</dd></div><div><dt>Ideas</dt><dd>{destination.places.length} places</dd></div></dl>
          <div className="destination-actions">{existing && <button className="secondary-button" onClick={() => onOpenTrip(existing.id)}>Open my trip</button>}<button className="primary-button" onClick={() => onPlan(destination.id)}><Plus size={15}/> Plan a trip</button></div>
        </div>
      </article>
    })}</section>
  </>
}

type View = 'trip' | 'explore'
type DialogState = { kind: 'new-trip'; destinationId?: string } | { kind: 'edit-trip' } | { kind: 'stop'; stop?: Stop; place?: Place; day: number } | null
type IdeaFilter = 'all' | 'saved' | Category

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [planner, setPlanner] = useState<Planner | null>(null)
  const [loadError, setLoadError] = useState('')
  const [view, setView] = useState<View>('trip')
  const [activeDay, setActiveDay] = useState(0)
  const [dialog, setDialog] = useState<DialogState>(null)
  const [search, setSearch] = useState('')
  const [ideaFilter, setIdeaFilter] = useState<IdeaFilter>('all')
  const [toast, setToast] = useState('')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const toastTimer = useRef<number | undefined>(undefined)
  const itineraryRef = useRef<HTMLElement>(null)
  const showToast = (message: string) => { setToast(message); window.clearTimeout(toastTimer.current); toastTimer.current = window.setTimeout(() => setToast(''), 2800) }

  useEffect(() => { api<{ user: User | null }>('/api/auth/me').then(({ user: current }) => setUser(current)).catch(() => {}).finally(() => setAuthLoading(false)) }, [])
  useEffect(() => {
    if (!user) return
    let cancelled = false
    api<{ planner: Planner | null }>('/api/planner')
      .then(({ planner: stored }) => { if (!cancelled) setPlanner(stored ?? samplePlanner()) })
      .catch((issue: Error) => { if (!cancelled) setLoadError(issue.message) })
    return () => { cancelled = true }
  }, [user])
  useEffect(() => {
    if (!user || !planner) return
    const timer = window.setTimeout(() => { api('/api/planner', { method: 'PUT', body: JSON.stringify(planner) }).catch(() => showToast('Could not save changes. Check your connection.')) }, 400)
    return () => window.clearTimeout(timer)
  }, [user, planner])


  const trips = planner?.trips ?? []
  const trip = trips.find((item) => item.id === planner?.activeTripId) ?? trips[0]
  const destination = trip ? destinationById(trip.destinationId) : undefined
  const day = trip ? Math.min(activeDay, trip.days - 1) : 0
  const dayStops = useMemo(() => trip ? sortStops(trip.stops.filter((stop) => stop.day === day)) : [], [trip, day])

  const updateTrip = (tripId: string, change: (current: Trip) => Trip) => setPlanner((current) => current && { ...current, trips: current.trips.map((item) => item.id === tripId ? change(item) : item) })
  const openTrip = (tripId: string) => { setPlanner((current) => current && { ...current, activeTripId: tripId }); setView('trip'); setActiveDay(0); setSearch(''); setIdeaFilter('all'); setMobileNavOpen(false); window.scrollTo({ top: 0 }) }
  const signOut = async () => { await api('/api/auth/logout', { method: 'POST' }).catch(() => {}); setUser(null); setPlanner(null); setLoadError(''); setView('trip') }

  const saveTrip = (values: TripFormValues) => {
    const target = destinationById(values.destinationId)
    if (!target) return
    if (dialog?.kind === 'edit-trip' && trip) {
      updateTrip(trip.id, (current) => ({ ...current, name: values.name, startDate: values.startDate, days: values.days, budget: values.budget, stops: current.stops.filter((stop) => stop.day < values.days).map((stop) => {
        const place = stop.category === 'stay' && values.days !== current.days ? target.places.find((item) => item.id === stop.placeId) : undefined
        if (!place) return stop
        const { price, duration } = stopFromPlace(place, { days: values.days }, stop.day)
        return { ...stop, price, duration }
      }) }))
      showToast('Trip updated')
    } else {
      const created = createTrip({ destination: target, ...values })
      setPlanner((current) => ({ trips: [...(current?.trips ?? []), created], activeTripId: created.id }))
      setView('trip'); setActiveDay(0); setSearch(''); setIdeaFilter('all')
      showToast(`${created.name} is ready to plan`)
    }
    setDialog(null)
  }
  const deleteTrip = () => {
    if (!trip || !window.confirm(`Delete "${trip.name}"? This removes its whole itinerary.`)) return
    setPlanner((current) => {
      if (!current) return current
      const remaining = current.trips.filter((item) => item.id !== trip.id)
      return { trips: remaining, activeTripId: remaining[0]?.id ?? null }
    })
    setActiveDay(0); setDialog(null); showToast(`${trip.name} deleted`)
  }
  const saveStop = (stop: Stop) => {
    if (!trip) return
    const isNew = !trip.stops.some((item) => item.id === stop.id)
    updateTrip(trip.id, (current) => ({ ...current, stops: isNew ? [...current.stops, stop] : current.stops.map((item) => item.id === stop.id ? stop : item) }))
    setActiveDay(stop.day); setDialog(null)
    showToast(isNew ? `Added to ${weekday(tripDate(trip, stop.day))} at ${formatTime(stop.time)}` : 'Stop updated')
    if (isNew) itineraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const removeStop = (stop: Stop) => { if (!trip) return; updateTrip(trip.id, (current) => ({ ...current, stops: current.stops.filter((item) => item.id !== stop.id) })); setDialog(null); showToast(`${stop.title} removed`) }
  const toggleSaved = (placeId: string) => { if (!trip) return; updateTrip(trip.id, (current) => ({ ...current, savedPlaceIds: current.savedPlaceIds.includes(placeId) ? current.savedPlaceIds.filter((id) => id !== placeId) : [...current.savedPlaceIds, placeId] })) }
  const share = async () => {
    if (!trip || !destination) return
    const text = shareText(trip, destination)
    try { await navigator.clipboard.writeText(text) }
    catch {
      const field = document.createElement('textarea')
      field.value = text; field.setAttribute('readonly', ''); field.style.position = 'fixed'; field.style.opacity = '0'
      document.body.appendChild(field); field.select()
      const copied = document.execCommand('copy')
      field.remove()
      if (!copied) { showToast('Copying is blocked in this browser.'); return }
    }
    showToast('Itinerary copied. Paste it into a message to share.')
  }

  if (authLoading) return <main className="auth-screen"><div className="auth-loading">Opening your travel journal…</div></main>
  if (!user) return <AuthScreen onAuthenticated={(nextUser) => { setLoadError(''); setUser(nextUser) }}/>
  if (loadError) return <main className="auth-screen"><div className="auth-card load-error"><h1>We couldn't open your trips.</h1><p className="auth-intro">{loadError}</p><button className="auth-submit" onClick={() => window.location.reload()}>Try again</button></div></main>
  if (!planner) return <main className="auth-screen"><div className="auth-loading">Unpacking your trips…</div></main>

  const status = trip ? tripStatus(trip) : undefined
  const totalSpent = trip ? spent(trip) : 0
  const overBudget = trip ? totalSpent > trip.budget : false
  const byCategory = trip ? (Object.keys(categoryLabels) as Category[]).map((category) => ({ category, amount: trip.stops.filter((stop) => stop.category === category).reduce((sum, stop) => sum + stop.price, 0) })).filter((item) => item.amount > 0).sort((a, b) => b.amount - a.amount) : []
  const plannedDay = (placeId: string) => trip?.stops.find((stop) => stop.placeId === placeId)?.day
  const ideas = destination && trip ? destination.places.filter((place) => {
    if (ideaFilter === 'saved' && !trip.savedPlaceIds.includes(place.id)) return false
    if (ideaFilter !== 'all' && ideaFilter !== 'saved' && place.category !== ideaFilter) return false
    return `${place.title} ${place.area} ${place.blurb} ${categoryLabels[place.category]}`.toLowerCase().includes(search.trim().toLowerCase())
  }) : []
  const mappedCount = destination ? dayStops.filter((stop) => stop.placeId && destination.places.some((place) => place.id === stop.placeId)).length : 0

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#top" aria-label="Roamly home"><span className="brand-mark"><Compass size={22} strokeWidth={2.5}/></span><span>roamly<span className="brand-dot">.</span></span></a>
      <nav className="side-nav" aria-label="Main navigation">
        <button className={`nav-button ${view === 'trip' ? 'active' : ''}`} onClick={() => { setView('trip'); setMobileNavOpen(false) }}><CalendarDays size={18} strokeWidth={1.9}/><span>Trip plan</span></button>
        <button className={`nav-button ${view === 'explore' ? 'active' : ''}`} onClick={() => { setView('explore'); setMobileNavOpen(false); window.scrollTo({ top: 0 }) }}><Compass size={18} strokeWidth={1.9}/><span>Explore destinations</span></button>
      </nav>
      <div className="sidebar-label sidebar-label-trips">YOUR TRIPS{trips.length > 0 && <span className="sidebar-count">{trips.length}</span>}</div>
      <div className="trip-list">{trips.length === 0 ? <p className="trip-list-empty">No trips yet.</p> : trips.map((item) => {
        const itemDestination = destinationById(item.destinationId)
        const itemStatus = tripStatus(item)
        return <button key={item.id} className={`trip-mini ${view === 'trip' && item.id === trip?.id ? 'current' : ''}`} onClick={() => openTrip(item.id)}>
          <span className="trip-mini-art" style={itemDestination ? artStyle(itemDestination) : undefined}><span>{itemDestination?.code ?? '··'}</span></span>
          <span className="trip-mini-text"><strong>{item.name}</strong><small>{dateRange(item)}</small></span>
          <span className={`trip-mini-dot ${itemStatus.tone}`} title={itemStatus.label}/>
        </button>
      })}</div>
      <button className="new-trip-button" onClick={() => { setDialog({ kind: 'new-trip' }); setMobileNavOpen(false) }}><Plus size={16}/> Plan a new trip</button>
      <div className="sidebar-bottom"><div className="profile-row"><span className="avatar avatar-small">{user.name[0]?.toUpperCase()}</span><span className="profile-text"><strong>{user.name}</strong><small>{user.email}</small></span><button className="icon-button" onClick={signOut} aria-label="Sign out" title="Sign out"><LogOut size={16}/></button></div></div>
    </aside>

    <main className="main-content" id="top">
      <header className="topbar"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen((open) => !open)}><Menu size={21}/></button><div className="breadcrumb">{view === 'explore' ? <strong>Explore destinations</strong> : trip ? <>My trips <span>/</span> <strong>{trip.name}</strong></> : <strong>My trips</strong>}</div><div className="topbar-actions"><button className="topbar-plan" onClick={() => setDialog({ kind: 'new-trip' })}><Plus size={15}/> New trip</button><span className="avatar" title={user.name}>{user.name[0]?.toUpperCase()}</span></div></header>
      <div className="page-content">
        {view === 'explore' ? <ExploreView trips={trips} onPlan={(destinationId) => setDialog({ kind: 'new-trip', destinationId })} onOpenTrip={openTrip}/> : !trip || !destination ? <section className="no-trips panel">
          <span className="empty-day-icon"><Luggage size={20}/></span><h1>No trips planned yet</h1><p>Pick a destination to get a ready-made plan, or start from scratch.</p>
          <div className="destination-actions"><button className="secondary-button" onClick={() => setView('explore')}>Explore destinations</button><button className="primary-button" onClick={() => setDialog({ kind: 'new-trip' })}><Plus size={15}/> Plan a trip</button></div>
        </section> : <>
          <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> {trip.name.toUpperCase()} <span className={`status-pill ${status?.tone}`}>{status?.label}</span></div><h1>{destination.city}, <em>{destination.tagline}</em></h1><p className="welcome-copy">{destination.description}</p></div><button className="share-button" onClick={share}><Copy size={16}/> Copy itinerary</button></section>
          <section className="trip-meta-row" aria-label="Trip details">
            <div className="trip-meta-item"><span className="meta-icon"><CalendarDays size={16}/></span><span><strong>{dateRange(trip)}</strong><small>{weekday(tripDate(trip, 0))} to {weekday(tripDate(trip, trip.days - 1))}</small></span></div><span className="meta-divider"/>
            <div className="trip-meta-item"><span className="meta-icon"><MapPin size={16}/></span><span><strong>{destination.city}, {destination.country}</strong><small>{destination.timezone}</small></span></div><span className="meta-divider"/>
            <div className="trip-meta-item"><span className="meta-icon"><Compass size={16}/></span><span><strong>{lengthLabel(trip.days)}</strong><small>{trip.stops.length} {trip.stops.length === 1 ? 'stop' : 'stops'} planned</small></span></div>
            <button className="edit-trip-button" onClick={() => setDialog({ kind: 'edit-trip' })}><Pencil size={14}/> Edit trip</button>
          </section>

          <section className="overview-grid">
            <article className="itinerary-card panel" ref={itineraryRef}>
              <div className="panel-heading"><div><div className="section-kicker">THE PLAN</div><h2>Your itinerary</h2></div><span className="panel-note">{dayStops.length} {dayStops.length === 1 ? 'stop' : 'stops'} · {money(dayStops.reduce((sum, stop) => sum + stop.price, 0), destination.currency)}</span></div>
              <div className="day-tabs" role="tablist" aria-label="Choose itinerary day">{Array.from({ length: trip.days }, (_, index) => {
                const date = tripDate(trip, index)
                const count = trip.stops.filter((stop) => stop.day === index).length
                return <button role="tab" aria-selected={day === index} className={`day-tab ${day === index ? 'selected' : ''}`} key={index} onClick={() => setActiveDay(index)}><span>{weekday(date)} <b className="day-count">{count}</b></span><small>{shortDate(date)}</small></button>
              })}</div>
              <div className="timeline">{dayStops.length > 0 ? dayStops.map((stop, index) => <div className="timeline-item" key={stop.id}>
                <div className="timeline-time">{formatTime(stop.time)}</div>
                <div className="timeline-track"><span className={`activity-icon ${categoryColors[stop.category]}`}><CategoryIcon category={stop.category}/></span>{index < dayStops.length - 1 && <span className="timeline-line"/>}</div>
                <div className="activity-copy"><div className="activity-title-row"><button className="activity-open" onClick={() => setDialog({ kind: 'stop', stop, day: stop.day })} title="Edit this stop"><strong>{stop.title}</strong></button><button className="remove-button" aria-label={`Remove ${stop.title}`} onClick={() => removeStop(stop)}><X size={15}/></button></div>{stop.area && <span className="activity-place"><MapPin size={12}/> {stop.area}</span>}<div className="activity-details">{stop.duration && <span><Clock3 size={12}/> {stop.duration}</span>}<span className="activity-price">{stop.price ? money(stop.price, destination.currency) : 'Free'}</span></div></div>
              </div>) : <div className="empty-day"><span className="empty-day-icon"><Sparkles size={19}/></span><strong>Nothing planned for {longDay(tripDate(trip, day))}</strong><p>Add one of the ideas below, or your own stop.</p></div>}</div>
              <button className="add-stop-button" onClick={() => setDialog({ kind: 'stop', day })}><Plus size={16}/> Add a stop to {weekday(tripDate(trip, day))}</button>
            </article>
            <div className="right-column">
              <article className="map-card panel"><div className="map-card-heading"><div><div className="section-kicker">GET YOUR BEARINGS</div><h2>{weekday(tripDate(trip, day))} on the map</h2></div><a className="round-action" aria-label={`Open ${destination.city} in Google Maps`} title="Open in Google Maps" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${destination.city}, ${destination.country}`)}`} target="_blank" rel="noreferrer"><ArrowUpRight size={16}/></a></div><TripMap stops={dayStops} destination={destination}/><div className="map-footer"><span><span className="map-legend-dot"/> {mappedCount} {mappedCount === 1 ? 'stop' : 'stops'} pinned in visiting order</span>{dayStops.length > mappedCount && <span>{dayStops.length - mappedCount} custom not shown</span>}</div></article>
              <article className={`budget-card panel ${overBudget ? 'over' : ''}`}><div className="budget-top"><div><div className="section-kicker">BUDGET CHECK</div><h2>Trip budget</h2></div><button className="round-action pale" aria-label="Edit budget" title="Edit budget" onClick={() => setDialog({ kind: 'edit-trip' })}><Pencil size={14}/></button></div>
                <div className="budget-numbers"><strong>{money(totalSpent, destination.currency)}<small> planned</small></strong><span>of {money(trip.budget, destination.currency)}</span></div>
                <div className="budget-track"><span style={{ width: `${trip.budget > 0 ? Math.min(100, totalSpent / trip.budget * 100) : totalSpent > 0 ? 100 : 0}%` }}/></div>
                <div className="budget-foot"><span><span className="budget-status-dot"/> {overBudget ? `${money(totalSpent - trip.budget, destination.currency)} over budget` : `${money(trip.budget - totalSpent, destination.currency)} left to spend`}</span><span className="budget-trend">{overBudget ? <><TriangleAlert size={13}/> Over</> : 'On track'}</span></div>
                {byCategory.length > 0 && <ul className="budget-breakdown">{byCategory.map(({ category, amount }) => <li key={category}><span className={`breakdown-dot ${categoryColors[category]}`}/>{categoryLabels[category]}<b>{money(amount, destination.currency)}</b></li>)}</ul>}
              </article>
            </div>
          </section>

          <section className="discover-section"><div className="discover-heading"><div><div className="section-kicker">IDEAS FOR {destination.city.toUpperCase()}</div><h2>{ideaFilter === 'saved' ? 'Your saved places' : 'Find your next stop'}</h2><p>Save the places you like with the heart, then add them to a day.</p></div><div className="discover-tools"><label className="search-field"><Search size={16}/><input aria-label="Search places" placeholder={`Search ${destination.city}`} value={search} onChange={(event) => setSearch(event.target.value)}/>{search && <button className="clear-search" aria-label="Clear search" onClick={() => setSearch('')}><X size={13}/></button>}</label></div></div>
            <div className="filter-chips" role="group" aria-label="Filter ideas">{(['all', 'saved', ...Object.keys(categoryLabels)] as IdeaFilter[]).map((filter) => <button key={filter} className={`chip ${ideaFilter === filter ? 'active' : ''}`} aria-pressed={ideaFilter === filter} onClick={() => setIdeaFilter(filter)}>{filter === 'all' ? 'All' : filter === 'saved' ? <><Heart size={12}/> Saved {trip.savedPlaceIds.length}</> : categoryLabels[filter]}</button>)}</div>
            <div className="suggestion-grid">{ideas.length > 0 ? ideas.map((place) => {
              const saved = trip.savedPlaceIds.includes(place.id)
              const onDay = plannedDay(place.id)
              return <article className="suggestion-card" key={place.id}>
                <div className={`suggestion-visual ${categoryColors[place.category]}`}><span className="suggestion-category"><CategoryIcon category={place.category} size={13}/> {categoryLabels[place.category]}</span><button className={`save-button ${saved ? 'is-saved' : ''}`} aria-pressed={saved} aria-label={saved ? `Unsave ${place.title}` : `Save ${place.title}`} onClick={() => toggleSaved(place.id)}><Heart size={16} fill={saved ? 'currentColor' : 'none'}/></button><span className="visual-shape"/></div>
                <div className="suggestion-copy"><div className="suggestion-title-line"><h3>{place.title}</h3><span>{place.price ? `${money(place.price, destination.currency)}${place.category === 'stay' ? '/night' : ''}` : 'Free'}</span></div><p><MapPin size={12}/> {place.area}</p><p className="suggestion-blurb">{place.blurb}</p>
                  <div className="suggestion-bottom"><span><Clock3 size={12}/> {place.duration} · best at {formatTime(place.bestTime)}</span>{onDay !== undefined ? <button className="add-suggestion planned" onClick={() => { setActiveDay(onDay); itineraryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}><Check size={13}/> {weekday(tripDate(trip, onDay))}</button> : <button className="add-suggestion" onClick={() => setDialog({ kind: 'stop', place, day })}><Plus size={14}/> Add</button>}</div>
                </div>
              </article>
            }) : <div className="no-results">{ideaFilter === 'saved' && trip.savedPlaceIds.length === 0 ? 'Nothing saved yet. Tap the heart on an idea to keep it here.' : 'No places match. Try another word or filter.'}</div>}</div>
          </section>
        </>}
        <footer className="page-footer"><span>Made for taking the scenic route <span className="footer-spark">✳</span></span><span>ROAMLY · YOUR TRIP, YOUR RHYTHM</span></footer>
      </div>
    </main>
    {mobileNavOpen && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}/>}
    {toast && <div className="toast" role="status"><span><Check size={15}/></span>{toast}</div>}
    {dialog?.kind === 'new-trip' && <TripDialog initialDestinationId={dialog.destinationId} onSave={saveTrip} onClose={() => setDialog(null)}/>}
    {dialog?.kind === 'edit-trip' && trip && <TripDialog trip={trip} onSave={saveTrip} onDelete={deleteTrip} onClose={() => setDialog(null)}/>}
    {dialog?.kind === 'stop' && trip && destination && <StopDialog trip={trip} destination={destination} stop={dialog.stop} place={dialog.place} day={dialog.day} onSave={saveStop} onDelete={dialog.stop ? () => removeStop(dialog.stop!) : undefined} onClose={() => setDialog(null)}/>}
  </div>
}

export default App
