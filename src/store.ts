import { createContext, useContext, useEffect, useState } from 'react'
import { AGENTS, APPROVALS, JOB_SIZES, MODELS, TASKS, type Agent, type Approval, type Hue, type JobSize, type Shape } from './data'

export type AppState = {
  paused: boolean; setPaused: (v: boolean) => void
  stopAllOpen: boolean; setStopAllOpen: (v: boolean) => void
  voice: boolean; setVoice: (v: boolean) => void
  approvals: Approval[]; decide: (id: string) => void
  model: string; setModel: (v: string) => void
  assistantName: string; setAssistantName: (v: string) => void
  bots: Agent[]; addBot: (b: NewBot) => Agent; setBotModel: (id: string, model: string) => void
}
export type NewBot = { name: string; job: string; size: JobSize; model?: string }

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
  const [bots, setBots] = useState(AGENTS)

  // shortcut: AGENTS is updated in place so agent()/AgentDot see new bots; move to a real store with the backend.
  const saveBots = (next: Agent[]) => {
    AGENTS.splice(0, AGENTS.length, ...next)
    localStorage.setItem('omnidot.bots', JSON.stringify(next.slice(1)))
    setBots(next)
  }
  const addBot = ({ name, job, size, model }: NewBot) => {
    const n = AGENTS.length
    const shapes: Shape[] = ['flower', 'pebble', 'clover', 'squircle', 'capsule']
    const hues: Hue[] = ['lemon', 'tangerine', 'magenta', 'mint', 'violet', 'cherry']
    const bot: Agent = {
      id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`, name, role: `${JOB_SIZES[size].label} job`,
      shape: shapes[n % shapes.length], hue: hues[n % hues.length], model: model || JOB_SIZES[size].model,
      tools: [], budget: 'No budget set', status: 'idle', blurb: job,
    }
    saveBots([...AGENTS, bot])
    return bot
  }
  const setBotModel = (id: string, m: string) => saveBots(AGENTS.map(a => a.id === id ? { ...a, model: m } : a))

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
        if (!(size in JOB_SIZES)) throw new Error('size must be light, medium or heavy')
        const { id, name, model, status } = addBot({ name: str(a.name, 40, 'name'), job: str(a.job, 200, 'job'), size, model: modelName(a.model) })
        return { id, name, model, status }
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
        if (!tools[name]) throw new Error(`unknown tool ${name}`)
        return tools[name](args ?? {})
      },
    }
  })

  return {
    paused, setPaused, stopAllOpen, setStopAllOpen, voice, setVoice,
    approvals, decide: id => setApprovals(a => a.filter(x => x.id !== id)),
    model, setModel, assistantName, setAssistantName,
    bots, addBot, setBotModel,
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
