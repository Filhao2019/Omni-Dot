import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { AGENTS, APPROVALS, JOB_SIZES, MODELS, TASKS, nextRun, readRoutines, savedPref, savedProfiles, type Agent, type Approval, type Hue, type JobSize, type Routine, type Shape } from './data'
import { formatIpcError, useAiProviders, type ChatMessageParam } from './ai'

export type AiController = ReturnType<typeof useAiProviders>

export type AppState = {
  paused: boolean; setPaused: (v: boolean) => void
  stopAllOpen: boolean; setStopAllOpen: (v: boolean) => void
  voice: boolean; setVoice: (v: boolean) => void
  approvals: Approval[]; decide: (id: string) => void
  assistantName: string; setAssistantName: (v: string) => void
  setLook: (look: { shape?: Shape; hue?: Hue }) => void
  tone: string; setTone: (v: string) => void
  language: string; setLanguage: (v: string) => void
  usage: Usage; addUsage: (u: { input: number; output: number }) => void
  storageError: string; completeOnboarding: () => boolean
  draft: string; setDraft: (text: string) => void
  bots: Agent[]; addBot: (b: NewBot) => Promise<Agent>; setBotModel: (id: string, model: string) => Promise<void>
  editBot: (original: Agent, b: NewBot) => Promise<void>
  setBotPaused: (id: string, paused: boolean) => Promise<void>
  removeBot: (id: string) => Promise<boolean>
  deletionId: string | null; finishDeletion: (confirmed: boolean) => Promise<void>
  routines: Routine[]; changeRoutines: (change: (rs: Routine[]) => Routine[]) => boolean
  ai: AiController
}
export type NewBot = { name: string; job: string; size: JobSize; model?: string }
export type Usage = { day: string; input: number; output: number }
export const TONES = ['Warm', 'Direct', 'Playful', 'Formal']
export const LANGUAGES = ['English', 'Português', 'Español', 'Français']
export const chatKey = (threadId: string) => `omnidot.chat.${threadId}`
export type SavedMsg = { from: 'me' | 'bot'; text: string; meta?: string }
export function readChat(threadId: string): SavedMsg[] {
  try {
    const saved: SavedMsg[] = JSON.parse(localStorage.getItem(chatKey(threadId)) ?? '[]')
    return saved.filter(m => (m.from === 'me' || m.from === 'bot') && typeof m.text === 'string')
  } catch { return [] }
}
export function writeChat(threadId: string, saved: SavedMsg[]) {
  try { localStorage.setItem(chatKey(threadId), JSON.stringify(saved.slice(-200))) } catch { /* chat still works, history just isn't kept */ }
}
/** Adds a message to a saved chat from outside the Chat screen; an open Chat reloads on the event. */
function appendChat(threadId: string, msg: SavedMsg) {
  writeChat(threadId, [...readChat(threadId), msg])
  dispatchEvent(new CustomEvent('omnidot:chat', { detail: threadId }))
}
// Short and stable on purpose: it is sent with every message, and an unchanged prefix stays cached.
export function systemPromptFor(a: Agent, title: string, tone: string, language: string) {
  const job = a.id === 'omni' ? 'the user’s main assistant in OmniDot' : `a specialist in OmniDot. Your job: ${a.blurb}`
  return `You are ${title}, ${job}. Tone: ${tone.toLowerCase()}. Reply in ${language}. Lead with the answer, keep it short, skip preamble and filler. Ask before anything that sends, buys, posts or deletes.${terminalPrompt()}`
}
const terminalPrompt = () => savedPref('omnidot.setting.terminal', 'off', ['on', 'off']) !== 'on' ? '' :
  ` You can run a terminal command (${/Windows/.test(navigator.userAgent) ? 'PowerShell on Windows' : /Mac/.test(navigator.userAgent) ? 'sh on macOS' : 'sh on Linux'}) on the user's computer: put it alone in a \`\`\`run code block. It runs in their home folder only after they press Run; the output comes back in their next message.`
