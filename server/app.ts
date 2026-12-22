import { createClient, type Client } from '@libsql/client'
import express from 'express'
import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scrypt = promisify(scryptCallback)
const app = express()
app.use(express.json({ limit: '32kb' }))

const firstTrip = [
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

let clientPromise: Promise<Client> | undefined
function db() {
  clientPromise ??= (async () => {
    const url = process.env.TURSO_DATABASE_URL || 'file:./roamly.db'
    const authToken = process.env.TURSO_AUTH_TOKEN
    if (url.startsWith('libsql://') && !authToken) throw new Error('TURSO_AUTH_TOKEN is required for the production database')
    const client = createClient({ url, authToken })
    await client.batch([
      'CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL)',
      'CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at TEXT NOT NULL)',
      'CREATE TABLE IF NOT EXISTS trips (user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, activities TEXT NOT NULL, saved_ids TEXT NOT NULL, updated_at TEXT NOT NULL)',
    ], 'write')
    return client
  })()
  return clientPromise
}

function cookieOptions(maxAge: number) {
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`
}
function tokenHash(token: string) { return createHash('sha256').update(token).digest('hex') }
async function currentUser(req: express.Request) {
  const token = (req.headers.cookie || '').match(/(?:^|;\s*)roamly_session=([^;]+)/)?.[1]
  if (!token) return null
  const result = await (await db()).execute({ sql: 'SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?', args: [decodeURIComponent(token), new Date().toISOString()] })
  return result.rows[0] as unknown as { id: string; email: string; name: string } | undefined || null
}
async function makePasswordHash(password: string) {
  const salt = randomBytes(16).toString('hex')
  const key = await scrypt(password, salt, 64) as Buffer
  return `${salt}:${key.toString('hex')}`
}
async function checkPassword(password: string, stored: string) {
  const [salt, expected] = stored.split(':')
  if (!salt || !expected) return false
  const actual = await scrypt(password, salt, 64) as Buffer
  const expectedBuffer = Buffer.from(expected, 'hex')
  return actual.length === expectedBuffer.length && timingSafeEqual(actual, expectedBuffer)
}
async function issueSession(res: express.Response, userId: string) {
  const token = randomBytes(32).toString('base64url')
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString()
  await (await db()).execute({ sql: 'INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)', args: [tokenHash(token), userId, expires] })
  res.setHeader('Set-Cookie', `roamly_session=${token}; ${cookieOptions(60 * 60 * 24 * 14)}`)
}

app.get('/api/health', async (_req, res) => {
  try { await db(); res.json({ ok: true }) } catch { res.status(503).json({ error: 'Database is not configured. Add the Turso database settings to the deployment.' }) }
})
app.get('/api/auth/me', async (req, res) => {
  try { res.json({ user: await currentUser(req) }) } catch { res.status(503).json({ error: 'Database unavailable' }) }
})
app.post('/api/auth/signup', async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim()
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    if (name.length < 2 || name.length > 60 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 10 || password.length > 200) return res.status(400).json({ error: 'Enter your name, a valid email, and a password with at least 10 characters.' })
    const client = await db()
    const id = randomBytes(16).toString('hex')
    try { await client.execute({ sql: 'INSERT INTO users(id,email,name,password_hash,created_at) VALUES(?,?,?,?,?)', args: [id, email, name, await makePasswordHash(password), new Date().toISOString()] }) }
    catch (error) { if (String(error).includes('UNIQUE')) return res.status(409).json({ error: 'An account with that email already exists. Sign in instead.' }); throw error }
    await client.execute({ sql: 'INSERT INTO trips(user_id,activities,saved_ids,updated_at) VALUES(?,?,?,?)', args: [id, JSON.stringify(firstTrip), '["sunset"]', new Date().toISOString()] })
    await issueSession(res, id)
    res.status(201).json({ user: { id, email, name } })
  } catch { res.status(503).json({ error: 'Could not create your account. Check the database setup and try again.' }) }
})
app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    const password = String(req.body?.password || '')
    const result = await (await db()).execute({ sql: 'SELECT id,email,name,password_hash FROM users WHERE email=?', args: [email] })
    const user = result.rows[0] as unknown as { id: string; email: string; name: string; password_hash: string } | undefined
    if (!user || !(await checkPassword(password, user.password_hash))) return res.status(401).json({ error: 'Email or password is incorrect.' })
    await issueSession(res, user.id)
    res.json({ user: { id: user.id, email: user.email, name: user.name } })
  } catch { res.status(503).json({ error: 'Could not sign in. Check the database setup and try again.' }) }
})
app.post('/api/auth/logout', async (req, res) => {
  const token = (req.headers.cookie || '').match(/(?:^|;\s*)roamly_session=([^;]+)/)?.[1]
  if (token) try { await (await db()).execute({ sql: 'DELETE FROM sessions WHERE token_hash=?', args: [tokenHash(decodeURIComponent(token))] }) } catch { /* Clearing the browser cookie still signs the user out locally. */ }
  res.setHeader('Set-Cookie', `roamly_session=; ${cookieOptions(0)}`)
  res.json({ ok: true })
})
app.get('/api/trip', async (req, res) => {
  try {
    const user = await currentUser(req)
    if (!user) return res.status(401).json({ error: 'Sign in to open your trip.' })
    const result = await (await db()).execute({ sql: 'SELECT activities,saved_ids FROM trips WHERE user_id=?', args: [user.id] })
    const row = result.rows[0] as unknown as { activities: string; saved_ids: string } | undefined
    res.json({ activities: row ? JSON.parse(row.activities) : [], savedIds: row ? JSON.parse(row.saved_ids) : [] })
  } catch { res.status(503).json({ error: 'Could not load your trip.' }) }
})
app.put('/api/trip', async (req, res) => {
  try {
    const user = await currentUser(req)
    if (!user) return res.status(401).json({ error: 'Sign in to save your trip.' })
    const { activities, savedIds } = req.body || {}
    if (!Array.isArray(activities) || activities.length > 200 || !Array.isArray(savedIds) || savedIds.length > 200) return res.status(400).json({ error: 'Trip data is invalid.' })
    await (await db()).execute({ sql: 'INSERT INTO trips(user_id,activities,saved_ids,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET activities=excluded.activities,saved_ids=excluded.saved_ids,updated_at=excluded.updated_at', args: [user.id, JSON.stringify(activities), JSON.stringify(savedIds), new Date().toISOString()] })
    res.json({ ok: true })
  } catch { res.status(503).json({ error: 'Could not save your trip.' }) }
})

export default app
