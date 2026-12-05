// Smoke check: paste into the browser console on the running dev server (npm run dev).
// Visits every screen and fails if one renders empty or logs an error.
// Regression guard for effects that returned a Promise (scrollIntoView returns one in newer Chromium).
(async () => {
  const errs = []
  const oe = console.error
  console.error = (...a) => { errs.push(a.join(' ').slice(0, 200)); oe(...a) }
  addEventListener('error', e => errs.push(e.message))
  const routes = ['home', 'chat/omni', 'chat/donut', 'projects', 'team', 'activity', 'computer', 'routines', 'memory', 'connections', 'approvals', 'models', 'settings', 'welcome', 'home']
  const empty = []
  for (const r of routes) {
    location.hash = '/' + r
    await new Promise(s => setTimeout(s, 300))
    if (!document.querySelector('#root').innerText.trim()) empty.push(r)
  }
  console.error = oe
  console.assert(!empty.length && !errs.length, 'SMOKE FAIL', { empty, errs })
  if (!empty.length && !errs.length) console.log(`SMOKE OK: ${routes.length} routes, 0 errors`)
})()
