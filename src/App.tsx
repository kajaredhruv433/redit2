import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, Bookmark, CalendarDays, Check, ChevronDown, CircleHelp, Clock3, Coffee, Compass, Eye, EyeOff, Heart, Hotel, LockKeyhole, MapPin, Menu, Plus, Search, Settings2, Sparkles, Utensils, X } from 'lucide-react'
import './App.css'

type Day = 'FRI' | 'SAT' | 'SUN'
type View = 'trips' | 'discover' | 'saved'
type Activity = { id: string; day: Day; time: string; title: string; place: string; category: 'food' | 'culture' | 'stay' | 'coffee' | 'walk'; price: number; duration: string; color: string }
type User = { id: string; email: string; name: string }
async function api<T>(path: string, options?: RequestInit): Promise<T> {
  let response: Response
  try { response = await fetch(path, { ...options, headers: { 'Content-Type': 'application/json', ...options?.headers } }) }
  catch { throw new Error('Could not reach the Roamly server. Check your connection and try again.') }
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.error || `The server could not finish your request (error ${response.status}). Please try again.`)
  return body as T
}

const days: { id: Day; label: string; date: string }[] = [
  { id: 'FRI', label: 'Friday', date: '18 Oct' }, { id: 'SAT', label: 'Saturday', date: '19 Oct' }, { id: 'SUN', label: 'Sunday', date: '20 Oct' },
]

const starterActivities: Activity[] = [
  { id: 'hotel', day: 'FRI', time: '3:00 PM', title: 'Check in at Casa do Pátio', place: 'Alfama · Boutique stay', category: 'stay', price: 168, duration: '2 nights', color: 'lavender' },
  { id: 'tram', day: 'FRI', time: '5:30 PM', title: 'Ride the yellow tram 28', place: 'Martim Moniz → Graça', category: 'walk', price: 8, duration: '45 min', color: 'sunshine' },
  { id: 'dinner', day: 'FRI', time: '8:00 PM', title: 'Petiscos at Taberna Sal Grosso', place: 'Santa Apolónia · Portuguese', category: 'food', price: 42, duration: '1.5 hours', color: 'peach' },
  { id: 'viewpoint', day: 'SAT', time: '9:00 AM', title: 'Sunrise at Miradouro da Graça', place: 'Graça · Viewpoint', category: 'walk', price: 0, duration: '1 hour', color: 'mint' },
  { id: 'coffee', day: 'SAT', time: '10:30 AM', title: 'Coffee and pastel de nata', place: 'Manteigaria · Bakery', category: 'coffee', price: 12, duration: '40 min', color: 'peach' },
  { id: 'museum', day: 'SAT', time: '1:00 PM', title: 'MAAT riverside galleries', place: 'Belém · Contemporary art', category: 'culture', price: 18, duration: '2 hours', color: 'blue' },
  { id: 'dinner-sat', day: 'SAT', time: '7:30 PM', title: 'Dinner at Prado', place: 'Sé · Seasonal tasting', category: 'food', price: 76, duration: '2 hours', color: 'lavender' },
  { id: 'market', day: 'SUN', time: '9:30 AM', title: 'Browse the Feira da Ladra', place: 'Campo de Santa Clara · Market', category: 'culture', price: 0, duration: '1.5 hours', color: 'sunshine' },
  { id: 'brunch', day: 'SUN', time: '12:00 PM', title: 'Long brunch at Heim Café', place: 'Santos · Brunch spot', category: 'food', price: 28, duration: '1 hour', color: 'mint' },
]

const suggestions: Activity[] = [
  { id: 'bica', day: 'FRI', time: 'Anytime', title: 'A tiny espresso at A Brasileira', place: 'Chiado · Coffee bar', category: 'coffee', price: 5, duration: '20 min', color: 'peach' },
  { id: 'tile', day: 'FRI', time: 'Anytime', title: 'Azulejo workshop with a local', place: 'Mouraria · Hands-on', category: 'culture', price: 35, duration: '90 min', color: 'blue' },
  { id: 'sunset', day: 'FRI', time: 'Anytime', title: 'Sunset sail on the Tagus', place: 'Cais do Sodré · On the water', category: 'walk', price: 29, duration: '1 hour', color: 'mint' },
]

