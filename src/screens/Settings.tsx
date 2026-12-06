import { useState } from 'react'
import { HUES, SHAPES, savedPref, type Hue } from '../data'
import { useApp, TONES, LANGUAGES } from '../store'
import { Btn, Dot, Page, Section, Toggle } from '../ui'
import { updates, useUpdates, updateLine, UpdateActions, DownloadProgress } from '../Updates'

// A setting saved on this device as `omnidot.setting.<key>`; it keeps the old value if storage is full.
function useSetting(key: string, fallback: string, allowed?: readonly string[]) {
  const [value, setValue] = useState(() => savedPref(`omnidot.setting.${key}`, fallback, allowed))
  return [value, (v: string) => { try { localStorage.setItem(`omnidot.setting.${key}`, v); setValue(v) } catch { /* not saved: the screen keeps the old value */ } }] as const
}
function SavedToggle({ k, fallback, label }: { k: string; fallback: boolean; label: string }) {
  const [v, set] = useSetting(k, fallback ? 'on' : 'off', ['on', 'off'])
  return <Toggle on={v === 'on'} onChange={on => set(on ? 'on' : 'off')} label={label} />
}
function SavedSelect({ k, label, options, fallback = options[0] }: { k: string; label: string; options: string[]; fallback?: string }) {
  const [v, set] = useSetting(k, fallback, options)
  return <select className={select} aria-label={label} value={v} onChange={e => set(e.target.value)}>{options.map(o => <option key={o}>{o}</option>)}</select>
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 px-5 py-4">
      <div><p className="font-medium text-[15px]">{label}</p>{hint && <p className="text-[13px] text-muted">{hint}</p>}</div>
      {children}
    </div>
  )
}
const box = 'divide-y divide-line rounded-3xl border border-line'
const select = 'h-9 rounded-full bg-bubble px-3 text-sm outline-none cursor-pointer'

