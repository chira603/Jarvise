// J.A.R.V.I.S. – plain JavaScript UI. No build step, no dependencies.
(function () {
'use strict'
const $ = (s, r = document) => r.querySelector(s)
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
const load = (k, d) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : d } catch { return d } }
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { console.warn('localStorage unavailable', e) } }

/* ---------- icons ---------- */
const P = {
  plus: 'M12 5v14M5 12h14', search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  mic: 'M12 2a3 3 0 00-3 3v7a3 3 0 006 0V5a3 3 0 00-3-3zM19 10v2a7 7 0 01-14 0v-2M12 19v3',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z', stop: 'M6 6h12v12H6z', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  refresh: 'M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5', volume: 'M11 5L6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 010 7M19 5a9 9 0 010 14',
  download: 'M12 3v12M7 10l5 5 5-5M5 21h14', settings: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  trash: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6', edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4 12.5-12.5z',
  star: 'M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z', panel: 'M3 3h18v18H3zM15 3v18',
  help: 'M12 17h.01M9.1 9a3 3 0 115.8 1c0 2-3 2-3 4M12 22a10 10 0 100-20 10 10 0 000 20z', menu: 'M3 6h18M3 12h18M3 18h18',
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z', play: 'M6 4l14 8-14 8z', bolt: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  check: 'M5 12l5 5 9-10', camera: 'M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2zM12 17a4 4 0 100-8 4 4 0 000 8z', link: 'M10 13a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 11a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1',
}
const icon = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`

function core(size, busy) {
  let ticks = ''
  for (let i = 0; i < 60; i++) ticks += `<line x1="100" y1="6" x2="100" y2="${i % 5 === 0 ? 16 : 11}" transform="rotate(${i * 6} 100 100)"/>`
  return `<div class="core ${busy ? 'busy' : ''}" style="width:${size}px;height:${size}px" aria-hidden="true"><svg viewBox="0 0 200 200">
    <g class="ring r1"><circle cx="100" cy="100" r="94"/>${ticks}</g>
    <g class="ring r2"><circle cx="100" cy="100" r="76" stroke-dasharray="60 30 10 30"/></g>
    <g class="ring r3"><circle cx="100" cy="100" r="58" stroke-dasharray="4 8"/></g>
    <circle class="halo" cx="100" cy="100" r="38"/><circle class="nucleus" cx="100" cy="100" r="22"/><circle cx="100" cy="100" r="8" fill="#e8fbff"/></svg></div>`
}

/* ---------- safe mini markdown renderer ---------- */
function inline(text, sources) {
  const stash = []
  const keep = (h) => '\u0000' + (stash.push(h) - 1) + '\u0000'
  let t = esc(text)
  t = t.replace(/`([^`]+)`/g, (m, c) => keep(`<code>${c}</code>`))
  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (m, l, u) => keep(`<a href="${u}" target="_blank" rel="noopener noreferrer">${l}</a>`))
  t = t.replace(/\[(\d{1,2})\](?!\()/g, (m, n) => {
    const s = sources && sources[Number(n) - 1]
    return s ? keep(`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(s.title || '')}">[${n}]</a>`) : m
  })
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
  return t.replace(/\u0000(\d+)\u0000/g, (m, i) => stash[i])
}
function md(src, sources) {
  const out = []
  const parts = String(src).split(/```/)
  parts.forEach((part, pi) => {
    if (pi % 2 === 1) { out.push(`<pre><code>${esc(part.replace(/^[^\n]*\n/, ''))}</code></pre>`); return }
    const lines = part.split('\n')
    let i = 0
    while (i < lines.length) {
      const ln = lines[i]
      if (!ln.trim()) { i++; continue }
      let m
      if ((m = ln.match(/^(#{1,4})\s+(.*)$/))) { out.push(`<h${m[1].length}>${inline(m[2], sources)}</h${m[1].length}>`); i++; continue }
      if (/^\s*([-*_])\1{2,}\s*$/.test(ln)) { out.push('<hr>'); i++; continue }
      if (/^\s*\|/.test(ln) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
        const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
        const head = cells(ln); i += 2
        const rows = []
        while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(cells(lines[i++]))
        out.push(`<div class="tablewrap"><table><thead><tr>${head.map((c) => `<th>${inline(c, sources)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c, sources)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)
        continue
      }
      if (/^\s*[-*+]\s+/.test(ln)) {
        const items = []
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*+]\s+/, ''))
        out.push(`<ul>${items.map((x) => `<li>${inline(x, sources)}</li>`).join('')}</ul>`); continue
      }
      if (/^\s*\d+[.)]\s+/.test(ln)) {
        const items = []
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''))
        out.push(`<ol>${items.map((x) => `<li>${inline(x, sources)}</li>`).join('')}</ol>`); continue
      }
      if (/^>\s?/.test(ln)) {
        const q = []
        while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''))
        out.push(`<blockquote>${inline(q.join(' '), sources)}</blockquote>`); continue
      }
      const para = []
      while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*[-*+]\s|\s*\d+[.)]\s|\s*\||>)/.test(lines[i])) para.push(lines[i++])
      if (!para.length) { para.push(lines[i++]) }
      out.push(`<p>${inline(para.join(' '), sources)}</p>`)
    }
  })
  return out.join('')
}

/* ---------- voice ---------- */
const LANG = { English: 'en-US', Hindi: 'hi-IN', Gujarati: 'gu-IN' }
const SR = window.SpeechRecognition || window.webkitSpeechRecognition
const canSpeak = 'speechSynthesis' in window
const plain = (t) => t.replace(/```[\s\S]*?```/g, ' code block omitted. ').replace(/\[(\d+)\]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[#*_`>|~-]+/g, ' ').replace(/\s+/g, ' ').trim()

/* ---------- state ---------- */
const MODES = [
  ['quick', 'Quick Answer', 'Fast answers for everyday questions'], ['deep', 'Deep Research', 'Detailed investigation using multiple sources'],
  ['comparison', 'Comparison', 'Compare products, companies, services or concepts'], ['latest', 'Latest Information', 'Prioritise the newest available information'],
  ['explain', 'Explain Mode', 'Simple language with examples'],
]
const SUGGESTIONS = [['deep', 'Research the latest AI technologies'], ['comparison', 'Compare two companies'], ['explain', 'Explain stock market trends'],
  ['deep', 'Analyse a business idea'], ['latest', 'Find the latest government job notifications'], ['explain', 'Explain a complicated topic']]
const ORDER = ['understand', 'search', 'read', 'analyse']
const DEFAULTS = { theme: 'dark', voiceName: '', rate: 1, style: 'detailed', language: 'English', baseUrl: Engine.DEFAULT_BASE, model: Engine.DEFAULT_MODEL, searchProvider: 'wikipedia', intro: 'on', fx: 'on' }
const S = {
  settings: { ...DEFAULTS, ...load('jarvis.settings', {}) }, keys: { ai: '', search: '', ...load('jarvis.keys', {}) },
  chats: load('jarvis.chats', []), activeId: null, view: 'chat', mode: 'quick', busy: false, panelOpen: window.innerWidth > 1100,
  voiceMode: false, interim: '', listening: false, retry: 0, manualStop: false, micDenied: false, voiceNote: '', speaking: false, paused: false, filter: '', openSrc: new Set(), abort: null, rec: null,
}
const active = () => S.chats.find((c) => c.id === S.activeId) || null
const persist = () => { save('jarvis.chats', S.chats.filter((c) => c.messages.length)); save('jarvis.settings', S.settings); save('jarvis.keys', S.keys) }
const status = () => ({ online: true, free: !S.keys.ai, model: S.keys.ai ? S.settings.model : 'Free AI', search: S.settings.searchProvider === 'tavily' && S.keys.search ? 'Tavily' : 'Wikipedia' })
const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' }
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch { return '' } }

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
}
const chatMd = (c) => `# ${c.title}\n\n` + c.messages.map((m) => {
  const src = m.sources && m.sources.length ? '\n\n**Sources**\n' + m.sources.map((s, i) => `${i + 1}. [${s.title}](${s.url})${s.date ? ' – ' + s.date : ''}`).join('\n') : ''
  return `## ${m.role === 'user' ? 'You' : 'JARVIS'}\n\n${m.content}${src}`
}).join('\n\n---\n\n')

