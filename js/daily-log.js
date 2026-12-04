import { api, uuid, today } from './api.js'
import { $, esc, requireAuth, onSubmit, param } from './ui.js'
requireAuth()
$('date').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
api.getFarm().then((f) => { $('farm').textContent = f.name || 'Your farm' }).catch(() => {})
api.listFlocks(false).then((l) => { $('flock').innerHTML = l.map((f) => `<option value="${esc(f.id)}">${esc(f.name)}</option>`).join('') || '<option value="">No flocks yet</option>'
  const pre = param('flock'); if (pre) $('flock').value = pre }).catch(() => {})
// Offline support: logs saved offline are queued on the device and sent in one batch (/sync/batch) when back online.
// Each log has its own uuid, so a retry can never create a duplicate on the server.
const QK = 'pb_logq', queue = () => { try { return JSON.parse(localStorage.getItem(QK) || '[]') } catch { return [] } }
const status = () => { const on = navigator.onLine; $('online').textContent = on ? '● Online' : '● Offline'; $('online').className = 'badge ml-auto ' + (on ? 'bg-mint text-brand' : 'bg-amber/20 text-amber'); $('offline').classList.toggle('hidden', on) }
let sending = false
const flush = async () => { const l = queue(); if (!l.length || !navigator.onLine || sending) return
  sending = true
  try { await api.syncLogs(l); localStorage.removeItem(QK) } catch { /* try again next time */ } finally { sending = false } }
addEventListener('online', () => { status(); flush() }); addEventListener('offline', status); status(); flush()
const show = (done) => { $('f').classList.toggle('hidden', done); $('done').classList.toggle('hidden', !done) }
onSubmit($('f'), async (v) => {
  if (!v.flock) throw new Error('Add a flock first.')
  const d = { uuid: uuid(), flockId: v.flock, date: today(), eggsGood: +v.eggs || 0, eggsCracked: +v.cracked || 0, eggsSmall: +v.small || 0,
    feedKg: +v.feed || 0, waterL: +v.water || 0, mortality: +v.mortality || 0, cause: +v.mortality ? v.cause : '', note: v.note.trim() }
  let offline = !navigator.onLine
  if (!offline) { try { await api.saveLog(d) } catch (e) { if (e.network) offline = true; else throw e } }
  if (offline) localStorage.setItem(QK, JSON.stringify([...queue(), d]))
  $('doneMsg').textContent = offline ? 'Saved on this device. It will sync when you are back online.' : 'Your daily log has been saved'
  $('f').reset(); show(true)
})
$('again').addEventListener('click', () => show(false))
