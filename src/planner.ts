import { destinationById, type Category, type Destination, type Place } from './destinations'

export type Stop = {
  id: string
  /** The sample place this stop came from; missing for custom stops. */
  placeId?: string
  /** 0-based day of the trip. */
  day: number
  /** 24-hour HH:MM. */
  time: string
  title: string
  area: string
  category: Category
  price: number
  duration: string
}

export type Trip = {
  id: string
  destinationId: string
  name: string
  /** YYYY-MM-DD */
  startDate: string
  days: number
  budget: number
  stops: Stop[]
  savedPlaceIds: string[]
}

export type Planner = { trips: Trip[]; activeTripId: string | null }

export const MAX_TRIP_DAYS = 10

export const categoryLabels: Record<Category, string> = { stay: 'Stay', food: 'Food', coffee: 'Café', culture: 'Culture', outdoors: 'Outdoors' }
export const categoryColors: Record<Category, string> = { stay: 'lavender', food: 'peach', coffee: 'sunshine', culture: 'blue', outdoors: 'mint' }

export const newId = () => (crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`).replace(/-/g, '').slice(0, 16)

export function parseDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}
export function toDateInput(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function addDays(date: Date, amount: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + amount)
  return next
}
export function startOfToday() {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth(), now.getDate())
}
/** The Friday at least a week from today: a sensible default start date. */
export function upcomingFriday() {
  const date = addDays(startOfToday(), 7)
  while (date.getDay() !== 5) date.setDate(date.getDate() + 1)
  return toDateInput(date)
}

export const tripDate = (trip: Trip, day: number) => addDays(parseDate(trip.startDate), day)
export const weekday = (date: Date) => date.toLocaleDateString('en-GB', { weekday: 'short' })
export const shortDate = (date: Date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const longDay = (date: Date) => date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

export function dateRange(trip: Trip) {
  const start = parseDate(trip.startDate)
  const end = tripDate(trip, trip.days - 1)
  const year = end.getFullYear()
  if (trip.days === 1) return `${shortDate(start)} ${year}`
  return `${shortDate(start)} – ${shortDate(end)} ${year}`
}
export function lengthLabel(days: number) {
  const nights = days - 1
  return nights > 0 ? `${days} days, ${nights} night${nights === 1 ? '' : 's'}` : 'Day trip'
}

export function tripStatus(trip: Trip) {
  const today = startOfToday().getTime()
  const start = parseDate(trip.startDate).getTime()
  const end = tripDate(trip, trip.days - 1).getTime()
  const day = 24 * 60 * 60 * 1000
  if (today < start) {
    const until = Math.round((start - today) / day)
    return { tone: 'upcoming', label: until === 1 ? 'Starts tomorrow' : `In ${until} days` }
  }
  if (today <= end) return { tone: 'now', label: `Happening now · day ${Math.round((today - start) / day) + 1}` }
  return { tone: 'past', label: 'Finished' }
}

export function formatTime(value: string) {
  const [hours, minutes] = value.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  return `${hours % 12 || 12}:${String(minutes || 0).padStart(2, '0')} ${suffix}`
}

export function money(amount: number, currency: Destination['currency']) {
  return new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount)
}
export function currencySymbol(currency: Destination['currency']) {
  return new Intl.NumberFormat('en', { style: 'currency', currency }).formatToParts(0).find((part) => part.type === 'currency')?.value ?? currency
}

export const sortStops = (stops: Stop[]) => [...stops].sort((a, b) => a.day - b.day || a.time.localeCompare(b.time))
export const spent = (trip: Trip) => trip.stops.reduce((total, stop) => total + stop.price, 0)

/** Turns a sample place into a stop. A stay covers every remaining night of the trip. */
export function stopFromPlace(place: Place, trip: Pick<Trip, 'days'>, day: number, time = place.bestTime): Stop {
  if (place.category === 'stay') {
    const nights = Math.max(1, trip.days - 1 - day)
    return { id: newId(), placeId: place.id, day, time, title: place.title, area: place.area, category: place.category, price: place.price * nights, duration: `${nights} night${nights === 1 ? '' : 's'}` }
  }
  return { id: newId(), placeId: place.id, day, time, title: place.title, area: place.area, category: place.category, price: place.price, duration: place.duration }
}

export function createTrip(options: { destination: Destination; name: string; startDate: string; days: number; budget: number; withStarterPlan: boolean }): Trip {
  const { destination, days } = options
  const trip: Trip = { id: newId(), destinationId: destination.id, name: options.name, startDate: options.startDate, days, budget: options.budget, stops: [], savedPlaceIds: [] }
  if (options.withStarterPlan) {
    trip.stops = destination.starterPlan
      .filter(([, day]) => day < days)
      .flatMap(([placeId, day, time]) => {
        const place = destination.places.find((item) => item.id === placeId)
        return place ? [stopFromPlace(place, trip, day, time)] : []
      })
  }
  return trip
}

export const defaultTripName = (destination: Destination, days: number) => `${destination.city} ${days <= 3 ? 'weekend' : days <= 5 ? 'getaway' : 'adventure'}`

/** The account's first trip: a planned Lisbon weekend plus a couple of saved ideas. */
export function samplePlanner(): Planner {
  const lisbon = destinationById('lisbon')!
  const trip = createTrip({ destination: lisbon, name: 'Lisbon weekend', startDate: upcomingFriday(), days: 3, budget: lisbon.suggestedBudget, withStarterPlan: true })
  trip.savedPlaceIds = ['lis-maat', 'lis-sail']
  return { trips: [trip], activeTripId: trip.id }
}

export function shareText(trip: Trip, destination: Destination) {
  const lines = [`${trip.name} · ${destination.city}, ${destination.country}`, `${dateRange(trip)} · ${lengthLabel(trip.days)}`, '']
  for (let day = 0; day < trip.days; day += 1) {
    lines.push(longDay(tripDate(trip, day)))
    const stops = sortStops(trip.stops.filter((stop) => stop.day === day))
    if (stops.length === 0) lines.push('  Free day')
    for (const stop of stops) lines.push(`  ${formatTime(stop.time).padEnd(8)}  ${stop.title}${stop.price ? ` (${money(stop.price, destination.currency)})` : ''}`)
    lines.push('')
  }
  lines.push(`Estimated cost: ${money(spent(trip), destination.currency)} of a ${money(trip.budget, destination.currency)} budget`)
  return lines.join('\n')
}