function ActivityIcon({ category, size = 17 }: { category: Activity['category']; size?: number }) {
  if (category === 'food') return <Utensils size={size} />
  if (category === 'coffee') return <Coffee size={size} />
  if (category === 'stay') return <Hotel size={size} />
  if (category === 'culture') return <Sparkles size={size} />
  return <Compass size={size} />
}

function MapArtwork() {
  return <div className="map-art" aria-label="Illustrated map of Lisbon with three itinerary stops" role="img">
    <svg viewBox="0 0 520 310" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="520" height="310" fill="#e7efe9" /><path d="M-20 240C70 200 112 260 190 233S315 212 365 247s90 33 185-17v100H-20Z" fill="#b7d9d4" /><path d="M-20 254C70 214 112 274 190 247S315 226 365 261s90 33 185-17" fill="none" stroke="#f7fbf5" strokeWidth="3" />
      <path d="m32 30 71 63 51-17 53 46 63-36 63 27 53-46 95 27M-5 140l86-20 58 31 62-15 55 30 63-17 63 27 139-29M68 0l23 54-13 50 34 55-12 54m100-223 18 62-20 52 24 53-16 50m156-202-18 60 19 53-25 51 19 54" fill="none" stroke="#fffdf8" strokeWidth="12" strokeLinecap="round" />
      <path d="M38 205l84-31 62 18 64-28 70 22 67-32 76 21" fill="none" stroke="#efc78e" strokeWidth="4" strokeDasharray="7 7" /><g fill="#c4d5c9"><circle cx="146" cy="110" r="18"/><circle cx="294" cy="70" r="13"/><circle cx="406" cy="206" r="19"/><circle cx="252" cy="50" r="8"/><circle cx="452" cy="48" r="12"/><circle cx="45" cy="165" r="10"/></g>
      <text x="52" y="83" fill="#73877b" fontSize="11" fontWeight="700" letterSpacing="1.5">BAIRRO ALTO</text><text x="254" y="128" fill="#73877b" fontSize="11" fontWeight="700" letterSpacing="1.5">ALFAMA</text><text x="328" y="292" fill="#6b9893" fontSize="10" fontWeight="700" letterSpacing="2">RIO TEJO</text>
    </svg>
    <div className="map-pin pin-one"><span>1</span></div><div className="map-pin pin-two"><span>2</span></div><div className="map-pin pin-three"><span>3</span></div>
    <div className="map-label"><MapPin size={13} /> Lisbon, Portugal</div><div className="map-zoom"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button></div>
  </div>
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
    try { const result = await api<{ user: User }>(`/api/auth/${mode}`, { method: 'POST', body: JSON.stringify({ name, email, password }) }); onAuthenticated(result.user, mode === 'signup') }
    catch (issue) { setError(issue instanceof Error ? issue.message : 'Could not sign in.') } finally { setBusy(false) }
  }
  return <main className="auth-screen"><section className="auth-card"><a className="brand auth-brand" href="#top"><span className="brand-mark"><Compass size={22}/></span><span>roamly<span className="brand-dot">.</span></span></a><div className="eyebrow"><span className="eyebrow-line"/> YOUR LITTLE ESCAPE</div><h1>{mode === 'signup' ? 'Make room for a getaway.' : 'Welcome back.'}</h1><p className="auth-intro">Sign in to keep your plans and favorite places together.</p><form onSubmit={submit} className="auth-form">{mode === 'signup' && <label>Your name<input autoComplete="name" required minLength={2} maxLength={60} value={name} onChange={event => setName(event.target.value)} placeholder="Alex Morgan"/></label>}<label>Email address<input type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com"/></label><label>Password<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={mode === 'signup' ? 10 : undefined} value={password} onChange={event => setPassword(event.target.value)} placeholder={mode === 'signup' ? 'At least 10 characters' : 'Your password'}/><button type="button" className="password-toggle" onClick={() => setShowPassword(shown => !shown)} aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} title={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>{error && <div className="auth-error" role="alert">{error}</div>}<button className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create your account' : 'Sign in'} <ArrowRight size={16}/></button></form><p className="auth-switch">{mode === 'signup' ? 'Already planned with us?' : 'New to Roamly?'} <button onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setError('') }}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></p><div className="auth-note"><LockKeyhole size={14}/> Your trip is saved to your private account.</div></section></main>
}

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [tripLoaded, setTripLoaded] = useState(false)
  const [activeView, setActiveView] = useState<View>('trips')
  const [activeDay, setActiveDay] = useState<Day>('FRI')
  const [activities, setActivities] = useState(starterActivities)
  const [savedIds, setSavedIds] = useState<string[]>(['sunset'])
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState('')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  useEffect(() => { api<{ user: User | null }>('/api/auth/me').then(({ user: current }) => setUser(current)).catch(() => {}).finally(() => setAuthLoading(false)) }, [])
  useEffect(() => {
    if (!user) { setTripLoaded(false); return }
    api<{ activities: Activity[]; savedIds: string[] }>('/api/trip').then(data => { setActivities(data.activities); setSavedIds(data.savedIds); setTripLoaded(true) }).catch(() => setTripLoaded(true))
  }, [user?.id])
  useEffect(() => {
    if (!user || !tripLoaded) return
    const timer = window.setTimeout(() => { api('/api/trip', { method: 'PUT', body: JSON.stringify({ activities, savedIds }) }).catch(() => showToast('Could not save changes. Check your connection.')) }, 350)
    return () => window.clearTimeout(timer)
  }, [user?.id, tripLoaded, activities, savedIds])
  const dayActivities = useMemo(() => activities.filter((activity) => activity.day === activeDay), [activities, activeDay])
  const totalSpent = activities.reduce((total, activity) => total + activity.price, 0)
  const remainingBudget = Math.max(0, 520 - totalSpent)
  const visibleSuggestions = suggestions.filter((activity) => `${activity.title} ${activity.place} ${activity.category}`.toLowerCase().includes(search.toLowerCase()) && (activeView !== 'saved' || savedIds.includes(activity.id)))

  const showToast = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2400) }
  const addActivity = (activity: Activity) => {
    if (activities.some((item) => item.id === activity.id)) { showToast('Already in your itinerary'); return }
    setActivities((current) => [...current, { ...activity, day: activeDay, time: '4:00 PM' }])
    showToast(`${activity.title} added to ${days.find((day) => day.id === activeDay)?.label}`)
  }
  const toggleSaved = (id: string) => setSavedIds((current) => current.includes(id) ? current.filter((savedId) => savedId !== id) : [...current, id])
  const removeActivity = (id: string) => { const activity = activities.find((item) => item.id === id); setActivities((current) => current.filter((item) => item.id !== id)); if (activity) showToast(`${activity.title} removed`) }
  const navItems: { id: View; label: string; icon: typeof Compass }[] = [{ id: 'trips', label: 'My trips', icon: CalendarDays }, { id: 'discover', label: 'Discover', icon: Compass }, { id: 'saved', label: 'Saved places', icon: Bookmark }]

  if (authLoading) return <main className="auth-screen"><div className="auth-loading">Opening your travel journal…</div></main>
  if (!user) return <AuthScreen onAuthenticated={(nextUser, isNew) => { setUser(nextUser); if (isNew) { setActivities(starterActivities); setSavedIds(['sunset']) } }}/>

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#top" aria-label="Roamly home"><span className="brand-mark"><Compass size={22} strokeWidth={2.5}/></span><span>roamly<span className="brand-dot">.</span></span></a>
      <div className="sidebar-label">YOUR SPACE</div>
      <nav className="side-nav" aria-label="Main navigation">{navItems.map(({ id, label, icon: Icon }) => <button className={`nav-button ${activeView === id ? 'active' : ''}`} key={id} onClick={() => { setActiveView(id); setMobileNavOpen(false) }}><Icon size={18} strokeWidth={1.9}/><span>{label}</span>{id === 'saved' && savedIds.length > 0 && <span className="nav-count">{savedIds.length}</span>}</button>)}</nav>
      <div className="sidebar-label sidebar-label-trips">UP NEXT</div>
      <button className="trip-mini" onClick={() => setActiveView('trips')}><span className="trip-mini-art"><span>PT</span></span><span className="trip-mini-text"><strong>Lisbon weekend</strong><small>Oct 18 – 20 · 3 days</small></span><span className="trip-mini-dot"/></button>
      <button className="new-trip-button" onClick={() => showToast('Your next trip is ready to plan')}><Plus size={16}/> Plan a new trip</button>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><CircleHelp size={17}/></span><div><strong>Need a hand?</strong><small>Our travel guide is here</small></div><ArrowRight size={15}/></div><button className="profile-button" onClick={async () => { await api('/api/auth/logout', { method: 'POST' }).catch(() => {}); setUser(null) }} title="Sign out"><span className="avatar avatar-small">{user.name[0]?.toUpperCase()}</span><span><strong>{user.name}</strong><small>{user.email}</small></span><ChevronDown size={15}/></button></div>
    </aside>

    <main className="main-content" id="top">
      <header className="topbar"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNavOpen((open) => !open)}><Menu size={21}/></button><div className="breadcrumb">My trips <span>/</span> <strong>Lisbon weekend</strong></div><div className="topbar-actions"><button className="icon-button" aria-label="Search"><Search size={18}/></button><button className="icon-button notification-button" aria-label="Notifications"><span/><Sparkles size={18}/></button><span className="avatar">{user.name[0]?.toUpperCase()}</span></div></header>
      <div className="page-content">
        <section className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR LITTLE ESCAPE</div><h1>Lisbon, <em>at your pace.</em></h1><p className="welcome-copy">A few days of tiled streets, slow lunches, and the sea breeze.</p></div><button className="share-button" onClick={() => showToast('Trip link copied to clipboard')}><ArrowUpRight size={16}/> Share trip</button></section>
        <section className="trip-meta-row" aria-label="Trip details"><div className="trip-meta-item"><span className="meta-icon"><CalendarDays size={16}/></span><span><strong>Oct 18 — 20, 2026</strong><small>Friday to Sunday</small></span></div><span className="meta-divider"/><div className="trip-meta-item"><span className="meta-icon"><MapPin size={16}/></span><span><strong>Lisbon, Portugal</strong><small>Western Europe · UTC +1</small></span></div><span className="meta-divider"/><div className="trip-meta-item"><span className="meta-icon"><Compass size={16}/></span><span><strong>3 days, 2 nights</strong><small>One lovely weekend</small></span></div><button className="edit-trip-button" onClick={() => showToast('Trip details are up to date')}><Settings2 size={16}/> Edit trip</button></section>

        <section className="overview-grid">
          <article className="itinerary-card panel"><div className="panel-heading"><div><div className="section-kicker">THE PLAN</div><h2>Your itinerary</h2></div><button className="text-button" onClick={() => showToast('Your itinerary is looking lovely')}>View full plan <ArrowRight size={15}/></button></div>
            <div className="day-tabs" role="tablist" aria-label="Choose itinerary day">{days.map((day) => <button role="tab" aria-selected={activeDay === day.id} className={`day-tab ${activeDay === day.id ? 'selected' : ''}`} key={day.id} onClick={() => setActiveDay(day.id)}><span>{day.label}</span><small>{day.date}</small></button>)}</div>
            <div className="timeline">{dayActivities.length > 0 ? dayActivities.map((activity, index) => <div className="timeline-item" key={activity.id}><div className="timeline-time">{activity.time}</div><div className="timeline-track"><span className={`activity-icon ${activity.color}`}><ActivityIcon category={activity.category}/></span>{index < dayActivities.length - 1 && <span className="timeline-line"/>}</div><div className="activity-copy"><div className="activity-title-row"><strong>{activity.title}</strong><button className="remove-button" aria-label={`Remove ${activity.title}`} onClick={() => removeActivity(activity.id)}><X size={15}/></button></div><span className="activity-place"><MapPin size={12}/> {activity.place}</span><div className="activity-details"><span><Clock3 size={12}/> {activity.duration}</span><span className="activity-price">{activity.price ? `€${activity.price}` : 'Free'}</span></div></div></div>) : <div className="empty-day"><span className="empty-day-icon"><Sparkles size={19}/></span><strong>A little room for spontaneity</strong><p>Add a place from your saved ideas below.</p></div>}</div>
            <button className="add-stop-button" onClick={() => { setActiveView('discover'); showToast('Pick a place to add to your day') }}><Plus size={16}/> Add a stop</button>
          </article>
          <div className="right-column"><article className="map-card panel"><div className="map-card-heading"><div><div className="section-kicker">GET YOUR BEARINGS</div><h2>The neighborhood</h2></div><button className="round-action" aria-label="Open map" onClick={() => showToast('Map preview opened')}><ArrowUpRight size={16}/></button></div><MapArtwork/><div className="map-footer"><span><span className="map-legend-dot"/> 3 stops planned</span><span>Alfama &amp; beyond</span></div></article>
            <article className="budget-card panel"><div className="budget-top"><div><div className="section-kicker">A LITTLE BUDGET CHECK</div><h2>Trip budget</h2></div><button className="round-action pale" aria-label="Edit budget" onClick={() => showToast('Budget settings opened')}><Settings2 size={15}/></button></div><div className="budget-numbers"><strong>€{totalSpent}<small> spent</small></strong><span>of €520</span></div><div className="budget-track"><span style={{ width: `${Math.min(100, totalSpent / 520 * 100)}%` }}/></div><div className="budget-foot"><span><span className="budget-status-dot"/> €{remainingBudget} left to wander</span><span className="budget-trend"><ArrowDownRight size={14}/> On track</span></div></article>
          </div>
        </section>

        <section className="discover-section"><div className="discover-heading"><div><div className="section-kicker">A FEW MORE GOOD IDEAS</div><h2>{activeView === 'saved' ? 'Your saved places' : activeView === 'discover' ? 'Find your next stop' : 'Make it your own'}</h2><p>Handpicked little moments for your Lisbon weekend.</p></div><div className="discover-tools"><label className="search-field"><Search size={16}/><input aria-label="Search places" placeholder="Search places" value={search} onChange={(event) => setSearch(event.target.value)}/><kbd>⌘ K</kbd></label><button className="filter-button" onClick={() => showToast('Showing easy-going ideas')}><Settings2 size={16}/> Filters</button></div></div>
          <div className="suggestion-grid">{visibleSuggestions.length > 0 ? visibleSuggestions.map((activity) => <article className="suggestion-card" key={activity.id}><div className={`suggestion-visual ${activity.color}`}><span className="suggestion-category"><ActivityIcon category={activity.category} size={13}/> {activity.category}</span><button className={`save-button ${savedIds.includes(activity.id) ? 'is-saved' : ''}`} aria-label={savedIds.includes(activity.id) ? `Unsave ${activity.title}` : `Save ${activity.title}`} onClick={() => toggleSaved(activity.id)}><Heart size={16} fill={savedIds.includes(activity.id) ? 'currentColor' : 'none'}/></button><span className={`visual-shape shape-${activity.id}`}/></div><div className="suggestion-copy"><div className="suggestion-title-line"><h3>{activity.title}</h3><span>€{activity.price}</span></div><p><MapPin size={12}/> {activity.place}</p><div className="suggestion-bottom"><span><Clock3 size={12}/> {activity.duration}</span><button className="add-suggestion" onClick={() => addActivity(activity)}><Plus size={14}/> Add</button></div></div></article>) : <div className="no-results">No places match that search. Try “coffee” or “sunset”.</div>}</div>
        </section>
        <footer className="page-footer"><span>Made for taking the scenic route <span className="footer-spark">✳</span></span><span>ROAMLY · YOUR TRIP, YOUR RHYTHM</span></footer>
      </div>
    </main>
    {mobileNavOpen && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}/>}{toast && <div className="toast" role="status"><span><Check size={15}/></span>{toast}</div>}
  </div>
}

export default App
