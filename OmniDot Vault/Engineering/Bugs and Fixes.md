# Bugs and fixes

## 2026-12-04 · App crashed when leaving Home
- **Symptom:** every screen after Home rendered blank; console: `destroy is not a function`.
- **Cause:** `useEffect(() => end.current?.scrollIntoView(...))` returned a value. In this Chromium `scrollIntoView` returns a Promise, so React got a Promise as the cleanup function.
- **Fix:** all effects use block bodies `useEffect(() => { ... })`, so they return nothing.
- **Guard:** `scripts/smoke-routes.js` visits every route and fails on errors or blank screens.
