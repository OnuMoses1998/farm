// API LAYER: every call to the backend lives here.
// Endpoints from the PoultryBook Postman collection are real. Everything the server does not have yet
// (attendants, roles, alerts, password change...) is kept on the device so the app still works end to end.
import { API_URL, BIRD_TYPE_IDS } from './config.js'
import './pwa.js'
const BASE = (API_URL || '').replace(/\/$/, '')
const LIVE = !!BASE
export const isLive = LIVE
const TK = 'pb_token'
export const getToken = () => localStorage.getItem(TK)
export const setToken = (t) => (t ? localStorage.setItem(TK, t) : localStorage.removeItem(TK))

// ---------- helpers ----------
const db = (k, def) => { try { return JSON.parse(localStorage.getItem('pb_' + k)) ?? def } catch { return def } }
const save = (k, v) => localStorage.setItem('pb_' + k, JSON.stringify(v))
const wait = (v) => new Promise((r) => setTimeout(() => r(v), 250))
export const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16) }))
export const ymd = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
export const today = () => ymd(new Date())
const shift = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d) }
const daysTo = (d) => Math.round((new Date(d + 'T00:00') - new Date(today() + 'T00:00')) / 864e5)
const me = () => { try { return JSON.parse(localStorage.getItem('pb_me') || '{}') } catch { return {} } }
const ukey = (k) => k + ':' + (me().id || 'anon')            // data saved per user, so accounts never mix
const udb = (k, d) => db(ukey(k), d), usave = (k, v) => save(ukey(k), v)
const lk = (k) => (LIVE ? ukey(k) : k)                      // device-only data is also kept per user when a server is used
const deviceId = () => { let d = localStorage.getItem('pb_device'); if (!d) { d = 'web-' + uuid().slice(0, 8); localStorage.setItem('pb_device', d) } return d }
const unwrap = (r) => (r && r.data !== undefined ? r.data : r)

async function http(method, path, body) {
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 60000)   // free servers can take ~1 min to wake up
  let res
  try {
    res = await fetch(BASE + path, { method, signal: ctl.signal,
      headers: { 'Content-Type': 'application/json', ...(getToken() && { Authorization: 'Bearer ' + getToken() }) },
      body: body ? JSON.stringify(body) : undefined })
  } catch (e) {
    const err = new Error(e.name === 'AbortError' ? 'The server is taking too long (it may be waking up). Please try again.' : 'Cannot reach the server. Check your internet connection.')
    err.network = true; throw err
  } finally { clearTimeout(timer) }
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && !path.startsWith('/auth/')) {
    setToken(null); localStorage.removeItem('pb_me')
    location.replace(location.pathname.endsWith('.html') ? '/login.html' : '/login'); throw new Error('Session expired. Please log in again.')
  }
  if (!res.ok) throw new Error(data.message || data.error || data.errors?.[0]?.message || 'Request failed (' + res.status + ')')
  return data
}

// ---------- demo data (only when no server is configured) ----------
const DEMO = !LIVE
const tl = [{ label: 'Vaccine Dose', icon: '💉' }, { label: 'Vet Visit', icon: '🩺' }, { label: 'Medication Applied', icon: '💊' }, { label: 'Hatched eggs', icon: '🥚' }]
const seed = DEMO ? [
  { id: 1, name: 'Iyke Daniels', role: 'Farm attendant', active: true, shiftLead: true },
  { id: 2, name: 'Grace Benji', role: 'Vaccination Attendant', active: true },
  { id: 3, name: 'Barry Donnel', role: 'Medication Attendant', active: false },
  { id: 4, name: 'Smith Paula', role: 'Broiler & Feeder Attendant', active: false }] : []
const seedRoles = [
  { id: 1, name: 'Farm Attendant', description: 'Handles daily farm activities' },
  { id: 2, name: 'Vaccination Attendant', description: 'Records and manages vaccinations' },
  { id: 3, name: 'Medication Attendant', description: 'Tracks farm medication activities' },
  { id: 4, name: 'Shift Leads', description: 'Supervises attendants and shifts' }]
