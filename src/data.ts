// Preview data for the UI. Nothing here comes from a live model or service yet.

export type Hue = 'mint' | 'tangerine' | 'cherry' | 'cobalt' | 'magenta' | 'lemon' | 'violet' | 'ink'
export type Shape = 'orb' | 'squircle' | 'flower' | 'pebble' | 'clover' | 'capsule'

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
        || !['orb', 'squircle', 'flower', 'pebble', 'clover', 'capsule'].includes(a.shape)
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

export type Thread = { id: string; title: string; agentId: string; group: string; time: string; preview: string; unread?: boolean }

export const THREADS: Thread[] = [
  { id: 'omni', title: 'Omni', agentId: 'omni', group: 'Personal', time: '', preview: 'Say hi to get started.' },
]

export type TaskState = 'queued' | 'running' | 'input' | 'approval' | 'paused' | 'failed' | 'completed' | 'cancelled'
export const STATE_LABEL: Record<TaskState, string> = {
  queued: 'Queued', running: 'Running', input: 'Needs input', approval: 'Needs approval',
  paused: 'Paused', failed: 'Failed', completed: 'Done', cancelled: 'Cancelled',
}

export type Task = { id: string; title: string; owner: string; state: TaskState; progress: number; updated: string; parent?: string; deadline?: string; budget?: string }

export const TASKS: Task[] = []

export type Goal = { id: string; title: string; next: string; due: string; progress: number; agents: string[] }
export const GOALS: Goal[] = []

export type Routine = { id: string; name: string; when: string; active: boolean; agentId: string; instruction: string; steps: { text: string; sensitive?: boolean }[]; runs: { at: string; ok: boolean }[] }
export const ROUTINES: Routine[] = []

export type Memory = { id: string; text: string; scope: 'Personal' | 'Project' | 'Agent' | 'Team'; source: string; created: string; confidence: 'High' | 'Medium' | 'Low'; sensitive?: boolean; expires?: string; usedFor?: string }
export const MEMORIES: Memory[] = [
  { id: 'm1', text: 'Prefers short answers with the key point first.', scope: 'Personal', source: 'You said this in chat · Dec 1', created: 'Dec 1', confidence: 'High', usedFor: 'Every reply' },
  { id: 'm2', text: 'Donut Clicker is built in Roblox Studio with Luau.', scope: 'Project', source: 'Project files · Nov 29', created: 'Nov 29', confidence: 'High', usedFor: 'Donut Clicker tasks' },
  { id: 'm3', text: 'Exam board covers chapters 4–6 only.', scope: 'Project', source: 'Correction from you · Dec 3', created: 'Dec 3', confidence: 'High', expires: 'Dec 20', usedFor: 'Study guide' },
  { id: 'm4', text: 'Cite page numbers when summarizing books.', scope: 'Agent', source: 'Feedback to Scout · Nov 30', created: 'Nov 30', confidence: 'Medium' },
  { id: 'm5', text: 'Home address used for deliveries.', scope: 'Personal', source: 'Settings · Nov 12', created: 'Nov 12', confidence: 'High', sensitive: true },
  { id: 'm6', text: 'Team posts releases in #game-dev on Fridays.', scope: 'Team', source: 'Team workspace · Nov 22', created: 'Nov 22', confidence: 'Medium' },
]

export type Connection = { id: string; name: string; kind: 'App' | 'Channel' | 'Tool' | 'Device'; letter: string; hue: Hue; status: 'connected' | 'error' | 'off'; account?: string; scopes: string[]; note?: string }
export const CONNECTIONS: Connection[] = [
  { id: 'github', name: 'GitHub', kind: 'App', letter: 'G', hue: 'ink', status: 'connected', account: 'donut-studio', scopes: ['Read repos', 'Read issues'] },
  { id: 'drive', name: 'Files', kind: 'App', letter: 'F', hue: 'lemon', status: 'connected', account: 'Personal drive', scopes: ['Read selected folders'] },
  { id: 'calendar', name: 'Calendar', kind: 'App', letter: 'C', hue: 'cobalt', status: 'error', account: 'Primary calendar', scopes: ['Read events'], note: 'Sign-in expired. Reconnect to resume the morning brief.' },
  { id: 'mail', name: 'Email', kind: 'App', letter: 'E', hue: 'cherry', status: 'connected', account: 'Personal inbox', scopes: ['Read', 'Draft', 'Send with approval'] },
  { id: 'notion', name: 'Notes', kind: 'App', letter: 'N', hue: 'violet', status: 'off', scopes: [] },
  { id: 'slack', name: 'Slack', kind: 'Channel', letter: 'S', hue: 'magenta', status: 'connected', account: 'Donut Studio', scopes: ['Read #game-dev', 'Post with approval'] },
  { id: 'teams', name: 'Teams', kind: 'Channel', letter: 'T', hue: 'violet', status: 'off', scopes: [] },
  { id: 'meet', name: 'Meetings', kind: 'Channel', letter: 'M', hue: 'mint', status: 'off', scopes: [], note: 'Joins only with participant notice.' },
  { id: 'mcp', name: 'MCP servers', kind: 'Tool', letter: '⌘', hue: 'ink', status: 'connected', account: '2 trusted servers', scopes: ['Tools you approve'], note: 'Tool output is treated as untrusted data.' },
  { id: 'local', name: 'This computer', kind: 'Device', letter: '⌂', hue: 'tangerine', status: 'off', scopes: [], note: 'Off by default. Pick folders and apps before connecting.' },
]

