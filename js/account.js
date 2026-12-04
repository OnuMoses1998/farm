import { $, requireAuth, me, contactParts } from './ui.js'
requireAuth()
const m = me(), c = contactParts(m)
$('who').textContent = m.name || 'Farm owner'; $('n').value = m.name || ''; $('e').value = c.email; $('p').value = c.phone; $('t').value = 'Farm Owner'
