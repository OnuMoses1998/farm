import { api } from './api.js'
import { $, esc, onSubmit, requireAuth, showError } from './ui.js'
requireAuth()
api.listRoles().then((roles) => { $('role').innerHTML = '<option value="">Select role</option>' + roles.map((r) => `<option>${esc(r.name)}</option>`).join('') })
  .catch((e) => showError($('f').querySelector('.er'), e.message))
onSubmit($('f'), async (v) => {
  if (!v.name.trim() || !v.role) throw new Error('Name and role are required.')
  const permissions = [...document.querySelectorAll('[name=perm]:checked')].map((x) => x.value)
  await api.addAttendant({ name: v.name.trim(), phone: v.phone, email: v.email, role: v.role, permissions }); location.href = '/attendants'
})