export const toParams = (msgs: SavedMsg[]): ChatMessageParam[] => msgs.map(m => ({ role: m.from === 'me' ? 'user' : 'assistant', content: m.text }))
const today = () => new Date().toISOString().slice(0, 10)
function readUsage(): Usage {
  try {
    const u = JSON.parse(localStorage.getItem('omnidot.usage') ?? '')
    if (u.day === today() && Number.isFinite(u.input) && Number.isFinite(u.output)) return u
  } catch { /* missing or damaged: start the day at zero */ }
  return { day: today(), input: 0, output: 0 }
}

export const AppCtx = createContext<AppState | null>(null)
export const useApp = () => useContext(AppCtx)!

function savePreference(key: string, value: string) {
  try { localStorage.setItem(key, value) }
  catch { throw new Error('Could not save your preference. Check available local storage and try again.') }
}

function withProfileLock(write: () => void): Promise<void> {
  if (navigator.locks) return navigator.locks.request('omnidot.bots', write)
  // Plain HTTP previews lack Web Locks. A readwrite transaction also excludes other writers.
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('omnidot.profile-lock', 1)
    const failed = () => reject(new Error('Could not lock specialist storage. Check browser storage permissions and try again.'))
    open.onerror = failed
    open.onupgradeneeded = () => open.result.createObjectStore('writers')
    open.onsuccess = () => {
      const db = open.result
      const transaction = db.transaction('writers', 'readwrite')
      transaction.onabort = failed
      transaction.objectStore('writers').get(0).onsuccess = () => {
        try { write(); resolve() }
        catch (error) { reject(error) }
      }
      db.close()
    }
  })
}