const seedFlocks = DEMO ? [
  { id: 1, name: 'Layer Batch 01', type: 'Layer', pen: 'Pen House A', weeks: 28, birds: 2180, loss: 6, output: '89.4%', status: 'Active', breed: 'Isa Brown', hatchDate: '2026-05-10', notes: '', feed: 'Layer Mash', timeline: tl },
  { id: 2, name: 'Layer Batch 02', type: 'Layer', pen: 'Pen House B', weeks: 32, birds: 1140, loss: 4, output: '85.2%', status: 'Low Feed', breed: 'Isa Brown', hatchDate: '2026-04-12', notes: '', feed: 'Grower Mash', timeline: tl },
  { id: 3, name: 'Broiler Batch 01', type: 'Broiler', pen: 'Pen House C', weeks: 14, birds: 950, loss: 5, output: '2.45', status: 'Harvest Ready', breed: 'Ross 305', hatchDate: '2026-08-20', notes: '', feed: 'Starter Mash', timeline: tl }] : []
const seedAlerts = DEMO ? [
  { id: 1, level: 'Critical', title: 'Newcastle Vaccine Due Tomorrow', body: 'Administer Lasota booster via drinking water for broiler batch 02 in Pen C', time: '2 hours ago' },
  { id: 2, level: 'Warning', title: 'Low Layer Mash Stock ( 9 Bags )', body: 'Store 01 has less than 2 days supply left for Pen A and Pen B layers', time: '25 mins ago' },
  { id: 3, level: 'Info', title: 'Afternoon Heat Stress Check', body: 'Pen House C reached 31° C. Refresh cool water and add electrolytes', time: 'Today, 1:15 PM' }] : []
const seedActivity = DEMO ? [
  { id: 1, who: '🧑🏽', text: 'Vaccine due for flock in house 2', icons: ['💉', '👥'] },
  { id: 2, who: '👩🏾', text: 'Dose confirmed: site entry saved', icons: ['🔔', '📅'] },
  { id: 3, who: '👱‍♀️', text: 'Mortality Log: 2 Birds Recorded', icons: ['💚', '🧾'] },
  { id: 4, who: '🧔🏻', text: 'New Flock Added Via Quick Form', icons: ['➕', '💬'] },
  { id: 5, who: '🧑🏽‍🦱', text: 'Health Score dropped', icons: ['💧', '📍'] }] : []

const mday = (n) => { const d = shift(n), m = today().slice(0, 8) + '01'; return d < m ? m : d }
const seedTx = DEMO ? [
  { id: 't1', type: 'sale', category: 'Egg Sales', title: 'Egg Sale ( 32 Crates )', party: 'Enugu Central Depot', amount: 153000, date: today() },
  { id: 't2', type: 'expense', category: 'Feed Cost', title: 'Feed Cost ( 6 Bags Layer Mash )', party: 'Vital Feeds Distributor', amount: 102000, date: today() },
  { id: 't3', type: 'sale', category: 'Egg Sales', title: 'Egg Sales ( 28 Crates )', party: 'Grace Bakery & Mart', amount: 135000, date: mday(-1) },
  { id: 't4', type: 'expense', category: 'Medication', title: 'Medication & Multivitamins', party: 'Agrivet Clinic', amount: 18500, date: mday(-3) },
  { id: 't5', type: 'sale', category: 'Bird Sales', title: 'Bird Sale ( 40 Birds )', party: 'Mama Nkechi Wholesale', amount: 97500, date: mday(-2) }] : []
const seedVax = DEMO ? [
  { id: 'v1', name: 'Newcastle ( Lasota Booster )', flockId: 3, flockName: 'Broiler Batch 01', date: shift(1), note: '1 Vial per 200 birds in drinking water. Withdraw chlorinated water 2 hours prior.', status: 'scheduled' },
  { id: 'v2', name: 'Infectious Bursal ( Gumboro )', flockId: 1, flockName: 'Layer Batch 01', date: shift(5), note: 'Oral via chlorine-free water', status: 'scheduled' },
  { id: 'v3', name: 'Fowl Pox Wing - Web', flockId: 2, flockName: 'Layer Batch 02', date: shift(-16), note: '0.01ml wing-web stab', status: 'administered' }] : []

