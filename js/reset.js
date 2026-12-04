import { api } from './api.js'
import { $, onSubmit, showError } from './ui.js'
onSubmit($('f'), async (v) => {
  if (!v.contact.trim()) throw new Error('Enter your email or phone number.')
  await api.forgotPassword(v)
  showError($('err'), 'Reset code sent. Check your email or phone.', true)
})
