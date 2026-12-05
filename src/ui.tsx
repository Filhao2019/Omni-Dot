import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { HUES, agent, STATE_LABEL, type Hue, type Shape, type TaskState } from './data'

/** Original OmniDot mascot: a colored shape with two round dot-eyes that blink. */
export function Dot({ shape = 'orb', hue = 'cobalt', size = 36, blink = true, label }: { shape?: Shape; hue?: Hue; size?: number; blink?: boolean; label?: string }) {
  const fill = HUES[hue]
  const body = {
    orb: <circle cx="24" cy="24" r="20" />,
    squircle: <rect x="5" y="5" width="38" height="38" rx="14" />,
    capsule: <rect x="3" y="11" width="42" height="26" rx="13" />,
    pebble: <path d="M24 4c6 0 9.5 4.5 13.5 11.5S45 29 42 35s-9.5 9-18 9-15-3-18-9 0-12.5 4.5-19.5S18 4 24 4z" />,
    clover: <g><circle cx="16" cy="16" r="11" /><circle cx="32" cy="16" r="11" /><circle cx="16" cy="32" r="11" /><circle cx="32" cy="32" r="11" /><rect x="14" y="14" width="20" height="20" /></g>,
    flower: <g>{[0, 60, 120, 180, 240, 300].map(a => <circle key={a} cx={24 + 12 * Math.cos(a * Math.PI / 180)} cy={24 + 12 * Math.sin(a * Math.PI / 180)} r="9" />)}<circle cx="24" cy="24" r="13" /></g>,
  }[shape]
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="shrink-0">
      <g fill={fill}>{body}</g>
      <g fill="#fff">
        <circle className={`eye ${blink ? 'animate-blink' : ''}`} cx="19" cy="22" r="3.3" />
        <circle className={`eye ${blink ? 'animate-blink' : ''}`} cx="29.5" cy="22" r="3.3" />
      </g>
    </svg>
  )
}

export function AgentDot({ id, size = 36, blink }: { id: string; size?: number; blink?: boolean }) {
  const a = agent(id)
  return <Dot shape={a.shape} hue={a.hue} size={size} blink={blink} label={a.name} />
}

export function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden className="shrink-0">
      <circle cx="11" cy="11" r="7" fill={HUES.cobalt} /><circle cx="21" cy="11" r="7" fill={HUES.tangerine} style={{ mixBlendMode: 'multiply' }} />
      <circle cx="11" cy="21" r="7" fill={HUES.mint} style={{ mixBlendMode: 'multiply' }} /><circle cx="21" cy="21" r="7" fill={HUES.magenta} style={{ mixBlendMode: 'multiply' }} />
    </svg>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'soft' | 'ghost' | 'danger' | 'outline'; size?: 'sm' | 'md' }
export function Btn({ variant = 'soft', size = 'md', className = '', ...p }: BtnProps) {
  const v = {
    primary: 'bg-black text-white hover:bg-black/85',
    soft: 'bg-bubble text-ink hover:bg-[#e4e5e8]',
    ghost: 'text-ink hover:bg-black/5',
    danger: 'bg-cherry text-white hover:bg-cherry/90',
    outline: 'border border-line bg-white text-ink hover:bg-side',
  }[variant]
  const s = size === 'sm' ? 'h-8 px-3 text-[13px]' : 'h-10 px-4 text-sm'
  return <button {...p} className={`inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${s} ${v} ${className}`} />
}

export function IconBtn({ label, children, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return <button aria-label={label} title={label} {...p} className={`grid place-items-center size-9 rounded-full text-muted hover:bg-black/5 hover:text-ink transition-colors cursor-pointer ${className}`}>{children}</button>
}

const STATE_STYLE: Record<TaskState, string> = {
  queued: 'bg-bubble text-muted', running: 'bg-cobalt/10 text-cobalt', input: 'bg-lemon/20 text-[#8a6500]',
  approval: 'bg-tangerine/12 text-[#b25600]', paused: 'bg-bubble text-muted', failed: 'bg-cherry/10 text-cherry',
  completed: 'bg-mint/12 text-[#08794f]', cancelled: 'bg-bubble text-faint line-through',
}
export function StateBadge({ state }: { state: TaskState }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STATE_STYLE[state]}`}>
      {state === 'running' && <span className="size-1.5 rounded-full bg-cobalt animate-pulse" />}
      {STATE_LABEL[state]}
    </span>
  )
}

export function Chip({ children, tone = 'plain' }: { children: ReactNode; tone?: 'plain' | 'warn' | 'good' | 'bad' | 'info' }) {
  const t = { plain: 'bg-bubble text-muted', warn: 'bg-tangerine/12 text-[#b25600]', good: 'bg-mint/12 text-[#08794f]', bad: 'bg-cherry/10 text-cherry', info: 'bg-cobalt/10 text-cobalt' }[tone]
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${t}`}>{children}</span>
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors cursor-pointer ${on ? 'bg-black' : 'bg-[#d5d7dc]'}`}>
      <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left] ${on ? 'left-[18px]' : 'left-0.5'}`} />
    </button>
  )
}

export function Progress({ value, hue = 'cobalt' }: { value: number; hue?: Hue }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-bubble overflow-hidden" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full" style={{ width: `${value}%`, background: HUES[hue] }} />
    </div>
  )
}

export function AgentStack({ ids, size = 22 }: { ids: string[]; size?: number }) {
  return <div className="flex gap-0.5">{ids.map(id => <span key={id}><AgentDot id={id} size={size} blink={false} /></span>)}</div>
}

/** Page shell for non-chat screens: title row + scrollable body. */
export function Page({ title, sub, actions, children }: { title: string; sub?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="h-full overflow-y-auto scroll-thin">
      <div className="mx-auto max-w-5xl px-5 md:px-10 pt-8 pb-28 md:pb-12">
        <header className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-[28px] leading-tight font-bold tracking-[-0.02em]">{title}</h1>
            {sub && <p className="mt-1 text-muted max-w-xl">{sub}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </header>
        {children}
      </div>
    </div>
  )
}

export function Section({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`mb-10 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[15px] font-semibold text-muted">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Empty({ shape = 'orb', hue = 'mint', title, children }: { shape?: Shape; hue?: Hue; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center py-12 px-6 rounded-3xl border border-dashed border-line">
      <Dot shape={shape} hue={hue} size={52} />
      <p className="mt-3 font-semibold">{title}</p>
      {children && <div className="mt-1 text-sm text-muted max-w-sm">{children}</div>}
    </div>
  )
}
