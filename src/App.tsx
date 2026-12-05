import { useEffect, useRef, useState } from 'react'
import { savedProfiles } from './data'
import { AppCtx, useAppState, useRoute, go } from './store'
import { Sidebar, MobileBar, StopAllDialog, DeleteBotDialog, PausedBanner, VoiceBar } from './Shell'
import Home from './screens/Home'
import Chat from './screens/Chat'
import Projects from './screens/Projects'
import Team from './screens/Team'
import ActivityScreen from './screens/Activity'
import Computer from './screens/Computer'
import Routines from './screens/Routines'
import Memory from './screens/Memory'
import Connections from './screens/Connections'
import Approvals from './screens/Approvals'
import Models from './screens/Models'
import Settings from './screens/Settings'
import Welcome from './screens/Welcome'
import { UpdateBanner } from './Updates'

const SCREENS: Record<string, (p: { route: string[] }) => React.ReactNode> = {
  home: Home, chat: Chat, projects: Projects, team: Team, activity: ActivityScreen, computer: Computer,
  routines: Routines, memory: Memory, connections: Connections, approvals: Approvals, models: Models, settings: Settings,
}

export default function App() {
  const state = useAppState()
  const route = useRoute()
  const [drawer, setDrawer] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)

  useEffect(() => { if (!localStorage.getItem('omnidot.onboarded') && route[0] !== 'welcome') go('welcome') }, [])
  useEffect(() => { setDrawer(false) }, [route.join('/')])
  useEffect(() => {
    if (!drawer) return
    const dialog = menu.current
    dialog?.showModal()
    const desktop = matchMedia('(min-width: 48rem)')
    const resize = () => { if (desktop.matches) dialog?.close() }
    desktop.addEventListener('change', resize)
    return () => { desktop.removeEventListener('change', resize); dialog?.close() }
  }, [drawer])

  const Screen = SCREENS[route[0]] ?? Home
  const notice = (savedProfiles.error || state.storageError) && (
    <p role="alert" className="bg-lemon/20 px-4 py-2 text-sm">{[savedProfiles.error, state.storageError].filter(Boolean).join(' ')}</p>
  )

  return (
    <AppCtx.Provider value={state}>
      {route[0] === 'welcome' ? <>{notice}<UpdateBanner /><Welcome /></> : <>
        <a href="#main" onClick={e => { e.preventDefault(); document.getElementById('main')?.focus() }} className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2 focus:rounded-lg">Skip to content</a>
        <div className="flex h-full flex-col">
          {notice}
          <UpdateBanner />
          <PausedBanner />
          <div className="flex min-h-0 flex-1">
            <aside className="hidden md:flex w-[284px] shrink-0 border-r border-line"><Sidebar route={route} /></aside>
            {drawer && (
              <dialog ref={menu} onClose={() => setDrawer(false)} aria-label="Menu" className="fixed inset-0 h-dvh w-screen max-h-none max-w-none bg-transparent p-0 backdrop:bg-black/30 open:flex">
                <div className="w-[86%] max-w-[320px] shadow-2xl"><Sidebar route={route} onNavigate={() => menu.current?.close()} /></div>
                <button aria-label="Close menu" className="flex-1" onClick={() => menu.current?.close()} />
              </dialog>
            )}
            <main id="main" tabIndex={-1} className="min-w-0 flex-1 bg-white">
              <Screen route={route} />
            </main>
          </div>
        </div>
        <MobileBar route={route} openMenu={() => setDrawer(true)} />
        <StopAllDialog />
        <VoiceBar />
      </>}
      {state.deletionId && <DeleteBotDialog id={state.deletionId} />}
    </AppCtx.Provider>
  )
}