// ---------- local (device) implementation ----------
const mock = {
  register: async (d) => { const u = { id: Date.now(), name: d.name, contact: d.contact }; save(lk('user'), u); return wait({ token: 'mock', user: u }) },
  login: async (d) => wait({ token: 'mock', user: db(lk('user'), { name: 'Farmer', contact: d.contact }) }),
  forgotPassword: async () => wait({ message: 'Reset code sent' }),
  createFarm: async (d) => { save(lk('farm'), d); return wait(d) },
  getFarm: async () => wait(db(lk('farm'), { name: '', location: '', birds: 0 })),
  updateFarm: async (d) => { save(lk('farm'), { ...db(lk('farm'), {}), ...d }); return wait(db(lk('farm'), {})) },
  listAttendants: async () => wait(db(lk('att'), seed)),
  addAttendant: async (d) => { const l = [...db(lk('att'), seed), { ...d, id: Date.now(), active: true }]; save(lk('att'), l); return wait(l.at(-1)) },
  updateAttendant: async (id, d) => { const l = db(lk('att'), seed).map((a) => (a.id === id ? { ...a, ...d } : a)); save(lk('att'), l); return wait(l.find((a) => a.id === id)) },
  removeAttendant: async (id) => { save(lk('att'), db(lk('att'), seed).filter((a) => a.id !== id)); return wait({}) },
  listRoles: async () => wait(db(lk('roles'), seedRoles)),
  addRole: async (d) => {
    const l = db(lk('roles'), seedRoles)
    if (l.some((r) => r.name.toLowerCase() === d.name.toLowerCase())) throw new Error('That role already exists.')
    const r = { id: Date.now(), name: d.name, description: d.description || '' }; save(lk('roles'), [...l, r]); return wait(r) },
  updateRole: async (id, d) => { save(lk('roles'), db(lk('roles'), seedRoles).map((r) => (r.id === id ? { ...r, ...d } : r))); return wait({}) },
  removeRole: async (id) => { save(lk('roles'), db(lk('roles'), seedRoles).filter((r) => r.id !== id)); return wait({}) },
  updateProfile: async (d) => { const u = { ...db(lk('user'), {}), ...d }; save(lk('user'), u); return wait(u) },
  changePassword: async () => wait({ message: 'Password changed' }),
  updateSecurity: async (d) => { save(lk('security'), d); return wait(d) },
  createFlock: async (d) => { const f = { id: Date.now(), name: d.name || d.breed || 'New Flock', type: d.type || 'Layer', pen: d.housing || '', weeks: 0, birds: +d.birds || 0, loss: 0, output: '—', status: 'Active', breed: d.breed || '', hatchDate: d.hatchDate || today(), notes: d.notes || '', feed: d.feed || '', timeline: tl }; save(lk('flocks'), [...db(lk('flocks'), seedFlocks), f]); return wait(f) },
  listFlocks: async () => wait(db(lk('flocks'), seedFlocks)),
  getFlock: async (id) => { const f = db(lk('flocks'), seedFlocks).find((x) => String(x.id) === String(id)); if (!f) throw new Error('Flock not found'); return wait(f) },
  updateFlock: async (id, d) => { const l = db(lk('flocks'), seedFlocks).map((x) => (String(x.id) === String(id) ? { ...x, ...d, pen: d.housing ?? x.pen, birds: +d.birds || x.birds } : x)); save(lk('flocks'), l); return wait(l.find((x) => String(x.id) === String(id))) },
  getOverview: async () => wait({ liveBirds: db(lk('flocks'), seedFlocks).reduce((n, f) => n + f.birds, 0), eggYield: 980, feedStock: 42, mortalityRate: '0.35%',
    eggs: { collected: 980, goal: 1200, good: 945, cracked: 25, smallDirty: 10 }, mortality: { birds: 17, limit: 35, livability: '99.65%', dailyAvg: '2.4 / day', cause: 'Heat' } }),
  listAlerts: async () => wait(db(lk('alerts'), seedAlerts).filter((a) => !a.resolved)),
  resolveAlert: async (id) => { save(lk('alerts'), db(lk('alerts'), seedAlerts).map((a) => (a.id === id ? { ...a, resolved: true } : a))); return wait({}) },
  saveLog: async (d) => { save(lk('logs'), [...db(lk('logs'), []), d]); return wait(d) },
  syncLogs: async (list) => { save(lk('logs'), [...db(lk('logs'), []), ...list]); return wait({}) },
  listActivity: async () => wait(seedActivity),
  listTransactions: async () => wait(db(lk('tx'), seedTx)),
  addTransaction: async (d) => { const t = { id: uuid(), date: today(), ...d, amount: +d.amount }; save(lk('tx'), [...db(lk('tx'), seedTx), t]); return wait(t) },
  listVaccines: async () => wait(db(lk('vax'), seedVax)),
  addVaccine: async (d) => { const v = { id: uuid(), status: 'scheduled', ...d }; save(lk('vax'), [...db(lk('vax'), seedVax), v]); return wait(v) },
  updateVaccine: async (id, d) => { const l = db(lk('vax'), seedVax).map((v) => (String(v.id) === String(id) ? { ...v, ...d } : v)); save(lk('vax'), l); return wait(l.find((v) => String(v.id) === String(id))) },
}

