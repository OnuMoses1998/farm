import { api } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
requireAuth()
let all = []
const render = () => {
  const q = $('q').value.toLowerCase(), rows = all.filter((a) => a.name.toLowerCase().includes(q))
  $('cnt').textContent = 'All(' + all.length + ')'
  $('list').innerHTML = rows.map((a) => `<div class="relative mb-3 flex gap-3 rounded-xl border border-edge p-3"><div class="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-mint text-xl">👤</div><div class="min-w-0 pr-6">
    <div class="text-sm font-semibold">${esc(a.name)}${a.shiftLead ? '<span class="ml-1.5 rounded bg-mint px-1.5 py-0.5 text-[11px] text-brand">Shift Lead</span>' : ''}</div><div class="text-[13px] text-muted">${esc(a.role)}</div>
    <button class="mt-2 cursor-pointer rounded-full px-3.5 py-1 text-xs font-semibold ${a.active ? 'bg-mint text-brand' : 'bg-off text-muted'}" data-toggle="${a.id}">● ${a.active ? 'Active' : 'Inactive'}</button></div>
    <button class="absolute right-2 top-1.5 cursor-pointer text-lg" data-del="${a.id}" aria-label="Remove">⋮</button>${a.active ? '' : '<span class="absolute bottom-2.5 right-3 text-[11px] text-muted">Off Duty - Reassign</span>'}</div>`).join('')
    || '<p class="text-center text-sm text-muted">No attendants found</p>'
}
const load = async () => { try { all = await api.listAttendants(); render() } catch (e) { showError($('err'), e.message) } }
$('q').addEventListener('input', render)
$('shifts').addEventListener('click', () => alert('Shifts screen coming next'))
$('list').addEventListener('click', async (e) => {
  const t = e.target.closest('[data-toggle],[data-del]'); if (!t) return
  try {
    if (t.dataset.toggle) { const a = all.find((x) => String(x.id) === t.dataset.toggle); await api.updateAttendant(a.id, { active: !a.active }) }
    else { const a = all.find((x) => String(x.id) === t.dataset.del); if (!confirm('Remove ' + a.name + '?')) return; await api.removeAttendant(a.id) }
    load()
  } catch (x) { showError($('err'), x.message) }
})
load()
