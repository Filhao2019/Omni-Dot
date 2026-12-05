import { useState } from 'react'
import { HUES, type Hue, type Shape } from '../data'
import { useApp } from '../store'
import { Btn, Dot, Page, Section, Toggle } from '../ui'
import { updates, useUpdates, updateLine, UpdateActions, DownloadProgress } from '../Updates'

const SHAPES: Shape[] = ['orb', 'squircle', 'flower', 'pebble', 'clover', 'capsule']
const TONES = ['Warm', 'Direct', 'Playful', 'Formal']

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
  const { assistantName, setAssistantName } = useApp()
  const [shape, setShape] = useState<Shape>('orb')
  const [hue, setHue] = useState<Hue>('cobalt')
  const [tone, setTone] = useState('Warm')
  const [t, setT] = useState({ proactive: true, quiet: true, voice: false, local: false, retention: true })
  const flip = (k: keyof typeof t) => (v: boolean) => setT(s => ({ ...s, [k]: v }))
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
              <div className="flex flex-wrap gap-2">{SHAPES.map(s => <button key={s} aria-label={s} aria-pressed={shape === s} onClick={() => setShape(s)} className={`rounded-2xl p-1.5 cursor-pointer ${shape === s ? 'bg-bubble ring-2 ring-black' : 'hover:bg-side'}`}><Dot shape={s} hue={hue} size={34} blink={false} /></button>)}</div>
            </fieldset>
            <fieldset><legend className="text-[13px] text-muted mb-1.5">Color</legend>
              <div className="flex flex-wrap gap-2">{(Object.keys(HUES) as Hue[]).map(h => <button key={h} aria-label={h} aria-pressed={hue === h} onClick={() => setHue(h)} className={`size-8 rounded-full cursor-pointer ring-offset-2 ${hue === h ? 'ring-2 ring-black' : ''}`} style={{ background: HUES[h] }} />)}</div>
            </fieldset>
          </div>
        </div>
      </Section>

      <Section title="Personality">
        <div className={box}>
          <Row label="Tone"><div className="flex gap-1.5 flex-wrap justify-end">{TONES.map(x => <button key={x} aria-pressed={tone === x} onClick={() => setTone(x)} className={`h-8 rounded-full px-3 text-[13px] font-medium cursor-pointer ${tone === x ? 'bg-black text-white' : 'bg-bubble'}`}>{x}</button>)}</div></Row>
          <Row label="Language"><select className={select} aria-label="Language"><option>English</option><option>Português</option><option>Español</option><option>Français</option></select></Row>
          <Row label="Progress updates" hint="How often your Dot checks in during long tasks"><select className={select} aria-label="Progress updates"><option>Only when done</option><option>Every milestone</option><option>Hourly digest</option></select></Row>
        </div>
      </Section>

      <Section title="Working on its own">
        <div className={box}>
          <Row label="Suggest next steps" hint="Watches only sources you turn on, and says why it suggests something"><Toggle on={t.proactive} onChange={flip('proactive')} label="Suggest next steps" /></Row>
          <Row label="Quiet hours" hint="10 PM to 7 AM, routine updates wait until morning"><Toggle on={t.quiet} onChange={flip('quiet')} label="Quiet hours" /></Row>
          <Row label="Daily spending limit"><select className={select} aria-label="Daily spending limit" defaultValue="$4"><option>$1</option><option>$4</option><option>$10</option><option>$25</option></select></Row>
          <Row label="Helpers at once" hint="Most specialist Dots that can work in parallel"><select className={select} aria-label="Helpers at once" defaultValue="3"><option>1</option><option>2</option><option>3</option><option>5</option></select></Row>
          <Row label="Notify me right away for" hint="Everything else is batched"><select className={select} aria-label="Notify right away"><option>Approvals and failures</option><option>Everything</option><option>Approvals only</option></select></Row>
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
          <Row label="Voice conversations" hint="Shows a notice whenever audio is being transcribed"><Toggle on={t.voice} onChange={flip('voice')} label="Voice conversations" /></Row>
          <Row label="Use this computer" hint="Off by default. You pick folders and apps first"><Toggle on={t.local} onChange={flip('local')} label="Use this computer" /></Row>
          <Row label="Delete cloud browser data after each session"><Toggle on={t.retention} onChange={flip('retention')} label="Delete browser data" /></Row>
        </div>
      </Section>
    </Page>
  )
}