/* ---------- rendering: chrome ---------- */
function renderChrome() {
  document.documentElement.dataset.theme = S.settings.theme
  const st = status()
  const navs = { new: ['plus', 'New Conversation'], deep: ['search', 'Deep Research'], quick: ['bolt', 'Quick Search'], saved: ['star', 'Saved Research'], voice: ['mic', 'Voice Assistant'], settings: ['settings', 'Settings'], help: ['help', 'Help & Support'] }
  document.querySelectorAll('.nav-btn[data-action]').forEach((b) => {
    const a = b.dataset.action; const [ic, label] = navs[a]
    const count = a === 'saved' ? S.chats.filter((c) => c.saved).length : 0
    b.innerHTML = icon(ic) + label + (count ? `<em>${count}</em>` : '')
    b.classList.toggle('on', (a === 'saved' && S.view === 'saved') || (a === 'settings' && S.view === 'settings') || (a === 'voice' && S.voiceMode))
  })
  $('[data-action=menu]').innerHTML = icon('menu'); $('[data-action=panel]').innerHTML = icon('panel')
  $('.topbar [data-action=settings]').innerHTML = icon('settings')
  $('#sys').innerHTML = `<div><span class="dot ${st.online ? 'ok' : 'bad'}"></span>AI connection: <b>${st.free ? 'Free AI · no key needed' : 'Your own key'}</b></div><div class="mono">Model: ${esc(st.model || '—')}</div><div class="mono">Profile: Local user</div>`
  $('#chips').innerHTML = `<span class="chip ${st.online ? 'ok' : 'bad'}"><span class="dot ${st.online ? 'ok' : 'bad'}"></span>${st.online ? 'ONLINE' : 'OFFLINE'}</span>
    <span class="chip mono hide-sm">Model ${esc(st.model || '—')}</span><span class="chip mono hide-sm">Search ${st.search}</span><span class="chip mono hide-md" id="clock"></span>`
  tick()
  const q = S.filter.toLowerCase()
  const list = S.chats.filter((c) => !q || c.title.toLowerCase().includes(q) || c.messages.some((m) => m.content.toLowerCase().includes(q)))
  $('#historyList').innerHTML = list.length ? list.map((c) => `<div class="hist ${c.id === S.activeId && S.view === 'chat' ? 'on' : ''}">
      <button class="hist-title" data-action="open" data-id="${c.id}" title="${esc(c.title)}">${c.saved ? icon('star', 12) + ' ' : ''}${esc(c.title)}</button>
      <button class="mini" data-action="rename" data-id="${c.id}" aria-label="Rename">${icon('edit', 14)}</button>
      <button class="mini" data-action="delete" data-id="${c.id}" aria-label="Delete">${icon('trash', 14)}</button></div>`).join('')
    : `<p class="muted small">${S.chats.length ? 'No matches.' : 'Your conversations will appear here.'}</p>`
  $('#intel').classList.toggle('hidden', !S.panelOpen)
  renderIntel(); renderComposer()
}
function tick() {
  const el = $('#clock'); if (!el) return
  const d = new Date(); el.textContent = d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString()
}
function lastAssistant() {
  const c = active(); if (!c) return null
  for (let i = c.messages.length - 1; i >= 0; i--) if (c.messages[i].role === 'assistant') return c.messages[i]
  return null
}
function renderIntel() {
  const c = active(), m = lastAssistant()
  $('#intel').innerHTML = `<div class="intel-in"><h3>Intelligence</h3>
    <div class="kv"><span>Status</span><b>${S.busy ? 'Processing' : 'Standing by'}</b></div>
    <div class="kv"><span>Mode</span><b>${esc(MODES.find((x) => x[0] === S.mode)[1])}</b></div>
    <div class="kv"><span>Conversation</span><b>${c ? c.messages.length + ' messages' : 'None'}</b></div>
    <h4>Search queries</h4>${m && m.queries && m.queries.length ? `<ul class="plain">${m.queries.map((q) => `<li class="mono">${esc(q)}</li>`).join('')}</ul>` : '<p class="muted small">No searches in this conversation yet.</p>'}
    <h4>Sources discovered</h4>${m && m.sources && m.sources.length ? `<ul class="plain">${m.sources.map((s, i) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">[${i + 1}] ${esc(s.title || hostOf(s.url))}</a><span class="muted small"> ${esc(hostOf(s.url))}</span></li>`).join('')}</ul>` : '<p class="muted small">None yet.</p>'}</div>`
}
function renderComposer() {
  $('#modes').innerHTML = MODES.map(([id, label, hint]) => `<button role="tab" aria-selected="${S.mode === id}" title="${esc(hint)}" class="mode ${S.mode === id ? 'on' : ''}" data-action="mode" data-mode="${id}">${label}</button>`).join('')
  const scanB = $('#scanBtn'); if (scanB) { scanB.innerHTML = icon('camera'); scanB.disabled = S.busy }
  const mic = $('#micBtn'); mic.style.display = SR ? '' : 'none'; mic.innerHTML = icon('mic'); mic.classList.toggle('live', S.listening)
  mic.setAttribute('aria-label', S.listening ? 'Stop listening' : 'Speak')
  const send = $('#sendBtn')
  send.innerHTML = icon(S.busy ? 'stop' : 'send'); send.dataset.action = S.busy ? 'stop' : 'send'; send.setAttribute('aria-label', S.busy ? 'Stop response' : 'Send')
  $('#composerWrap').classList.toggle('hidden', S.view === 'settings' || S.view === 'saved')
  const vb = $('#voicebar'); vb.classList.toggle('hidden', !S.voiceMode)
  if (S.voiceMode) vb.innerHTML = `<span class="dot ${S.listening ? 'ok pulse' : ''}"></span><span>${S.voiceNote ? esc(S.voiceNote) : S.listening ? 'Listening… speak now' : S.speaking ? (S.paused ? 'Speech paused' : 'JARVIS is speaking…') : 'Voice assistant ready. Press the microphone to talk.'}</span>` +
    (S.speaking ? (S.paused ? `<button class="mini" data-action="vresume" aria-label="Resume">${icon('play', 14)}</button>` : `<button class="mini" data-action="vpause" aria-label="Pause">${icon('pause', 14)}</button>`) + `<button class="mini" data-action="vstop" aria-label="Stop voice">${icon('stop', 14)}</button>` : '')
  renderVoiceStage()
}

/* ---------- voice stage: JARVIS animation shown in audio mode ---------- */
function renderVoiceStage() {
  let st = $('#vstage')
  if (!S.voiceMode) { if (st) st.remove(); return }
  if (!st) {
    st = document.createElement('div'); st.id = 'vstage'; st.className = 'vstage'; st.setAttribute('role', 'dialog'); st.setAttribute('aria-label', 'JARVIS voice mode')
    let bars = ''; for (let i = 0; i < 28; i++) bars += `<i style="animation-delay:${(i % 9) * 0.09}s"></i>`
    st.innerHTML = `<div class="vgrid" aria-hidden="true"></div>
      <div class="vtitle">J.A.R.V.I.S. <span>VOICE MODE</span></div>
      <div class="vorb"><span class="ripple"></span><span class="ripple r2"></span>${core(240, false)}</div>
      <div class="vwave" aria-hidden="true">${bars}</div>
      <div class="vstatus" id="vsStatus"></div>
      <div class="vtext" id="vsYou"></div>
      <div class="vtext ai" id="vsAi"></div>
      <div class="vbtns"><button class="round" id="vsMic" data-action="mic"></button><button class="round" id="vsStop" data-action="vstop" aria-label="Stop voice"></button><button class="btn" data-action="vexit">Exit voice mode</button></div>`
    document.body.appendChild(st)
  }
  const state = S.listening ? 'listening' : S.busy ? 'thinking' : S.speaking ? 'speaking' : 'idle'
  st.className = 'vstage ' + state
  $('#vsStatus', st).textContent = S.voiceNote || { listening: 'Listening… speak now', thinking: 'Thinking…', speaking: S.paused ? 'Paused' : 'JARVIS is speaking…', idle: 'Press the microphone to talk' }[state]
  const c = active(), msgs = c ? c.messages : []
  let you = '', ai = ''
  for (let i = msgs.length - 1; i >= 0 && !(you && ai); i--) { if (msgs[i].role === 'user' && !you) you = msgs[i].content; if (msgs[i].role === 'assistant' && !ai) ai = msgs[i].content }
  if (S.listening && S.interim) you = S.interim
  if (S.listening) ai = ''
  const clip = (t, n) => (t.length > n ? '…' + t.slice(t.length - n) : t)
  $('#vsYou', st).textContent = you ? 'You: ' + clip(you, 160) : ''
  $('#vsAi', st).innerHTML = ai ? `<div class="md">${md(ai.replace(/\s*\[\d{1,2}\]/g, ''), null)}</div>` : ''
  $('#vsMic', st).innerHTML = icon('mic', 22); $('#vsMic', st).classList.toggle('live', S.listening); $('#vsMic', st).setAttribute('aria-label', S.listening ? 'Stop listening' : 'Speak')
  $('#vsStop', st).innerHTML = icon('stop', 20); $('#vsStop', st).style.visibility = S.speaking ? 'visible' : 'hidden'
}

/* ---------- rendering: workspace ---------- */
function renderWorkspace() {
  const v = $('#view')
  if (S.view === 'settings') v.innerHTML = settingsHtml()
  else if (S.view === 'saved') v.innerHTML = savedHtml()
  else {
    const c = active()
    if (!c || !c.messages.length) v.innerHTML = homeHtml()
    else { renderThread(true); return }
  }
  renderComposer()
}
function homeHtml() {
  return `<section class="home">${core(230, S.busy)}<h1>${greeting()}. I am JARVIS.</h1>
    <p class="sub">Your personal AI research and intelligence assistant. How may I assist you today?</p>
    <div class="suggest">${SUGGESTIONS.map(([m, t]) => `<button class="glass sug" data-action="pick" data-mode="${m}" data-text="${esc(t)}">${esc(t)}</button>`).join('')}</div></section>`
}
function messageHtml(m, i, c, isLast) {
  if (m.role === 'user') return `<div class="msg user"><div class="bubble">${m.image ? `<img class="scan-thumb" src="${esc(m.image)}" alt="Scanned picture">` : ''}${esc(m.content)}</div></div>`
  const key = c.id + ':' + i
  const steps = (m.steps || []).map((s) => `<li class="${s.status}"><span class="tick">${s.status === 'done' ? icon('check', 12) : '<i></i>'}</span>${esc(s.label)}</li>`).join('')
  const progress = m.streaming || (m.steps && m.steps.length) ? `<ul class="progress">${steps || '<li class="active"><span class="tick"><i></i></span>Starting…</li>'}</ul>` : ''
  let h = `<div class="msg ai"><div class="avatar">${core(34, m.streaming)}</div><div class="body">${progress}`
  if (m.content) h += `<div class="md ${m.streaming ? 'cursor' : ''}">${md(m.content, m.sources)}</div>`
  if (m.error) h += `<div class="error" role="alert"><b>Request failed.</b> ${esc(m.error)}</div>`
  if (!m.streaming && (m.content || m.error)) {
    if (m.sources && m.sources.length && S.openSrc.has(key)) h += `<ol class="sources glass">${m.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title || s.url)}</a><span class="muted small"> ${esc(hostOf(s.url))}${s.date ? ' · ' + esc(s.date) : ''}</span></li>`).join('')}</ol>`
    h += `<div class="actions"><button data-action="copy" data-i="${i}">${icon('copy', 15)}Copy</button>
      ${isLast ? `<button data-action="regen" ${S.busy ? 'disabled' : ''}>${icon('refresh', 15)}Regenerate</button>` : ''}
      ${canSpeak ? `<button data-action="speak" data-i="${i}">${icon('volume', 15)}Read aloud</button>` : ''}
      ${m.sources && m.sources.length ? `<button data-action="src" data-i="${i}">${icon('link', 15)}Sources (${m.sources.length})</button>` : ''}
      <button data-action="export">${icon('download', 15)}Export</button>
      <button data-action="savechat">${icon('star', 15)}${c.saved ? 'Saved' : 'Save research'}</button>
      ${isLast ? `<button data-action="follow">${icon('plus', 15)}Follow-up</button>` : ''}</div>`
  }
  return h + '</div></div>'
}
function renderThread(forceBottom) {
  if (S.view !== 'chat') return
  const c = active(); if (!c) return
  let t = $('.thread')
  const stick = forceBottom || !t || t.scrollHeight - t.scrollTop - t.clientHeight < 140
  const top = t ? t.scrollTop : 0
  $('#view').innerHTML = `<div class="thread" role="log" aria-live="polite">${c.messages.map((m, i) => messageHtml(m, i, c, i === c.messages.length - 1)).join('')}</div>`
  t = $('.thread'); t.scrollTop = stick ? t.scrollHeight : top
  renderComposer()
}
let raf = 0
const scheduleThread = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; renderThread(); renderIntel() }) }

function savedHtml() {
  const list = S.chats.filter((c) => c.saved)
  return `<section class="page"><h2>Saved Research</h2>${list.length ? list.map((c) => `<div class="glass row"><button class="link-btn" data-action="open" data-id="${c.id}">${esc(c.title)}</button><span class="muted small">${new Date(c.updated).toLocaleString()}</span><button class="mini" data-action="export-one" data-id="${c.id}" aria-label="Export">${icon('download', 14)}</button></div>`).join('') : '<p class="muted">Nothing saved yet. Use “Save research” under any answer.</p>'}</section>`
}
const row = (label, note, body) => `<div class="srow"><label><b>${label}</b>${note ? `<span class="muted small">${note}</span>` : ''}</label><div>${body}</div></div>`
const sel = (key, opts, val) => `<select data-setting="${key}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`
function settingsHtml() {
  const s = S.settings, k = S.keys, st = status()
  const voices = canSpeak ? speechSynthesis.getVoices() : []
  const keyRow = (which, ph) => k[which]
    ? `<div class="inline"><span class="chip ok"><span class="dot ok"></span>Key saved</span><button class="btn danger" data-action="rm-${which}">Remove</button></div>`
    : `<div class="inline"><input type="password" id="key-${which}" autocomplete="off" placeholder="${ph}"><button class="btn" data-action="save-${which}">Save key</button></div>`
  return `<section class="page"><h2>Settings</h2>
  <div class="glass sgroup">
    ${row('AI API key (optional)', 'Not needed: JARVIS uses a free built-in AI by default. Add a key only if you want your own provider. Stored only in this browser.', keyRow('ai', 'sk-…'))}
    ${row('AI model', 'Used only with your own key.', `<input data-setting="model" value="${esc(s.model)}">`)}
    ${row('Provider base URL', 'Used only with your own key. Any OpenAI-compatible API (OpenAI, Groq, OpenRouter…)', `<input data-setting="baseUrl" value="${esc(s.baseUrl)}">`)}
    ${row('API status', '', `<div class="inline"><span class="chip ${st.online ? 'ok' : 'bad'}"><span class="dot ${st.online ? 'ok' : 'bad'}"></span>${st.free ? 'Free AI (no key needed)' : 'Your own key'}</span><button class="btn" data-action="test">Test connection</button><span class="muted small" id="testResult"></span></div>`)}
  </div>
  <div class="glass sgroup">
    ${row('Research provider', 'Wikipedia is free and needs no key. Tavily gives full web search but may block browser requests.', sel('searchProvider', [['wikipedia', 'Wikipedia (free, no key)'], ['tavily', 'Tavily (API key)']], s.searchProvider))}
    ${s.searchProvider === 'tavily' ? row('Tavily API key', 'Stored only in this browser.', keyRow('search', 'tvly-…')) : ''}
  </div>
  <div class="glass sgroup">
    ${row('Welcome intro', 'Animated startup with voice greeting (browsers need one tap to allow sound).', sel('intro', [['on', 'On'], ['off', 'Off']], s.intro))}
    ${row('Explosion effects', 'Blasts and a fiery colour change while JARVIS works. “Silent” keeps the visuals without sound.', sel('fx', [['on', 'On (with sound)'], ['silent', 'On (silent)'], ['off', 'Off']], s.fx || 'on'))}
    ${row('Theme', '', sel('theme', [['dark', 'Dark'], ['light', 'Light']], s.theme))}
    ${row('Language', '', sel('language', [['English', 'English'], ['Hindi', 'Hindi'], ['Gujarati', 'Gujarati']], s.language))}
    ${row('Response style', '', sel('style', [['short', 'Short'], ['detailed', 'Detailed']], s.style))}
    ${row('Voice', canSpeak ? '' : 'Speech output is not supported in this browser.', sel('voiceName', [['', 'Natural male voice (auto)'], ...voices.map((v) => [v.name, `${v.name} (${v.lang})`])], s.voiceName))}
    ${row(`Speech speed <span id="rateLabel">${Number(s.rate).toFixed(1)}×</span>`, '', `<input type="range" data-setting="rate" min="0.5" max="2" step="0.1" value="${s.rate}">`)}
  </div>
  <div class="glass sgroup">
    ${row('Chat history', `${S.chats.length} conversation(s) stored in this browser`, `<div class="inline"><button class="btn" data-action="export-all" ${S.chats.length ? '' : 'disabled'}>Export all</button><button class="btn danger" data-action="delete-all" ${S.chats.length ? '' : 'disabled'}>Delete all</button></div>`)}
  </div></section>`
}

/* ---------- speech ---------- */
let speakTok = 0
function say(text, onDone) {
  if (!canSpeak) { onDone && onDone(); return }
  const tok = ++speakTok
  S.speaking = true; S.paused = false; renderComposer()
  JarvisVoice.speak(plain(text), { lang: LANG[S.settings.language] || 'en-US', rate: Number(S.settings.rate) || 1, preferredName: S.settings.voiceName, interrupt: true, startTimeout: 5000 })
    .catch(() => {})
    .then(() => { if (tok !== speakTok) return; S.speaking = false; S.paused = false; renderComposer(); onDone && onDone() })
}
const stopSpeech = () => { speakTok++; if (canSpeak) JarvisVoice.stop(); S.speaking = false; S.paused = false; window.JarvisFX && JarvisFX.release() }

// Start listening. In voice mode the recognised sentence is sent automatically.
function startListening(auto) {
  if (!SR || S.listening || S.busy) return
  stopSpeech()
  if (!auto) { S.retry = 0; S.micDenied = false }
  S.voiceNote = ''; S.manualStop = false
  let finalText = ''
  const rec = new SR(); rec.lang = LANG[S.settings.language] || 'en-US'; rec.interimResults = true; rec.continuous = false
  rec.onresult = (e) => { let t = ''; for (const r of e.results) t += r[0].transcript; $('#input').value = t; autosize(); S.interim = t; renderVoiceStage(); if (e.results[e.results.length - 1].isFinal) finalText = t }
  rec.onend = () => {
    S.listening = false; S.rec = null; S.interim = ''
    if (finalText.trim() && S.voiceMode) { S.retry = 0; renderComposer(); send(finalText); return }
    if (S.voiceMode && auto && !S.manualStop && !S.micDenied && !S.busy && S.retry < 2) { S.retry++; renderComposer(); setTimeout(() => startListening(true), 300); return }
    if (S.voiceMode && !S.micDenied && !S.manualStop && !S.voiceNote) S.voiceNote = 'I did not hear anything. Press the microphone to talk.'
    renderComposer()
  }
  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { S.micDenied = true; S.voiceNote = 'Microphone is blocked. Allow microphone access for this page, then press the microphone.' }
    else if (e.error === 'audio-capture') { S.micDenied = true; S.voiceNote = 'No microphone found.' }
    else if (e.error === 'network') { S.voiceNote = 'Speech recognition needs an internet connection.'; S.micDenied = true }
  }
  S.rec = rec
  try { rec.start(); S.listening = true } catch { S.listening = false; S.rec = null }
  renderComposer()
}
function toggleMic() {
  if (S.listening) { S.manualStop = true; S.rec && S.rec.stop(); return }
  if (!S.voiceMode) { S.voiceMode = true; S.view = 'chat'; renderChrome() } // speaking a question = audio mode: it is sent and answered by voice
  startListening(false)
}
// Called by the intro after "TAP TO INITIALIZE": voice assistant on, microphone opens by itself.
function startVoiceAssistant() {
  if (!SR) return
  S.voiceMode = true; S.view = 'chat'; S.retry = 0; S.micDenied = false; S.voiceNote = ''
  renderChrome(); renderWorkspace(); startListening(true)
}
const relisten = () => { if (S.voiceMode && !S.busy && !S.listening) { S.retry = 0; setTimeout(() => S.voiceMode && startListening(true), 400) } }

/* ---------- camera scan ---------- */
let scanSt = null
// Saying or typing just “scan” opens the FRONT (selfie) camera.
const SCAN_CMD = /^\s*(?:(?:hey |ok |okay )?jarvis[,. ]*)?(?:please\s+)?(?:scan|selfie|scan\s+(?:me|my\s+(?:face|image|photo|picture|selfie)|face|selfie|image|photo))\s*(?:now|please)?\s*[.!?]*\s*$/i
function closeScan() {
  if (!scanSt) return
  clearInterval(scanSt.timer); scanSt.closed = true
  try { scanSt.stream && scanSt.stream.getTracks().forEach((t) => t.stop()) } catch {}
  scanSt.el.remove(); scanSt = null
}
function beep(freq, dur) {
  try {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return
    scanBeepCtx = scanBeepCtx || new A(); const o = scanBeepCtx.createOscillator(), g = scanBeepCtx.createGain()
    o.frequency.value = freq; g.gain.value = 0.05; o.connect(g).connect(scanBeepCtx.destination); o.start(); o.stop(scanBeepCtx.currentTime + dur)
  } catch {}
}
let scanBeepCtx = null
async function openScan(kind) {
  if (scanSt || S.busy) return
  kind = kind === 'selfie' ? 'selfie' : 'back'
  stopSpeech(); if (S.rec) { S.manualStop = true; try { S.rec.abort() } catch {} }
  const el = document.createElement('div'); el.className = 'scan-modal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Camera scan')
  el.innerHTML = `<div class="scan-box"><video playsinline muted autoplay class="${kind === 'selfie' ? 'mirror' : ''}"></video><img class="scan-still" alt="" hidden><div class="scan-frame"><i></i><i></i><i></i><i></i></div><div class="scan-line"></div><div class="scan-count" id="scanCount"></div></div>
    <div class="scan-msg" id="scanMsg">Requesting camera…</div><div><button class="btn" data-action="scan-cancel">Cancel</button><button class="btn scan-flip" data-action="scan-flip" data-kind="${kind}">${kind === 'selfie' ? 'Use back camera' : 'Use front camera'}</button></div>`
  document.body.appendChild(el)
  const st = scanSt = { el, stream: null, timer: 0, closed: false, kind }
  const msg = (t) => { const m = $('#scanMsg', el); if (m) m.textContent = t }
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('insecure'), { name: 'NoMediaDevices' })
    st.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: kind === 'selfie' ? 'user' : 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
  } catch (err) {
    if (st.closed) return
    msg(err.name === 'NotAllowedError' ? 'Camera permission was denied. Allow camera access for this page and try again.'
      : err.name === 'NotFoundError' ? 'No camera was found on this device.'
      : err.name === 'NoMediaDevices' ? 'The camera needs a secure page (https:// or localhost). Open the site from GitHub Pages or a local server.'
      : 'Could not open the camera: ' + (err.message || err.name))
    return
  }
  if (st.closed) { st.stream.getTracks().forEach((t) => t.stop()); return }
  const video = $('video', el); video.srcObject = st.stream
  try { await video.play() } catch {}
  if (!(video.videoWidth > 0)) await new Promise((r) => { video.addEventListener('loadeddata', r, { once: true }); setTimeout(r, 2500) })
  if (st.closed) return
  let n = 5; const count = $('#scanCount', el)
  count.textContent = n; msg(kind === 'selfie' ? 'Look at the camera. Taking your picture in 5 seconds…' : 'Hold the object steady. Taking the picture in 5 seconds…'); beep(660, 0.1)
  st.timer = setInterval(() => {
    n--
    if (n > 0) { count.textContent = n; msg(`${kind === 'selfie' ? 'Look at the camera' : 'Hold the object steady'}. Taking the picture in ${n} second${n === 1 ? '' : 's'}…`); beep(660, 0.1); return }
    clearInterval(st.timer); count.textContent = ''
    capture(st, video)
  }, 1000)
}
function capture(st, video) {
  const w = video.videoWidth, h = video.videoHeight
  if (!w || !h) { const m = $('#scanMsg', st.el); if (m) m.textContent = 'The camera did not give a picture. Close and try again.'; return }
  const shot = (max, q) => { const k = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(video, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q) }
  const dataUrl = shot(1024, 0.82), thumb = shot(480, 0.6)
  beep(1320, 0.18); st.el.classList.add('flash')
  const still = $('.scan-still', st.el); still.src = thumb; still.hidden = false; video.hidden = true
  const m = $('#scanMsg', st.el); if (m) m.textContent = 'Picture taken. Scanning…'
  try { st.stream.getTracks().forEach((t) => t.stop()) } catch {}
  setTimeout(() => { if (scanSt !== st) return; closeScan(); send(st.kind === 'selfie' ? 'Scan my selfie' : 'Scan this image', undefined, { dataUrl, thumb, kind: st.kind }) }, 700)
}

