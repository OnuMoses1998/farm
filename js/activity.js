import { api } from './api.js'
import { $, esc, requireAuth, showError } from './ui.js'
requireAuth()
api.listActivity().then((l) => { $('list').innerHTML = l.map((a) => `<div class="rowc"><span class="ico !h-11 !w-11 text-2xl">${esc(a.who)}</span><span class="flex-1 text-[13px] font-semibold">${esc(a.text)}</span>
  <span class="flex gap-1.5">${(a.icons || []).map((i) => `<span class="ico !h-8 !w-8 !text-sm">${esc(i)}</span>`).join('')}</span></div>`).join('') || '<p class="text-center text-sm text-muted">No activity yet</p>' })
  .catch((e) => showError($('err'), e.message))
