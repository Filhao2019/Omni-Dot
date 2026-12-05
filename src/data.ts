// App data. Fresh installs start empty: no sample projects, memories or accounts.

export type Hue = 'mint' | 'tangerine' | 'cherry' | 'cobalt' | 'magenta' | 'lemon' | 'violet' | 'ink'
export type Shape = 'orb' | 'squircle' | 'flower' | 'pebble' | 'clover' | 'capsule'

export const SHAPES: Shape[] = ['orb', 'squircle', 'flower', 'pebble', 'clover', 'capsule']
export const HUES: Record<Hue, string> = {
  mint: '#10C483', tangerine: '#FF8A1F', cherry: '#FF3B5C', cobalt: '#2F6BFF',
  magenta: '#EE3FB0', lemon: '#FFC21A', violet: '#8B5CF6', ink: '#2A2C33',
}

export type Agent = {
  id: string; name: string; role: string; shape: Shape; hue: Hue
  model: string; tools: string[]; budget: string; status: 'working' | 'idle' | 'paused'; blurb: string
}

/** How big a bot's job is. Picks the default model: light jobs get the cheapest, fastest one. */
export type JobSize = 'light' | 'medium' | 'heavy'
export const JOB_SIZES: Record<JobSize, { label: string; examples: string; model: string }> = {
  light: { label: 'Light', examples: 'Reminders, simple checks, short replies', model: 'Claude Haiku 5.5' },
  medium: { label: 'Medium', examples: 'Research, writing, summaries', model: 'Claude Sonnet 5.5' },
  heavy: { label: 'Heavy', examples: 'Coding, planning, long multi-step work', model: 'Claude Opus 5.5' },
}

function readProfiles() {
  const raw = localStorage.getItem('omnidot.bots')
  try {
    const profiles: unknown = JSON.parse(raw ?? '[]')
    const ids = new Set(['omni'])
    if (!Array.isArray(profiles) || !profiles.every(a => {
      if (!a || !['id', 'name', 'role', 'model', 'budget', 'blurb'].every(k => typeof a[k] === 'string')
        || !a.id || ids.has(a.id) || !Object.hasOwn(HUES, a.hue)
        || !SHAPES.includes(a.shape)
        || !['working', 'idle', 'paused'].includes(a.status)
        || !Array.isArray(a.tools) || !a.tools.every((tool: unknown) => typeof tool === 'string')) return false
      ids.add(a.id)
      return true
    })) throw new Error()
    return { raw, profiles: profiles as Agent[], error: '' }
  } catch {
    return { raw, profiles: [], error: 'Saved specialist profiles could not be loaded. Changes are blocked to preserve the original data. Restore a valid copy and reload.' }
  }
}
export const savedProfiles = readProfiles()

/** A saved preference, or the fallback when it is missing or not one of `allowed`. */
export function savedPref(key: string, fallback: string, allowed?: readonly string[]) {
  const v = localStorage.getItem(key)
  return v !== null && (!allowed || allowed.includes(v)) ? v : fallback
}

// One chat per Dot: Omni plus every specialist.
export type Thread = { id: string; title: string; group: string; preview: string }
export const threadsFor = (bots: Agent[], omniName: string): Thread[] =>
  bots.map(b => b.id === 'omni'
    ? { id: b.id, title: omniName, group: 'Personal', preview: 'Say hi to get started.' }
    : { id: b.id, title: b.name, group: 'Team', preview: b.blurb })

export type TaskState = 'queued' | 'running' | 'input' | 'approval' | 'paused' | 'failed' | 'completed' | 'cancelled'
export const STATE_LABEL: Record<TaskState, string> = {
  queued: 'Queued', running: 'Running', input: 'Needs input', approval: 'Needs approval',
  paused: 'Paused', failed: 'Failed', completed: 'Done', cancelled: 'Cancelled',
}

export type Task = { id: string; title: string; owner: string; state: TaskState; progress: number; updated: string; parent?: string; deadline?: string; budget?: string }

export const TASKS: Task[] = []

export type Goal = { id: string; title: string; next: string; due: string; progress: number; agents: string[] }
export const GOALS: Goal[] = []

/** A bot's scheduled message. `at` is the next run (ms); weekly ones move on a week after each run. */
export type Routine = { id: string; name: string; agentId: string; instruction: string; at: number; weekly: boolean; active: boolean; runs: { at: string; ok: boolean; note?: string }[] }
export function readRoutines(): Routine[] {
  try {
    const rs: unknown = JSON.parse(localStorage.getItem('omnidot.routines') ?? '[]')
    // Drops entries that are not routines; the rest keep working.
    return Array.isArray(rs) ? rs.filter(r => r && typeof r.id === 'string' && typeof r.name === 'string' && typeof r.agentId === 'string'
      && typeof r.instruction === 'string' && Number.isFinite(r.at) && typeof r.weekly === 'boolean' && typeof r.active === 'boolean' && Array.isArray(r.runs)) : []
  } catch { return [] }
}
/** Next run at or after now: a weekly routine skips the weeks that already passed (same local time, across daylight saving). */
export function nextRun(at: number, weekly: boolean, now = Date.now()) {
  const d = new Date(at)
  while (weekly && d.getTime() <= now) d.setDate(d.getDate() + 7)
  return d.getTime()
}
export function when(r: Routine) {
  const d = new Date(r.at), time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  return r.weekly ? `Every ${d.toLocaleDateString([], { weekday: 'long' })} · ${time}` : `${d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })} · ${time}`
}

