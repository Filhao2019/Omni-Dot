import { useEffect, useState } from 'react'
import { Btn, Progress } from './ui'

// State and controls come from electron/updater.cjs through electron/preload.cjs. The browser preview has neither.
export type UpdateState = {
  current: string
  status: 'idle' | 'unsupported' | 'checking' | 'current' | 'check-failed' | 'available' | 'downloading' | 'download-failed' | 'ready'
  auto: boolean
  version: string | null
  percent: number
  error: string | null
  /** Set when this install can't replace itself (unsigned macOS, .deb, .rpm): what the user does instead. */
  manual: string | null
}
type UpdatesApi = {
  get(): Promise<UpdateState>; check(): Promise<UpdateState>; download(): Promise<UpdateState>; cancel(): Promise<UpdateState>
  install(): Promise<UpdateState>; setAuto(on: boolean): Promise<UpdateState>; onChange(cb: (s: UpdateState) => void): () => void
}
export const updates = (window as { omnidotUpdates?: UpdatesApi }).omnidotUpdates

export function useUpdates() {
  const [s, setS] = useState<UpdateState | null>(null)
  useEffect(() => {
    if (!updates) return
    let pushed = false
    const off = updates.onChange(x => { pushed = true; setS(x) })
    updates.get().then(x => { if (!pushed) setS(x) })  // a pushed state is newer than this reply
    return off
  }, [])
  return s
}

const OFFER = ['available', 'downloading', 'download-failed', 'ready']

export function updateLine(s: UpdateState) {
  return {
    idle: '',
    unsupported: '',
    checking: 'Checking for updates…',
    current: 'You’re up to date.',
    'check-failed': `Couldn’t check for updates. ${s.error ?? ''}`,
    available: `OmniDot ${s.version} is available. You have ${s.current}.${s.manual ? ` ${s.manual}` : ''}`,
    downloading: `Downloading OmniDot ${s.version}. You can keep working.`,
    'download-failed': `Couldn’t download OmniDot ${s.version}. ${s.error ?? ''} Your current version still works.`,
    ready: `OmniDot ${s.version} is ready. It installs when you close OmniDot, or restart now.`,
  }[s.status]
}

/** The one action that moves an offered update forward. The primary button stays the same element across states,
 *  so a double click on "Update now" lands on "Downloading…", not on Cancel. */
export function UpdateActions({ s }: { s: UpdateState }) {
  if (!updates || !OFFER.includes(s.status)) return null
  const api = updates
  const primary: { label: string; run?: () => Promise<UpdateState> } = {
    available: { label: s.manual ? 'Download' : 'Update now', run: api.download },  // manual: opens the release page
    downloading: { label: 'Downloading…', run: undefined },
    'download-failed': { label: 'Try again', run: api.download },
    ready: { label: 'Restart and install', run: api.install },
  }[s.status as 'available' | 'downloading' | 'download-failed' | 'ready']
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Btn size="sm" variant="primary" aria-disabled={!primary.run} className={primary.run ? '' : 'opacity-60 cursor-default'} onClick={() => primary.run?.()}>{primary.label}</Btn>
      {s.status === 'downloading' && <Btn size="sm" variant="outline" onClick={() => api.cancel()}>Cancel</Btn>}
    </div>
  )
}

// Outside the live region so screen readers are not told every percent.
export function DownloadProgress({ s }: { s: UpdateState }) {
  return <div className="mt-1.5 flex max-w-xs items-center gap-2 text-[13px] text-muted"><Progress value={s.percent} /><span>{s.percent}%</span></div>
}

export function UpdateBanner() {
  const s = useUpdates()
  if (!s || !OFFER.includes(s.status)) return null
  return (
    <section aria-labelledby="update-heading" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-cobalt/10 px-4 py-2.5 text-sm">
      <div className="min-w-0 flex-1 basis-56">
        <h2 id="update-heading" className="font-semibold">New Update</h2>
        <p className="text-muted" aria-live="polite">{updateLine(s)}</p>
        {s.status === 'downloading' && <DownloadProgress s={s} />}
      </div>
      <UpdateActions s={s} />
    </section>
  )
}
