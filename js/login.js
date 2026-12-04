import { api, setToken } from './api.js'
import { $, onSubmit, passwordToggles } from './ui.js'
passwordToggles()
onSubmit($('f'), async (v) => {
  if (!v.contact.trim() || !v.password) throw new Error('Enter your email/phone and password.')
  const { token, user } = await api.login(v)
  setToken(token); localStorage.setItem('pb_me', JSON.stringify(user)); location.href = '/overview'
})