export type Memory = { id: string; text: string; scope: 'Personal' | 'Project' | 'Agent' | 'Team'; source: string; created: string; confidence: 'High' | 'Medium' | 'Low'; sensitive?: boolean; expires?: string; usedFor?: string }
export const MEMORIES: Memory[] = []

export type Connection = { id: string; name: string; kind: 'App' | 'Channel' | 'Tool' | 'Device'; letter: string; hue: Hue; status: 'connected' | 'error' | 'off'; account?: string; scopes: string[]; note?: string }
// Catalog of what can be connected. Nothing is connected on a fresh install.
export const CONNECTIONS: Connection[] = [
  { id: 'github', name: 'GitHub', kind: 'App', letter: 'G', hue: 'ink', status: 'off', scopes: [] },
  { id: 'drive', name: 'Files', kind: 'App', letter: 'F', hue: 'lemon', status: 'off', scopes: [] },
  { id: 'calendar', name: 'Calendar', kind: 'App', letter: 'C', hue: 'cobalt', status: 'off', scopes: [] },
  { id: 'mail', name: 'Email', kind: 'App', letter: 'E', hue: 'cherry', status: 'off', scopes: [], note: 'Sending always needs your OK.' },
  { id: 'notion', name: 'Notes', kind: 'App', letter: 'N', hue: 'violet', status: 'off', scopes: [] },
  { id: 'slack', name: 'Slack', kind: 'Channel', letter: 'S', hue: 'magenta', status: 'off', scopes: [] },
  { id: 'teams', name: 'Teams', kind: 'Channel', letter: 'T', hue: 'violet', status: 'off', scopes: [] },
  { id: 'meet', name: 'Meetings', kind: 'Channel', letter: 'M', hue: 'mint', status: 'off', scopes: [], note: 'Joins only with participant notice.' },
  { id: 'mcp', name: 'MCP servers', kind: 'Tool', letter: '⌘', hue: 'ink', status: 'off', scopes: [], note: 'Tool output is treated as untrusted data.' },
  { id: 'local', name: 'This computer', kind: 'Device', letter: '⌂', hue: 'tangerine', status: 'off', scopes: [], note: 'Off by default. Pick folders and apps before connecting.' },
]

export type Approval = { id: string; agentId: string; kind: string; title: string; to: string; preview: string; cost?: string; consequence: string; expires: string; hash: string; risk: 'medium' | 'high' }
export const APPROVALS: Approval[] = []

export type Event = { id: string; agentId: string; text: string; target?: string; decision: 'allowed' | 'approved' | 'blocked' | 'asked' | 'done'; time: string; task: string }
export const EVENTS: Event[] = []

export type Model = { id: string; name: string; provider: string; providerId: ProviderId; apiModel: string }
export type ProviderId = 'anthropic' | 'openai' | 'xai' | 'google' | 'deepseek' | 'local'
export const MODELS: Model[] = [
  { id: 'opus', name: 'Claude Opus 5.5', provider: 'Anthropic', providerId: 'anthropic', apiModel: 'claude-opus-5-5' },
  { id: 'sonnet', name: 'Claude Sonnet 5.5', provider: 'Anthropic', providerId: 'anthropic', apiModel: 'claude-sonnet-5-5' },
  { id: 'haiku', name: 'Claude Haiku 5.5', provider: 'Anthropic', providerId: 'anthropic', apiModel: 'claude-haiku-5-5' },
  { id: 'gpt', name: 'GPT (latest)', provider: 'OpenAI', providerId: 'openai', apiModel: 'gpt-4o' },
  { id: 'grok', name: 'Grok (latest)', provider: 'xAI', providerId: 'xai', apiModel: 'grok-3' },
  { id: 'gemini', name: 'Gemini (latest)', provider: 'Google', providerId: 'google', apiModel: 'gemini-2.5-flash' },
  { id: 'deepseek', name: 'DeepSeek (latest)', provider: 'DeepSeek', providerId: 'deepseek', apiModel: 'deepseek-chat' },
  { id: 'llama', name: 'Llama via Ollama', provider: 'Local', providerId: 'local', apiModel: 'llama3.2' },
]

export function savedModel(key: string) {
  return savedPref(key, JOB_SIZES.heavy.model, MODELS.map(m => m.name))
}

// A fresh install has only the main assistant, and nothing is running. Bots the user creates are saved locally.
export const AGENTS: Agent[] = [
  // Before 1.1 chat had its own model setting; it now uses Omni's, so an old choice carries over.
  { id: 'omni', name: 'Omni', role: 'Coordinator', shape: savedPref('omnidot.shape', 'orb', SHAPES) as Shape, hue: savedPref('omnidot.hue', 'cobalt', Object.keys(HUES)) as Hue,
    model: savedModel(localStorage.getItem('omnidot.omniModel') ? 'omnidot.omniModel' : 'omnidot.chatModel'), tools: ['Plan', 'Delegate', 'Memory', 'Approvals'], budget: '$4.00 / day', status: 'idle', blurb: 'Your main Dot. Owns goals, splits work, and brings results back to you.' },
  ...savedProfiles.profiles,
]
export const agent = (id: string) => AGENTS.find(a => a.id === id) ?? AGENTS[0]

export type Project = { id: string; name: string; hue: Hue; files: number; tasks: number; artifacts: string[]; access: string[] }
export const PROJECTS: Project[] = []
