import { api, setToken } from './api.js'
import { $, onSubmit, passwordToggles } from './ui.js'
passwordToggles()
onSubmit($('f'), async (v) => {
  if (!v.name.trim() || !v.contact.trim()) throw new Error('Please fill in all fields.')
  if (v.password.length < 6) throw new Error('Password must be at least 6 characters.')
  const { token, user } = await api.register(v)
  setToken(token); localStorage.setItem('pb_me', JSON.stringify(user)); location.href = '/farm'
})