// ---------- real server (Postman collection) ----------
const farmOf = (f) => ({ id: f.id, name: f.name || '', location: f.location || '' })
async function liveFarm() {
  const r = unwrap(await http('GET', '/farms'))
  const list = Array.isArray(r) ? r : r?.farms || r?.items || r?.rows || (r?.id ? [r] : [])
  const f = list.find((x) => String(x.id) === String(udb('farmId', ''))) || list[0]
  if (!f) return { id: null, name: '', location: '' }
  usave('farmId', f.id); return farmOf(f)
}
const farmId = async () => udb('farmId', '') || (await liveFarm()).id || Promise.reject(new Error('Create your farm first.'))
const withWeeks = (f) => ({ ...f, weeks: f.hatchDate ? Math.max(0, Math.floor((Date.now() - new Date(f.hatchDate)) / 6048e5)) : f.weeks || 0 })
const pick = (m, keys) => { for (const k of keys) if (typeof m[k] === 'number') return m[k] }
const fromMetrics = (m) => {   // the metrics response shape is not documented yet, so only use fields we recognise
  if (!m || typeof m !== 'object') return {}
  const o = {}, b = pick(m, ['currentQuantity', 'liveBirds', 'currentBirds', 'birds']), l = pick(m, ['mortality7d', 'weeklyMortality', 'mortalityCount', 'totalMortality']), e = pick(m, ['eggProductionRate', 'productionRate', 'henDayProduction', 'layingRate'])
  if (b != null) o.birds = b; if (l != null) o.loss = l; if (e != null) o.output = (e <= 1 ? Math.round(e * 1000) / 10 : e) + '%'
  return o
}
const toApiLog = (d) => ({ flockId: d.flockId, logDate: d.date, eggsGood: d.eggsGood, eggsCracked: d.eggsCracked, feedQuantity: d.feedKg, mortalityCount: d.mortality, waterQuantity: d.waterL, clientUuid: d.uuid })
const needEmail = (c) => { const e = (c || '').trim(); if (!e.includes('@')) throw new Error('Enter a valid email address.'); return e }
const session = (r, email, name) => {
  const x = r.data?.token ? r.data : r
  if (!x.token) throw new Error('Login failed. Please try again.')
  return { token: x.token, user: { ...(x.user || {}), name: x.user?.name || name || '', contact: email, email } }
}
const live = {
  register: async (d) => {
    const email = needEmail(d.contact)
    const r = await http('POST', '/auth/register', { name: d.name, email, password: d.password })
    return session(r.token || r.data?.token ? r : await http('POST', '/auth/login', { email, password: d.password }), email, d.name)
  },
  login: async (d) => { const email = needEmail(d.contact); return session(await http('POST', '/auth/login', { email, password: d.password }), email) },
  forgotPassword: async () => { throw new Error('Password reset is not available yet.') },
  changePassword: async () => { throw new Error('Changing your password is not available yet.') },
  createFarm: async (d) => { const f = unwrap(await http('POST', '/farms', { ownerId: me().id, name: d.name, location: d.location })); usave('farmId', f.id); return farmOf(f) },
  getFarm: liveFarm,
  createFlock: async (d) => {
    const r = unwrap(await http('POST', '/flocks', { farmId: await farmId(), birdTypeId: BIRD_TYPE_IDS[d.type] || BIRD_TYPE_IDS.Layer, name: d.name || d.breed || 'Flock', quantity: +d.birds, startDate: d.hatchDate || today() }))
    const f = { id: r.id, name: r.name || d.name || d.breed || 'Flock', type: d.type || 'Layer', pen: d.housing || '', birds: +d.birds || 0, loss: 0, output: '—', status: 'Active', breed: d.breed || '', hatchDate: d.hatchDate || today(), notes: d.notes || '', feed: d.feed || '', timeline: [] }
    usave('flocks', [...udb('flocks', []), f]); return f
  },
  listFlocks: async (metrics = true) => {
    const l = udb('flocks', []).map(withWeeks)
    return metrics ? Promise.all(l.map(async (f) => { try { return { ...f, ...fromMetrics(unwrap(await http('GET', '/metrics/' + f.id))) } } catch { return f } })) : l
  },
  getFlock: async (id) => {
    const f = udb('flocks', []).find((x) => String(x.id) === String(id)); if (!f) throw new Error('Flock not found')
    let m = null; try { m = unwrap(await http('GET', '/metrics/' + id)) } catch { /* metrics are optional */ }
    return { ...withWeeks(f), ...fromMetrics(m), metrics: m }
  },
  updateFlock: async (id, d) => { const l = udb('flocks', []).map((x) => (String(x.id) === String(id) ? { ...x, ...d, pen: d.housing ?? x.pen, birds: +d.birds || x.birds } : x)); usave('flocks', l); return l.find((x) => String(x.id) === String(id)) },
  saveLog: async (d) => { await http('POST', '/logs', toApiLog(d)); usave('logs', [...udb('logs', []), d]); return d },
  syncLogs: async (list) => {
    await http('POST', '/sync/batch', { client_id: deviceId(), batch_id: uuid(), entries: list.map((d) => ({ entity: 'daily_log', client_uuid: d.uuid,
      payload: { flock_id: d.flockId, log_date: d.date, eggs_good: d.eggsGood, eggs_cracked: d.eggsCracked, feed_quantity: d.feedKg, feed_unit: 'KG', mortality_count: d.mortality, water_quantity: d.waterL, water_unit: 'LITRE' } })) })
    usave('logs', [...udb('logs', []), ...list]); return {}
  },
  // Dashboard numbers come from the flocks and logs this app has sent (the server has no summary endpoint yet)
  getOverview: async () => {
    const fl = udb('flocks', []), t = udb('logs', []).filter((l) => l.date === today()), sum = (k) => t.reduce((n, l) => n + (+l[k] || 0), 0)
    const live = fl.reduce((n, f) => n + (+f.birds || 0), 0), layers = fl.filter((f) => f.type === 'Layer').reduce((n, f) => n + (+f.birds || 0), 0)
    const good = sum('eggsGood'), cracked = sum('eggsCracked'), small = sum('eggsSmall'), dead = sum('mortality')
    const causes = t.filter((l) => l.mortality && l.cause).map((l) => l.cause), cause = causes.sort((a, b) => causes.filter((x) => x === b).length - causes.filter((x) => x === a).length)[0] || '—'
    return { liveBirds: live, eggYield: good + cracked + small, feedStock: null, mortalityRate: (live ? (dead / live) * 100 : 0).toFixed(2) + '%',
      eggs: { collected: good + cracked + small, goal: layers, good, cracked, smallDirty: small },
      mortality: { birds: dead, limit: Math.max(1, Math.round(live * 0.01)), livability: (live ? 100 - (dead / live) * 100 : 100).toFixed(2) + '%', dailyAvg: dead + ' today', cause } }
  },
  listActivity: async () => [...udb('logs', []).slice(-8).reverse().map((l) => ({ id: l.uuid, who: '📝', text: `Daily log saved: ${l.eggsGood + l.eggsCracked} eggs, ${l.mortality} mortality`, icons: ['🥚'] })),
    ...udb('flocks', []).map((f) => ({ id: f.id, who: '🐔', text: 'Flock added: ' + f.name, icons: ['➕'] }))],
  // Alerts in live mode come from vaccinations that are due soon or overdue
  listAlerts: async () => [...udb('vax', []).filter((v) => v.status !== 'administered' && daysTo(v.date) <= 2).map((v) => ({ id: 'vax-' + v.id, level: daysTo(v.date) < 0 ? 'Critical' : 'Warning',
    title: v.name + (daysTo(v.date) < 0 ? ' overdue' : ' due soon'), body: v.flockName + (v.note ? ': ' + v.note : ''), time: v.date })), ...udb('alerts', []).filter((a) => !a.resolved)],
  resolveAlert: async (id) => { if (String(id).startsWith('vax-')) usave('vax', udb('vax', []).map((v) => ('vax-' + v.id === id ? { ...v, status: 'administered', administeredAt: today() } : v))); return {} },
}
export const api = LIVE ? { ...mock, ...live } : mock