export type Approval = { id: string; agentId: string; kind: string; title: string; to: string; preview: string; cost?: string; consequence: string; expires: string; hash: string; risk: 'medium' | 'high' }
export const APPROVALS: Approval[] = []

export type Event = { id: string; agentId: string; text: string; target?: string; decision: 'allowed' | 'approved' | 'blocked' | 'asked' | 'done'; time: string; task: string }
export const EVENTS: Event[] = []

export type Model = { id: string; name: string; provider: string; providerId: ProviderId; apiModel: string }
export type ProviderId = 'anthropic' | 'openai' | 'xai' | 'google' | 'deepseek' | 'local'
export const MODELS: Model[] = [
  { id: 'opus', name: 'Claude Opus 5.5', provider: 'Anthropic', providerId: 'anthropic', apiModel: 'claude-opus-4-5' },
  { id: 'sonnet', name: 'Claude Sonnet 5.5', provider: 'Anthropic', providerId: 'anthropic', apiModel: 'claude-sonnet-4-5' },
  { id: 'haiku', name: 'Claude Haiku 5.5', provider: 'Anthropic', providerId: 'anthropic', apiModel: 'claude-haiku-4-5' },
  { id: 'gpt', name: 'GPT (latest)', provider: 'OpenAI', providerId: 'openai', apiModel: 'gpt-4o' },
  { id: 'grok', name: 'Grok (latest)', provider: 'xAI', providerId: 'xai', apiModel: 'grok-3' },
  { id: 'gemini', name: 'Gemini (latest)', provider: 'Google', providerId: 'google', apiModel: 'gemini-2.5-flash' },
  { id: 'deepseek', name: 'DeepSeek (latest)', provider: 'DeepSeek', providerId: 'deepseek', apiModel: 'deepseek-chat' },
  { id: 'llama', name: 'Llama via Ollama', provider: 'Local', providerId: 'local', apiModel: 'llama3.2' },
]

export function savedModel(key: string) {
  const name = localStorage.getItem(key)
  return MODELS.find(m => m.name === name)?.name ?? JOB_SIZES.heavy.model
}

// A fresh install has only the main assistant, and nothing is running. Bots the user creates are saved locally.
export const AGENTS: Agent[] = [
  { id: 'omni', name: 'Omni', role: 'Coordinator', shape: 'orb', hue: 'cobalt', model: savedModel('omnidot.omniModel'), tools: ['Plan', 'Delegate', 'Memory', 'Approvals'], budget: '$4.00 / day', status: 'idle', blurb: 'Your main Dot. Owns goals, splits work, and brings results back to you.' },
  ...savedProfiles.profiles,
]
export const agent = (id: string) => AGENTS.find(a => a.id === id) ?? AGENTS[0]

export const PROJECTS = [
  { id: 'donut', name: 'Donut Clicker', hue: 'tangerine' as Hue, files: 42, tasks: 5, artifacts: ['Improvement plan v3.md', 'Mechanics research.md', 'Rebirth patch.diff'], access: ['GitHub: donut-studio/donut-clicker (read)', 'Files: /Roblox/DonutClicker (read)'] },
  { id: 'bio', name: 'Biology exam', hue: 'mint' as Hue, files: 3, tasks: 1, artifacts: ['Study guide ch4–6.md'], access: ['Files: /School/Biology (read)'] },
  { id: 'home', name: 'Daily life', hue: 'cobalt' as Hue, files: 0, tasks: 2, artifacts: ['Morning brief Dec 3.md'], access: ['Calendar (read)', 'Email (draft, send with approval)'] },
]