/* ---------- sending ---------- */
async function send(text, baseMessages, scan) {
  text = (text || '').trim()
  if (!text || S.busy) return
  if (!scan && !baseMessages && SCAN_CMD.test(text)) { $('#input').value = ''; autosize(); openScan('selfie'); return } // “scan” → front camera
  S.view = 'chat'; $('#input').value = ''; autosize(); stopSpeech()
  let chat = active()
  const history = baseMessages || (chat ? chat.messages : [])
  const userMsg = { role: 'user', content: text, mode: S.mode, ...(scan ? { image: scan.thumb, scanKind: scan.kind || 'back' } : {}) }
  const ai = { role: 'assistant', content: '', sources: [], steps: [], queries: [], mode: S.mode, streaming: true }
  if (!chat) { chat = { id: uid(), title: text.slice(0, 48), updated: Date.now(), saved: false, messages: [] }; S.chats.unshift(chat); S.activeId = chat.id }
  chat.messages = [...history, userMsg, ai]; chat.updated = Date.now()
  const ctrl = new AbortController(); S.abort = ctrl; S.busy = true
  renderChrome(); renderWorkspace()
  let finalText = '', fxState = 'ok'
  window.JarvisFX && JarvisFX.start()
  try {
    const onEvent = (e) => {
        if (window.JarvisFX && (e.type === 'token' || (e.type === 'replace' && e.text))) JarvisFX.token()
        if (e.type === 'step') ai.steps = [...ai.steps.filter((s) => s.id !== e.id), { id: e.id, label: e.label, status: e.status }].sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id))
        else if (e.type === 'queries') ai.queries = e.queries
        else if (e.type === 'sources') ai.sources = e.sources
        else if (e.type === 'token') { ai.content += e.text; finalText += e.text }
        else if (e.type === 'replace') { ai.content = e.text; finalText = e.text }
        scheduleThread()
    }
    if (scan) await Engine.scanImage({ settings: S.settings, keys: S.keys, kind: scan.kind, dataUrl: scan.dataUrl, signal: ctrl.signal, onEvent })
    else await Engine.runJarvis({ settings: S.settings, keys: S.keys, mode: S.mode, signal: ctrl.signal, messages: chat.messages.slice(0, -1).map(({ role, content }) => ({ role, content })), onEvent })
  } catch (err) {
    if (err.name !== 'AbortError') { ai.error = err.message || 'Something went wrong.'; fxState = 'error' } else fxState = 'abort'
  } finally {
    if (!ai.error && !ai.content.trim() && fxState === 'ok') fxState = 'error'
    const willSpeak = S.voiceMode && finalText && !ai.error && fxState === 'ok'
    window.JarvisFX && JarvisFX.finish(fxState, { hold: !!willSpeak })
    ai.streaming = false; ai.steps.forEach((s) => (s.status = 'done'))
    S.busy = false; S.abort = null; persist()
    if (raf) { cancelAnimationFrame(raf); raf = 0 }
    renderChrome(); if (S.view === 'chat') renderThread()
    if (S.voiceMode && finalText) say(finalText, () => { window.JarvisFX && JarvisFX.release(); relisten() })
    else if (S.voiceMode && ai.error) say('Sorry, I could not get an answer. Please try again.', relisten)
    else if (S.voiceMode) relisten()
  }
}

