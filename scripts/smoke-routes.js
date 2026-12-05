// Smoke check: paste into the browser console on the running dev server (npm run dev).
// Visits every screen and fails if one renders empty or logs an error.
// Regression guard for effects that returned a Promise (scrollIntoView returns one in newer Chromium).
(async () => {
  const errs = []
  const oe = console.error
  console.error = (...a) => { errs.push(a.join(' ').slice(0, 200)); oe(...a) }
  const onError = e => errs.push(e.message)
  addEventListener('error', onError)
  const routes = ['home', 'chat/omni', 'chat/unknown', 'projects', 'team', 'activity', 'computer', 'routines', 'memory', 'connections', 'approvals', 'models', 'settings', 'welcome', 'home']
  const empty = []
  for (const r of routes) {
    location.hash = '/' + r
    await new Promise(s => setTimeout(s, 300))
    const screen = document.querySelector(r === 'welcome' ? '#root h1' : 'main h1')
    if (!screen?.textContent.trim()) empty.push(r)
  }
  console.error = oe
  removeEventListener('error', onError)
  for (const [id, message] of [['omni', 'main assistant'], ['', 'bot_id']]) {
    try {
      await window.omnidot.call('delete_bot', { bot_id: id })
      errs.push('Unexpected deletion for ' + id)
    } catch (e) {
      if (!String(e).includes(message)) errs.push(String(e))
    }
  }
  if (empty.length || errs.length) throw new Error('SMOKE FAIL ' + JSON.stringify({ empty, errs }))
  console.log(`SMOKE OK: ${routes.length} routes and protected deletion checks`)
})()