export default function Settings() {
  const { assistantName, setAssistantName, bots, setLook, tone, setTone, language, setLanguage } = useApp()
  const { shape, hue } = bots[0]
  const u = useUpdates()

  return (
    <Page title="Settings" sub="How your Dot looks, talks, and what it’s allowed to do on its own.">
      <Section title="Your Dot">
        <div className="rounded-3xl border border-line p-5 md:p-6 flex flex-col md:flex-row gap-6">
          <div className="grid place-items-center rounded-3xl bg-side size-36 shrink-0 self-center"><Dot shape={shape} hue={hue} size={96} label={assistantName} /></div>
          <div className="flex-1 space-y-4">
            <label className="block"><span className="text-[13px] text-muted">Name</span>
              <input value={assistantName} onChange={e => setAssistantName(e.target.value.slice(0, 24))} className="mt-1 w-full h-10 rounded-xl border border-line px-3 outline-none focus:border-cobalt" /></label>
            <fieldset><legend className="text-[13px] text-muted mb-1.5">Shape</legend>
              <div className="flex flex-wrap gap-2">{SHAPES.map(s => <button key={s} aria-label={s} aria-pressed={shape === s} onClick={() => setLook({ shape: s })} className={`rounded-2xl p-1.5 cursor-pointer ${shape === s ? 'bg-bubble ring-2 ring-black' : 'hover:bg-side'}`}><Dot shape={s} hue={hue} size={34} blink={false} /></button>)}</div>
            </fieldset>
            <fieldset><legend className="text-[13px] text-muted mb-1.5">Color</legend>
              <div className="flex flex-wrap gap-2">{(Object.keys(HUES) as Hue[]).map(h => <button key={h} aria-label={h} aria-pressed={hue === h} onClick={() => setLook({ hue: h })} className={`size-8 rounded-full cursor-pointer ring-offset-2 ${hue === h ? 'ring-2 ring-black' : ''}`} style={{ background: HUES[h] }} />)}</div>
            </fieldset>
          </div>
        </div>
      </Section>

      <Section title="Personality">
        <div className={box}>
          <Row label="Tone" hint="Used in every reply"><div className="flex gap-1.5 flex-wrap justify-end">{TONES.map(x => <button key={x} aria-pressed={tone === x} onClick={() => setTone(x)} className={`h-8 rounded-full px-3 text-[13px] font-medium cursor-pointer ${tone === x ? 'bg-black text-white' : 'bg-bubble'}`}>{x}</button>)}</div></Row>
          <Row label="Language" hint="Dots reply in this language"><select className={select} aria-label="Language" value={language} onChange={e => setLanguage(e.target.value)}>{LANGUAGES.map(l => <option key={l}>{l}</option>)}</select></Row>
          <Row label="Progress updates" hint="How often your Dot checks in during long tasks"><SavedSelect k="progress" label="Progress updates" options={['Only when done', 'Every milestone', 'Hourly digest']} /></Row>
        </div>
      </Section>

      <Section title="Working on its own">
        <div className={box}>
          <Row label="Suggest next steps" hint="Watches only sources you turn on, and says why it suggests something"><SavedToggle k="proactive" fallback label="Suggest next steps" /></Row>
          <Row label="Quiet hours" hint="10 PM to 7 AM, routine updates wait until morning"><SavedToggle k="quiet" fallback label="Quiet hours" /></Row>
          <Row label="Daily spending limit"><SavedSelect k="spend" label="Daily spending limit" options={['$1', '$4', '$10', '$25']} fallback="$4" /></Row>
          <Row label="Helpers at once" hint="Most specialist Dots that can work in parallel"><SavedSelect k="helpers" label="Helpers at once" options={['1', '2', '3', '5']} fallback="3" /></Row>
          <Row label="Notify me right away for" hint="Everything else is batched"><SavedSelect k="notify" label="Notify right away" options={['Approvals and failures', 'Everything', 'Approvals only']} /></Row>
        </div>
      </Section>

      <Section title="Updates">
        {!updates || u?.status === 'unsupported' ? (
          <p className={`${box} px-5 py-4 text-sm text-muted`}>App updates are available in the installed desktop app.{u && ` This copy is version ${u.current}.`}</p>
        ) : u && (
          <div className={box}>
            <Row label="Installed version"><span className="text-sm font-medium">{u.current}</span></Row>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
              <div className="min-w-0 flex-1 basis-56">
                <p className="font-medium text-[15px]">Check for updates</p>
                <p className="text-[13px] text-muted" aria-live="polite">{updateLine(u)}</p>
                {u.status === 'downloading' && <DownloadProgress s={u} />}
              </div>
              <div className="flex flex-wrap gap-2">
                <UpdateActions s={u} />
                {/* Repeated clicks reuse the running check in the main process. */}
                <Btn size="sm" variant="outline" aria-disabled={u.status === 'checking'} onClick={() => updates!.check()}>{u.status === 'checking' ? 'Checking…' : 'Check for updates'}</Btn>
              </div>
            </div>
            {u.manual ? (
              <p className="px-5 py-4 text-[13px] text-muted">OmniDot checks for new versions when it opens, but this install can’t update itself. {u.manual}</p>
            ) : (
              <Row label="Update automatically" hint="Checks every few hours, downloads new versions in the background and installs them when you close OmniDot. Off: OmniDot still checks when it opens and waits for you.">
                <Toggle on={u.auto} onChange={v => updates!.setAuto(v)} label="Update automatically" /></Row>
            )}
            {u.error && !u.status.endsWith('-failed') && <p role="alert" className="px-5 py-3 text-sm">{u.error}</p>}
          </div>
        )}
      </Section>

      <Section title="Privacy and devices">
        <div className={box}>
          <Row label="Voice conversations" hint="Shows a notice whenever audio is being transcribed"><SavedToggle k="voice" fallback={false} label="Voice conversations" /></Row>
          <Row label="Use this computer" hint="Off by default. You pick folders and apps first"><SavedToggle k="local" fallback={false} label="Use this computer" /></Row>
          <Row label="Terminal commands" hint="Desktop app. Bots can suggest commands; each one runs only after you press Run"><SavedToggle k="terminal" fallback={false} label="Terminal commands" /></Row>
          <Row label="Delete cloud browser data after each session"><SavedToggle k="retention" fallback label="Delete browser data" /></Row>
        </div>
      </Section>
    </Page>
  )
}