/* ---------- events ---------- */
function autosize() { const t = $('#input'); t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 160) + 'px'; }
const closeMenu = () => { $('#sidebar').classList.remove('open'); $('#scrim').style.display = 'none' }
function go(view) { S.view = view; closeMenu(); renderChrome(); renderWorkspace() }
function newChat(mode) { if (mode) S.mode = mode; S.activeId = null; S.view = 'chat'; closeMenu(); renderChrome(); renderWorkspace(); $('#input').focus() }
const chatById = (id) => S.chats.find((c) => c.id === id)

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]'); if (!el) return
  const a = el.dataset.action, id = el.dataset.id, c = active(), i = Number(el.dataset.i)
  switch (a) {
    case 'new': newChat(); break
    case 'deep': newChat('deep'); break
    case 'quick': newChat('quick'); break
    case 'saved': go('saved'); break
    case 'settings': go('settings'); break
    case 'help': alert('Help: pick a mode above the input box, type a question, and JARVIS will research it. Type or say “scan” to open the front camera and get an analysis of your selfie. No API key is needed. See README.md for details.'); break
    case 'menu': $('#sidebar').classList.add('open'); $('#scrim').style.display = 'block'; break
    case 'close-menu': closeMenu(); break
    case 'panel': S.panelOpen = !S.panelOpen; renderChrome(); break
    case 'voice':
      S.voiceMode = !S.voiceMode; S.view = 'chat'; S.voiceNote = ''
      if (S.voiceMode) say(greeting() + '. JARVIS systems are online. How may I assist you?', relisten)
      else { stopSpeech(); if (S.rec) { S.manualStop = true; try { S.rec.abort() } catch {} } }
      renderChrome(); renderWorkspace(); break
    case 'mode': S.mode = el.dataset.mode; renderComposer(); renderIntel(); break
    case 'pick': S.mode = el.dataset.mode; send(el.dataset.text); break
    case 'send': send($('#input').value); break
    case 'stop': S.abort && S.abort.abort(); break
    case 'mic': toggleMic(); break
    case 'scan': openScan('back'); break
    case 'scan-cancel': closeScan(); break
    case 'scan-flip': { const k = el.dataset.kind === 'selfie' ? 'back' : 'selfie'; closeScan(); openScan(k); break }
    case 'open': S.activeId = id; S.view = 'chat'; closeMenu(); renderChrome(); renderWorkspace(); break
    case 'rename': { const ch = chatById(id), t = prompt('Rename conversation', ch.title); if (t && t.trim()) { ch.title = t.trim(); persist(); renderChrome() } break }
    case 'delete': { const ch = chatById(id); if (confirm(`Delete “${ch.title}”?`)) { S.chats = S.chats.filter((x) => x.id !== id); if (S.activeId === id) S.activeId = null; persist(); renderChrome(); renderWorkspace() } break }
    case 'copy': navigator.clipboard.writeText(c.messages[i].content).then(() => { el.innerHTML = icon('check', 15) + 'Copied'; setTimeout(() => (el.innerHTML = icon('copy', 15) + 'Copy'), 1200) }); break
    case 'regen': {
      if (!c || S.busy) break
      const idx = c.messages.map((m) => m.role).lastIndexOf('user'); if (idx < 0) break
      { const um = c.messages[idx]; send(um.content, c.messages.slice(0, idx), um.image ? { dataUrl: um.image, thumb: um.image, kind: um.scanKind } : undefined) } break
    }
    case 'speak': say(c.messages[i].content); break
    case 'src': { const key = c.id + ':' + i; S.openSrc.has(key) ? S.openSrc.delete(key) : S.openSrc.add(key); renderThread(); break }
    case 'export': download(`${c.title}.md`, chatMd(c)); break
    case 'export-one': { const ch = chatById(id); download(`${ch.title}.md`, chatMd(ch)); break }
    case 'export-all': download('jarvis-conversations.md', S.chats.map(chatMd).join('\n\n====\n\n')); break
    case 'delete-all': if (confirm('Delete all conversations from this browser?')) { S.chats = []; S.activeId = null; persist(); renderChrome(); renderWorkspace() } break
    case 'savechat': c.saved = !c.saved; persist(); renderChrome(); renderThread(); break
    case 'follow': $('#input').focus(); break
    case 'vpause': if (canSpeak) speechSynthesis.pause(); S.paused = true; renderComposer(); break
    case 'vresume': if (canSpeak) speechSynthesis.resume(); S.paused = false; renderComposer(); break
    case 'vstop': stopSpeech(); renderComposer(); break
    case 'vexit': S.voiceMode = false; S.voiceNote = ''; stopSpeech(); if (S.rec) { S.manualStop = true; try { S.rec.abort() } catch {} S.rec = null } S.listening = false; renderChrome(); renderWorkspace(); break
    case 'save-ai': case 'save-search': {
      const w = a === 'save-ai' ? 'ai' : 'search', v = $('#key-' + w).value.trim()
      if (v) { S.keys[w] = v; persist(); renderChrome(); renderWorkspace() } break
    }
    case 'rm-ai': case 'rm-search': S.keys[a === 'rm-ai' ? 'ai' : 'search'] = ''; persist(); renderChrome(); renderWorkspace(); break
    case 'test': {
      const out = $('#testResult'); out.textContent = 'Testing…'
      const r = await Engine.testConnection({ base: S.settings.baseUrl, key: S.keys.ai })
      out.textContent = r.ok ? 'Connected ✓' : r.message; break
    }
  }
})
document.addEventListener('input', (e) => {
  const el = e.target
  if (el.id === 'filter') { S.filter = el.value; renderChrome(); return }
  if (el.id === 'input') { autosize(); return }
  if (el.dataset && el.dataset.setting) {
    const k = el.dataset.setting; S.settings[k] = k === 'rate' ? Number(el.value) : el.value
    if (k === 'rate') $('#rateLabel').textContent = Number(el.value).toFixed(1) + '×'
    persist()
    if (el.tagName === 'SELECT') { renderChrome(); if (k === 'searchProvider') renderWorkspace() }
    else if (k === 'model') renderChrome()
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && scanSt) { closeScan(); return }
  if (e.target.id === 'input' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(e.target.value) }
})
if (canSpeak) speechSynthesis.addEventListener('voiceschanged', () => { if (S.view === 'settings') { const y = $('#view .page').scrollTop; renderWorkspace(); $('#view .page').scrollTop = y } })

/* ---------- boot ---------- */
setInterval(tick, 1000)
renderChrome(); renderWorkspace()
if (window.JarvisFX) JarvisFX.onStop = () => { S.abort && S.abort.abort() }
window.JarvisApp = { startListening: startVoiceAssistant, scan: openScan }
})()
