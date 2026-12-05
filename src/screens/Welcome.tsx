import { useState } from 'react'
import { ArrowLeft, Cloud, Laptop, ShieldCheck, Brain } from 'lucide-react'
import { HUES, type Hue, type Shape } from '../data'
import { useApp, go } from '../store'
import { Btn, Dot, Logo } from '../ui'

const FLOAT: { shape: Shape; hue: Hue; size: number; pos: string; delay: string }[] = [
  { shape: 'orb', hue: 'mint', size: 92, pos: 'left-[8%] top-[12%]', delay: '0s' },
  { shape: 'flower', hue: 'tangerine', size: 80, pos: 'right-[10%] top-[20%]', delay: '-2s' },
  { shape: 'pebble', hue: 'cherry', size: 86, pos: 'left-[6%] bottom-[18%]', delay: '-4s' },
  { shape: 'clover', hue: 'cobalt', size: 96, pos: 'right-[6%] bottom-[12%]', delay: '-1s' },
  { shape: 'capsule', hue: 'magenta', size: 90, pos: 'left-1/2 -bottom-6 -translate-x-1/2', delay: '-3s' },
]
const SHAPES: Shape[] = ['orb', 'squircle', 'flower', 'pebble', 'clover', 'capsule']

export default function Welcome() {
  const { assistantName, setAssistantName, setDraft, completeOnboarding } = useApp()
  const [step, setStep] = useState(0)
  const [shape, setShape] = useState<Shape>('orb')
  const [hue, setHue] = useState<Hue>('cobalt')
  const [goal, setGoal] = useState('')
  const finish = () => {
    if (!completeOnboarding()) return
    if (goal.trim()) setDraft(goal.trim())
    go(goal.trim() ? 'chat/omni' : 'home')
  }

  return (
    <div className="relative min-h-full overflow-hidden bg-[#F8F8F9] flex items-center justify-center px-6 py-16">
      {step === 0 && FLOAT.map((f, i) => <span key={i} className={`absolute ${f.pos} hidden sm:block`}><span className="block animate-float" style={{ animationDelay: f.delay }}><Dot shape={f.shape} hue={f.hue} size={f.size} /></span></span>)}

      <div className="relative w-full max-w-md text-center">
        {step > 0 && <button onClick={() => setStep(s => s - 1)} aria-label="Back" className="absolute -top-12 left-0 grid size-10 place-items-center rounded-full bg-white shadow cursor-pointer"><ArrowLeft size={18} /></button>}
        {step > 0 && <p className="mb-6 text-sm text-faint" aria-live="polite">Step {step} of 3</p>}

        {step === 0 && <>
          <div className="flex justify-center mb-6"><Logo size={48} /></div>
          <h1 className="text-[44px] leading-[1.02] font-bold tracking-[-0.035em]">OmniDot</h1>
          <p className="mt-4 text-xl text-muted leading-snug">One Dot that remembers you, and a team of helpers that finish the work.</p>
          <div className="mt-10 space-y-3">
            <Btn variant="primary" className="w-full h-13 text-base" onClick={() => setStep(1)}>Get started</Btn>
            <Btn variant="soft" className="w-full h-13 text-base" onClick={finish}>Skip for now</Btn>
          </div>
        </>}

        {step === 1 && <>
          <div className="mx-auto grid place-items-center size-36 rounded-[40px] bg-white shadow-[0_12px_40px_rgb(0_0_0/.08)]"><Dot shape={shape} hue={hue} size={100} label={assistantName} /></div>
          <h1 className="mt-8 text-3xl font-bold tracking-tight">Meet your Dot</h1>
          <p className="mt-2 text-muted">Give it a name and a look. You can change both later.</p>
          <input value={assistantName} onChange={e => setAssistantName(e.target.value.slice(0, 24))} aria-label="Dot name" className="mt-6 w-full h-12 rounded-2xl border border-line bg-white px-4 text-center text-lg font-semibold outline-none focus:border-cobalt" />
          <div className="mt-4 flex justify-center gap-1.5 flex-wrap">{SHAPES.map(s => <button key={s} aria-label={s} aria-pressed={shape === s} onClick={() => setShape(s)} className={`rounded-2xl p-1.5 cursor-pointer ${shape === s ? 'bg-white ring-2 ring-black' : 'hover:bg-white'}`}><Dot shape={s} hue={hue} size={32} blink={false} /></button>)}</div>
          <div className="mt-3 flex justify-center gap-2">{(Object.keys(HUES) as Hue[]).filter(h => h !== 'ink').map(h => <button key={h} aria-label={h} aria-pressed={hue === h} onClick={() => setHue(h)} className={`size-8 rounded-full cursor-pointer ring-offset-2 ring-offset-[#F8F8F9] ${hue === h ? 'ring-2 ring-black' : ''}`} style={{ background: HUES[h] }} />)}</div>
          <Btn variant="primary" className="mt-8 w-full h-12" disabled={!assistantName.trim()} onClick={() => setStep(2)}>Continue</Btn>
        </>}

        {step === 2 && <>
          <h1 className="text-3xl font-bold tracking-tight">Where {assistantName} works</h1>
          <ul className="mt-8 space-y-3 text-left">
            {[
              [Cloud, 'In a private cloud computer', 'Keeps working when your device is off. You can watch or take over.'],
              [ShieldCheck, 'Asks before big moves', 'Sending, buying, posting or deleting always needs your OK.'],
              [Brain, 'Remembers what helps', 'You can see, edit or delete every memory.'],
              [Laptop, 'Not on this computer', 'Local access stays off until you turn it on.'],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Cloud
              return <li key={t as string} className="flex gap-4 rounded-3xl bg-white p-4"><I size={22} className="text-cobalt shrink-0 mt-0.5" /><span><b className="font-semibold block">{t as string}</b><span className="text-sm text-muted">{d as string}</span></span></li>
            })}
          </ul>
          <Btn variant="primary" className="mt-8 w-full h-12" onClick={() => setStep(3)}>Sounds good</Btn>
        </>}

        {step === 3 && <>
          <Dot shape={shape} hue={hue} size={64} />
          <h1 className="mt-6 text-3xl font-bold tracking-tight">What’s first?</h1>
          <p className="mt-2 text-muted">Give {assistantName} a goal. Connecting apps is optional.</p>
          <textarea value={goal} onChange={e => setGoal(e.target.value)} rows={3} aria-label="First goal" placeholder="Help me plan updates for my Roblox game" className="mt-6 w-full rounded-2xl border border-line bg-white p-4 outline-none focus:border-cobalt resize-none" />
          <div className="mt-3 flex flex-wrap justify-center gap-2">{['Plan my exam week', 'Brief me every morning', 'Watch a price for me'].map(s => <button key={s} onClick={() => setGoal(s)} className="h-8 rounded-full bg-white px-3 text-[13px] border border-line hover:border-[#c9ccd3] cursor-pointer">{s}</button>)}</div>
          <Btn variant="primary" className="mt-8 w-full h-12" onClick={finish}>{goal.trim() ? 'Continue in chat' : 'Go to home'}</Btn>
        </>}
      </div>
    </div>
  )
}