export function useAppState(): AppState {
  const ai = useAiProviders()
  const [paused, setPausedRaw] = useState(false)
  const setPaused = (v: boolean) => {
    setPausedRaw(v)
    if (v) void ai.abortAll()
  }
  const [stopAllOpen, setStopAllOpen] = useState(false)
  const [voice, setVoice] = useState(false)
  const [approvals, setApprovals] = useState(APPROVALS)
  const [storageError, setStorageError] = useState('')
  const persistPreference = (key: string, value: string) => {
    try {
      savePreference(key, value)
      setStorageError('')
      return true
    } catch (error) {
      setStorageError((error as Error).message)
      return false
    }
  }
  // A text preference saved on this device; the screen keeps the old value if saving fails.
  const usePref = (key: string, fallback: string, allowed?: readonly string[]) => {
    const [value, setValue] = useState(() => savedPref(key, fallback, allowed))
    return [value, (v: string) => { if (persistPreference(key, v)) setValue(v) }] as const
  }
  const [tone, setTone] = usePref('omnidot.tone', 'Warm', TONES)
  const [language, setLanguage] = usePref('omnidot.language', 'English', LANGUAGES)
  const [usage, setUsage] = useState(readUsage)
  const addUsage = ({ input, output }: { input: number; output: number }) => setUsage(prev => {
    const base = prev.day === today() ? prev : { day: today(), input: 0, output: 0 }
    const next = { ...base, input: base.input + input, output: base.output + output }
    try { localStorage.setItem('omnidot.usage', JSON.stringify(next)) } catch { /* the count is informational */ }
    return next
  })
  const [draft, setDraft] = useState('')
  const [deletionId, setDeletionId] = useState<string | null>(null)
  const pending = useRef<{ id: string; token?: string; resolve: (deleted: boolean) => void } | null>(null)
  const [assistantName, setAssistantName] = usePref('omnidot.name', 'Omni')
  const [bots, setBots] = useState(AGENTS)
  const setLook = (look: { shape?: Shape; hue?: Hue }) => {
    if (look.shape && !persistPreference('omnidot.shape', look.shape)) return
    if (look.hue && !persistPreference('omnidot.hue', look.hue)) return
    AGENTS[0] = { ...AGENTS[0], ...look }
    setBots([...AGENTS])
  }

  // shortcut: AGENTS is updated in place so agent()/AgentDot see new bots; move to a real store with the backend.
  const saveBots = (change: () => Agent[], onSaved?: () => void) => withProfileLock(() => {
    if (savedProfiles.error) throw new Error(savedProfiles.error)
    if (localStorage.getItem('omnidot.bots') !== savedProfiles.raw) {
      throw new Error('Bots changed in another window. Reload to use the latest profiles.')
    }
    const next = change()
    const serialized = JSON.stringify(next.slice(1))
    try { localStorage.setItem('omnidot.bots', serialized) }
    catch { throw new Error('Could not save bot changes. Check available local storage and try again.') }
    savedProfiles.raw = serialized
    AGENTS.splice(0, AGENTS.length, ...next)
    setBots(next)
    onSaved?.()
  })
  const addBot = async ({ name, job, size, model }: NewBot) => {
    const n = AGENTS.length
    const shapes: Shape[] = ['flower', 'pebble', 'clover', 'squircle', 'capsule']
    const hues: Hue[] = ['lemon', 'tangerine', 'magenta', 'mint', 'violet', 'cherry']
    const bot: Agent = {
      id: `bot-${crypto.getRandomValues(new Uint32Array(3)).join('-')}`, name, role: `${JOB_SIZES[size].label} job`,
      shape: shapes[n % shapes.length], hue: hues[n % hues.length], model: model || JOB_SIZES[size].model,
      tools: [], budget: 'No budget set', status: 'idle', blurb: job,
    }
    await saveBots(() => [...AGENTS, bot])
    return bot
  }
  const specialist = (id: string) => {
    if (id === 'omni') throw new Error('Omni is the main assistant and cannot be removed or edited here.')
    const bot = AGENTS.find(a => a.id === id)
    if (!bot) throw new Error(`No bot with id ${id}`)
    return bot
  }
  const editBot = (original: Agent, b: NewBot) => saveBots(() => {
    if (specialist(original.id) !== original) throw new Error('This profile changed while you were editing. Reopen Edit to use the latest version.')
    return AGENTS.map(a => a === original ? { ...a, name: b.name, blurb: b.job, role: `${JOB_SIZES[b.size].label} job`, model: b.model ?? JOB_SIZES[b.size].model } : a)
  })
  const setBotPaused = (id: string, paused: boolean) => saveBots(() => {
    const bot = specialist(id)
    return AGENTS.map(a => a === bot ? { ...a, status: paused ? 'paused' : 'idle' } : a)
  })
  const removeBot = async (id: string, token?: string) => {
    specialist(id)
    if (pending.current) throw new Error('Another deletion is awaiting confirmation.')
    return new Promise<boolean>(resolve => {
      pending.current = { id, token, resolve }
      setDeletionId(id)
    })
  }
  const finishDeletion = async (confirmed: boolean) => {
    const request = pending.current
    if (!request) return
    const settle = () => {
      if (confirmed) localStorage.removeItem(chatKey(request.id))
      pending.current = null
      setDeletionId(null)
      request.resolve(confirmed)
    }
    if (confirmed) {
      await saveBots(() => {
        if (pending.current !== request) throw new Error('This deletion request has ended.')
        specialist(request.id)
        return AGENTS.filter(a => a.id !== request.id)
      }, settle)
    } else settle()
  }
  const setBotModel = async (id: string, m: string) => {
    if (id === 'omni') {
      savePreference('omnidot.omniModel', m)
      AGENTS[0] = { ...AGENTS[0], model: m }
      setBots([...AGENTS])
    } else await saveBots(() => {
      const bot = specialist(id)
      return AGENTS.map(a => a === bot ? { ...a, model: m } : a)
    })
  }

  // Scheduled bots. The ref is the latest saved list, so the runner and the Routines screen never overwrite each other.
  const [routines, setRoutines] = useState(readRoutines)
  const routinesRef = useRef(routines)
  const changeRoutines = (change: (rs: Routine[]) => Routine[]) => {
    const next = change(routinesRef.current)
    if (!persistPreference('omnidot.routines', JSON.stringify(next))) return false
    routinesRef.current = next
    setRoutines(next)
    return true
  }
  // Sends the routine's instruction to its bot's chat; returns why it failed, or '' on success.
  const runRoutine = async (r: Routine) => {
    const bot = AGENTS.find(b => b.id === r.agentId)
    if (!bot) return 'This bot was deleted.'
    if (bot.status === 'paused') return `${bot.name} is paused.`
    if (!ai.state.desktop) return 'Scheduled bots run in the OmniDot desktop app.'
    const ask: SavedMsg = { from: 'me', text: r.instruction }
    const history = [...readChat(bot.id), ask]
    appendChat(bot.id, ask)
    try {
      const res = await ai.sendChat({ modelName: bot.model, systemPrompt: systemPromptFor(bot, bot.id === 'omni' ? assistantName : bot.name, tone, language), messages: toParams(history) })
      if (res.usage) addUsage(res.usage)
      appendChat(bot.id, { from: 'bot', text: res.reply, meta: `Scheduled: ${r.name} · ${res.providerName} · ${res.model}` })
      return ''
    } catch (err) {
      const raw = formatIpcError(err, 'Request failed.'), off = raw.match(/^[A-Z_]+:[^:]+:(.+)/)
      return off ? `${off[1]} isn’t connected. Connect it in Models.` : raw
    }
  }
  const runDue = useRef(() => {})
  runDue.current = () => {
    if (paused) return // Stop all holds schedules; due ones run after Resume.
    const now = Date.now()
    for (const r of routinesRef.current.filter(x => x.active && x.at <= now)) {
      // Move the schedule on before running, so a slow reply never starts the same run twice.
      if (!changeRoutines(rs => rs.map(x => x.id === r.id ? { ...x, at: nextRun(x.at, x.weekly, now), active: x.weekly } : x))) return
      void runRoutine(r).then(note => changeRoutines(rs => rs.map(x => x.id === r.id
        ? { ...x, runs: [{ at: new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }), ok: !note, ...(note && { note }) }, ...x.runs].slice(0, 20) } : x)))
    }
  }
  useEffect(() => {
    const t = setInterval(() => runDue.current(), 15_000)
    return () => clearInterval(t)
  }, [])
  useEffect(() => runDue.current(), [paused])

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
    const tools: Record<string, (a: Record<string, unknown>, token?: string) => unknown> = {
      get_status: () => ({
        assistant: assistantName, stopped: paused,
        ...(savedProfiles.error && { warning: savedProfiles.error }),
        bots: AGENTS.map(({ id, name, blurb, model, status }) => ({ id, name, job: blurb, model, status })),
        running_tasks: TASKS.filter(t => t.state === 'running').length,
        models: MODELS.map(m => m.name),
      }),
      create_bot: async a => {
        const size = a.size as JobSize
        if (typeof size !== 'string' || !Object.hasOwn(JOB_SIZES, size)) throw new Error('size must be light, medium or heavy')
        const { id, name, model, status } = await addBot({ name: str(a.name, 40, 'name'), job: str(a.job, 200, 'job'), size, model: modelName(a.model) })
        return { id, name, model, status }
      },
      delete_bot: async (a, token) => {
        const id = str(a.bot_id, 80, 'bot_id')
        if (!await removeBot(id, token)) throw new Error('Deletion cancelled. The bot was kept.')
        return { id, deleted: true }
      },
      set_bot_model: async a => {
        const id = str(a.bot_id, 80, 'bot_id'), m = modelName(a.model)
        if (!m) throw new Error('model is required')
        if (!AGENTS.some(b => b.id === id)) throw new Error(`no bot with id ${id}`)
        await setBotModel(id, m)
        return { id, model: m }
      },
      stop_all: () => { setPaused(true); return { stopped: true } },
    }
    ;(window as unknown as { omnidot: unknown }).omnidot = {
      cancelDeletion: (token: string) => {
        if (token && pending.current?.token === token) void finishDeletion(false)
      },
      call: (name: string, args: Record<string, unknown> = {}, token?: string) => {
        if (!Object.hasOwn(tools, name)) throw new Error(`unknown tool ${name}`)
        if (args === null || typeof args !== 'object' || Array.isArray(args)) throw new Error('arguments must be an object')
        return tools[name](args, token)
      },
    }
  })

  return {
    paused, setPaused, stopAllOpen, setStopAllOpen, voice, setVoice,
    approvals, decide: id => setApprovals(a => a.filter(x => x.id !== id)),
    assistantName, setAssistantName, setLook, tone, setTone, language, setLanguage, usage, addUsage, storageError,
    completeOnboarding: () => persistPreference('omnidot.onboarded', '1'),
    draft, setDraft, bots, addBot, editBot, setBotPaused, removeBot, deletionId, finishDeletion, setBotModel,
    routines, changeRoutines, ai,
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
