import { createContext, useContext, useEffect, useState } from 'react'
import { APPROVALS, type Approval } from './data'

export type AppState = {
  paused: boolean; setPaused: (v: boolean) => void
  stopAllOpen: boolean; setStopAllOpen: (v: boolean) => void
  voice: boolean; setVoice: (v: boolean) => void
  approvals: Approval[]; decide: (id: string) => void
  model: string; setModel: (v: string) => void
  assistantName: string; setAssistantName: (v: string) => void
}

export const AppCtx = createContext<AppState | null>(null)
export const useApp = () => useContext(AppCtx)!

export function useAppState(): AppState {
  const [paused, setPaused] = useState(false)
  const [stopAllOpen, setStopAllOpen] = useState(false)
  const [voice, setVoice] = useState(false)
  const [approvals, setApprovals] = useState(APPROVALS)
  const [model, setModel] = useState('Claude Opus 5.5')
  const [assistantName, setAssistantName] = useState(() => localStorage.getItem('omnidot.name') ?? 'Omni')
  useEffect(() => { localStorage.setItem('omnidot.name', assistantName) }, [assistantName])
  return {
    paused, setPaused, stopAllOpen, setStopAllOpen, voice, setVoice,
    approvals, decide: id => setApprovals(a => a.filter(x => x.id !== id)),
    model, setModel, assistantName, setAssistantName,
  }
}

/** Hash route like "#/chat/omni" -> ["chat", "omni"]. `?r=chat/omni` also works, for tools that own the hash. */
export function useRoute(): string[] {
  const read = () => ((location.hash.startsWith('#/') ? location.hash.slice(2) : new URLSearchParams(location.search).get('r')) || 'home').split('/')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const f = () => setRoute(read())
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return route
}
export const go = (path: string) => { location.hash = '/' + path }
