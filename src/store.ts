import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { AGENTS, APPROVALS, JOB_SIZES, MODELS, TASKS, type Agent, type Approval, type Hue, type JobSize, type Shape } from './data'

export type AppState = {
  paused: boolean; setPaused: (v: boolean) => void
  stopAllOpen: boolean; setStopAllOpen: (v: boolean) => void
  voice: boolean; setVoice: (v: boolean) => void
  approvals: Approval[]; decide: (id: string) => void
  model: string; setModel: (v: string) => void
  assistantName: string; setAssistantName: (v: string) => void
  draft: string; setDraft: (text: string) => void
  bots: Agent[]; addBot: (b: NewBot) => Agent; setBotModel: (id: string, model: string) => void
  editBot: (id: string, b: NewBot) => void
  setBotPaused: (id: string, paused: boolean) => void
  removeBot: (id: string) => Promise<boolean>
  deletionId: string | null; finishDeletion: (confirmed: boolean) => void
}
export type NewBot = { name: string; job: string; size: JobSize; model?: string }

export const AppCtx = createContext<AppState | null>(null)
export const useApp = () => useContext(AppCtx)!

export function useAppState(): AppState {
  const [paused, setPaused] = useState(false)
  const [stopAllOpen, setStopAllOpen] = useState(false)
  const [voice, setVoice] = useState(false)
  const [approvals, setApprovals] = useState(APPROVALS)
  const [model, setChatModel] = useState(() => localStorage.getItem('omnidot.chatModel') ?? JOB_SIZES.heavy.model)
  const setModel = (name: string) => {
    localStorage.setItem('omnidot.chatModel', name)
    setChatModel(name)
  }
  const [draft, setDraft] = useState('')
  const [deletionId, setDeletionId] = useState<string | null>(null)
  const pending = useRef<{ id: string; resolve: (deleted: boolean) => void } | null>(null)
  const [assistantName, setAssistantName] = useState(() => localStorage.getItem('omnidot.name') ?? 'Omni')
  useEffect(() => { localStorage.setItem('omnidot.name', assistantName) }, [assistantName])
  const [bots, setBots] = useState(AGENTS)
  const savedBots = useRef(localStorage.getItem('omnidot.bots'))

  // shortcut: AGENTS is updated in place so agent()/AgentDot see new bots; move to a real store with the backend.
  const saveBots = (next: Agent[]) => {
    if (localStorage.getItem('omnidot.bots') !== savedBots.current) {
      throw new Error('Bots changed in another window. Reload to use the latest profiles.')
    }
    const serialized = JSON.stringify(next.slice(1))
    try { localStorage.setItem('omnidot.bots', serialized) }
    catch { throw new Error('Could not save bot changes. Check available local storage and try again.') }
    savedBots.current = serialized
    AGENTS.splice(0, AGENTS.length, ...next)
    setBots(next)
  }
  const addBot = ({ name, job, size, model }: NewBot) => {
    const n = AGENTS.length
    const shapes: Shape[] = ['flower', 'pebble', 'clover', 'squircle', 'capsule']
    const hues: Hue[] = ['lemon', 'tangerine', 'magenta', 'mint', 'violet', 'cherry']
    const bot: Agent = {
      id: `bot-${crypto.getRandomValues(new Uint32Array(3)).join('-')}`, name, role: `${JOB_SIZES[size].label} job`,
      shape: shapes[n % shapes.length], hue: hues[n % hues.length], model: model || JOB_SIZES[size].model,
      tools: [], budget: 'No budget set', status: 'idle', blurb: job,
    }
    saveBots([...AGENTS, bot])
    return bot
  }
  const specialist = (id: string) => {
    if (id === 'omni') throw new Error('Omni is the main assistant and cannot be removed or edited here.')
    const bot = AGENTS.find(a => a.id === id)
    if (!bot) throw new Error(`No bot with id ${id}`)
    return bot
  }
  const editBot = (id: string, b: NewBot) => {
    const bot = specialist(id)
    saveBots(AGENTS.map(a => a === bot ? { ...a, name: b.name, blurb: b.job, role: `${JOB_SIZES[b.size].label} job`, model: b.model ?? JOB_SIZES[b.size].model } : a))
  }
  const setBotPaused = (id: string, paused: boolean) => {
    const bot = specialist(id)
    saveBots(AGENTS.map(a => a === bot ? { ...a, status: paused ? 'paused' : 'idle' } : a))
  }
  const removeBot = async (id: string) => {
    specialist(id)
    if (pending.current) throw new Error('Another deletion is awaiting confirmation.')
    return new Promise<boolean>(resolve => {
      pending.current = { id, resolve }
      setDeletionId(id)
    })
  }
  const finishDeletion = (confirmed: boolean) => {
    const request = pending.current
    if (!request) return
    if (confirmed) {
      specialist(request.id)
      saveBots(AGENTS.filter(a => a.id !== request.id))
    }
    pending.current = null
    setDeletionId(null)
    request.resolve(confirmed)
  }
  const setBotModel = (id: string, m: string) => {
    if (id === 'omni') {
      localStorage.setItem('omnidot.omniModel', m)
      AGENTS[0] = { ...AGENTS[0], model: m }
      setBots([...AGENTS])
    } else saveBots(AGENTS.map(a => a.id === id ? { ...a, model: m } : a))
  }

  // Tools an outside AI calls through the desktop app's local MCP server (electron/main.cjs). Inputs come from outside: check them.
  useEffect(() => {
    const str = (v: unknown, max: number, field: string) => {
      if (typeof v !== 'string' || !v.trim() || v.length > max) throw new Error(`${field} must be text, 1 to ${max} characters`)
      return v.trim()
    }
    const modelName = (v: unknown) => {
      if (v === undefined || v === '') return undefined
      if (!MODELS.some(m => m.name === v)) throw new Error(`model must be one of: ${MODELS.map(m => m.name).join(', ')}`)
      return v as string
    }
    const tools: Record<string, (a: Record<string, unknown>) => unknown> = {
      get_status: () => ({
        assistant: assistantName, stopped: paused,
        bots: AGENTS.map(({ id, name, blurb, model, status }) => ({ id, name, job: blurb, model, status })),
        running_tasks: TASKS.filter(t => t.state === 'running').length,
        models: MODELS.map(m => m.name), job_sizes: JOB_SIZES,
      }),
      create_bot: a => {
        const size = a.size as JobSize
        if (typeof size !== 'string' || !Object.hasOwn(JOB_SIZES, size)) throw new Error('size must be light, medium or heavy')
        const { id, name, model, status } = addBot({ name: str(a.name, 40, 'name'), job: str(a.job, 200, 'job'), size, model: modelName(a.model) })
        return { id, name, model, status }
      },
      delete_bot: async a => {
        const id = str(a.bot_id, 80, 'bot_id')
        if (!await removeBot(id)) throw new Error('Deletion cancelled. The bot was kept.')
        return { id, deleted: true }
      },
      set_bot_model: a => {
        const id = str(a.bot_id, 80, 'bot_id'), m = modelName(a.model)
        if (!m) throw new Error('model is required')
        if (!AGENTS.some(b => b.id === id)) throw new Error(`no bot with id ${id}`)
        setBotModel(id, m)
        return { id, model: m }
      },
      stop_all: () => { setPaused(true); return { stopped: true } },
    }
    ;(window as unknown as { omnidot: unknown }).omnidot = {
      call: (name: string, args: Record<string, unknown> = {}) => {
        if (!Object.hasOwn(tools, name)) throw new Error(`unknown tool ${name}`)
        if (args === null || typeof args !== 'object' || Array.isArray(args)) throw new Error('arguments must be an object')
        return tools[name](args)
      },
    }
  })

  return {
    paused, setPaused, stopAllOpen, setStopAllOpen, voice, setVoice,
    approvals, decide: id => setApprovals(a => a.filter(x => x.id !== id)),
    model, setModel, assistantName, setAssistantName,
    draft, setDraft, bots, addBot, editBot, setBotPaused, removeBot, deletionId, finishDeletion, setBotModel,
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
