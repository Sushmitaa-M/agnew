import { motion, useScroll } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { FrontierIndustriesSection } from '@/components/industries/FrontierIndustriesSection'
import { TeamProfile } from '@/components/leadership/TeamProfile'
import { LEADERSHIP_ROLES, VENTURES, VENTURE_PATHWAYS, type AppRoute, type LeadershipRoleSpec } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { connectLanding } from '@/animations/landingMotion'
import './landing.css'

type Navigate = (route: AppRoute) => void

function Reveal({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion()
  return <motion.div initial={reduced ? false : { y: 32, opacity: 0 }}
    whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true, amount: 0.08 }}
    transition={{ duration: 0.8, ease: [0.19, 1, 0.22, 1] }}>{children}</motion.div>
}

function Label({ children }: { children: ReactNode }) {
  return <p className="ax-label">{children}</p>
}

function Arrow() {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M4 20 20 4M5 4h15v15" />
  </svg>
}

const layers = Array.from({ length: 26 }, (_, i) => i)

function Structure() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  useEffect(() => {
    const root = ref.current
    if (!root || reduced) return
    const plates = Array.from(root.querySelectorAll<SVGGElement>('[data-plate]'))
    const ring = root.querySelector('circle')
    const light = root.querySelector('linearGradient')
    let frame = 0
    let time = 0
    let x = 0, y = 0, hover = 0, scroll = 0
    let targetX = 0, targetY = 0, targetHover = 0

    function paint(now: number) {
      const ease = 1 - Math.exp(-Math.min(48, now - time) / 115)
      time = now
      const targetScroll = scrollYProgress.get() * 2 - 1
      x += (targetX - x) * ease
      y += (targetY - y) * ease
      hover += (targetHover - hover) * ease
      scroll += (targetScroll - scroll) * ease
      ring?.setAttribute('stroke-dashoffset', String(45 * scroll + 34 * x))
      light?.setAttribute('gradientTransform', `translate(${x * 0.27} 0)`)

      plates.forEach((plate, i) => {
        const level = 1 - 2 * i / (plates.length - 1)
        const distance = level - y
        const glow = hover * Math.exp(-distance * distance * 26)
        const angle = level * (scroll * 0.42 + hover * 0.22 + x * 0.39) + glow * 0.13
        const radius = 147 * (0.85 + 0.17 * Math.cos(i * 0.24)) + glow * 13
        const a = Math.cos(angle) * radius
        const b = Math.sin(angle) * radius
        const pitch = 0.38 + y * 0.055
        const height = 250 + level * (137 + 17 * scroll * scroll) + hover * 16 * Math.tanh(distance * 5)
        plate.setAttribute('transform', `translate(${250 + x * level * 12} ${height})`)
        // Project the four corners of each rotating square onto the drawing plane.
        const left = `${-a} ${-b * pitch}`
        const right = `${a} ${b * pitch}`
        const front = `${-b} ${a * pitch}`
        plate.children[0].setAttribute('d', `M${left} L${front} ${right} v5 L${-b} ${a * pitch + 5} ${-a} ${5 - b * pitch}Z`)
        plate.children[1].setAttribute('d', `M${left} L${b} ${-a * pitch} ${right} ${front}Z`)
        plate.children[1].setAttribute('fill', `hsl(210 8% ${7 + 39 * glow}%)`)
        plate.children[2].setAttribute('d', plate.children[1].getAttribute('d')!)
        plate.setAttribute('stroke-width', String(0.65 + glow * 1.05))
      })
      frame = 0
      if (Math.max(Math.abs(targetX - x), Math.abs(targetY - y), Math.abs(targetHover - hover), Math.abs(targetScroll - scroll)) > 0.001) wake()
    }

    function wake() {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    function point(event: PointerEvent) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
      targetX = (event.clientX - rect.left) / rect.width * 2 - 1
      targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 3.4))
      targetHover = 1
      wake()
    }
    function reset() {
      targetX = targetY = targetHover = 0
      wake()
    }
    function release(event: PointerEvent) {
      if (event.pointerType !== 'mouse') reset()
    }
    const off = scrollYProgress.on('change', wake)
    root.addEventListener('pointermove', point)
    root.addEventListener('pointerdown', point)
    root.addEventListener('pointerup', release)
    root.addEventListener('pointerleave', reset)
    root.addEventListener('pointercancel', reset)
    wake()
    return () => {
      off()
      cancelAnimationFrame(frame)
      root.removeEventListener('pointermove', point)
      root.removeEventListener('pointerdown', point)
      root.removeEventListener('pointerup', release)
      root.removeEventListener('pointerleave', reset)
      root.removeEventListener('pointercancel', reset)
    }
  }, [reduced, scrollYProgress])

  return <div ref={ref} className="ax-structure" aria-hidden="true">
    <svg key={String(reduced)} viewBox="0 0 500 500" fill="none" stroke="currentColor">
      <defs><linearGradient id="ax-steel">
        <stop stopColor="#17191d"/><stop offset=".42" stopColor="#a9b1bf"/>
        <stop offset=".48" stopColor="#fff"/><stop offset=".51" stopColor="#454951"/><stop offset="1" stopColor="#090909"/>
      </linearGradient></defs>
      <g opacity=".25" strokeWidth=".6">
        <circle cx="250" cy="250" r="219" strokeDasharray="2 5"/>
        <path d="M0 250H500M250 0V500M35 355 465 145M35 145 465 355"/>
      </g>
      {layers.map(i => (
        <g data-plate="" key={i} transform={`translate(250 ${390 - i * 11}) scale(${0.85 + 0.17 * Math.cos(i * 0.24)} 1)`} strokeWidth=".65">
          <path d="M-147 0 0 56 147 0V5L0 61-147 5Z" fill="url(#ax-steel)" />
          <path d="M-147 0 0-56 147 0 0 56Z" fill="#101113" />
          <path d="M-147 0 0-56 147 0 0 56Z" transform="scale(.7)" opacity=".55"/>
        </g>
      ))}
    </svg>
  </div>
}

export function Landing({ go }: { go: Navigate }) {
  const [profile, setProfile] = useState<LeadershipRoleSpec | null>(null)
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => connectLanding(root.current!), [])
  return <div className="ax" ref={root}>
    <FrontierIndustriesSection onNavigate={go} />
    <section id="philosophy" className="ax-dark">
      <div className="aintrix-container ax-split">
        <Reveal>
          <Label>02 / Our philosophy</Label>
          <h2>Ideas are the beginning.<br/><em>Execution builds the future.</em></h2>
          <p className="ax-copy">We bring designers, engineers and operators together to turn early research into businesses. AINTRIX stays involved from the first prototype through long-term ownership.</p>
          <button className="ax-link" onClick={() => go('/company')}>Inside AINTRIX <Arrow /></button>
        </Reveal>
        <Structure />
      </div>
    </section>
    <section id="ecosystem" className="aintrix-container ax-space">
      <div>
        <Label>03 / The ecosystem</Label>
        <h2>Our companies</h2>
        <div className="ax-companies">
          {VENTURES.map((v, i) => <button key={v.id} className="ax-row" onClick={() => go(v.route)}>
            <small>0{i + 1}</small><strong>{v.name}</strong><span>{v.category}</span><Arrow />
          </button>)}
        </div>
      </div>
    </section>
    <section id="venture-studio" className="ax-light">
      <div className="aintrix-container ax-space ax-split">
        <Reveal>
          <Label>04 / Venture studio</Label><h2>Build with<br/>AINTRIX.</h2>
          <p className="ax-copy">Bring a research idea, join a team or take the lead on a new company.</p>
          <button className="ax-link" onClick={() => go('/venture-studio')}>Explore the studio <Arrow /></button>
        </Reveal>
        <div className="ax-paths">
          {VENTURE_PATHWAYS.map(path => <button key={path.slug} className="ax-row" onClick={() => go(path.route)}>
            <small>{path.number}</small><span>{path.shortLabel.toLowerCase()}</span><Arrow />
          </button>)}
        </div>
      </div>
    </section>
    <section id="institutions" className="ax-partners">
      <img src="/assets/institutions-arch.jpg" loading="lazy" alt="" />
      <div className="aintrix-container ax-space">
        <Reveal>
          <Label>05 / Institutional partnerships</Label><h2>Research into<br/>practice.</h2>
          <p className="ax-copy">We work with students, faculty and industry partners to identify problems, design pilots and test ideas in the field.</p>
          <button className="ax-link" onClick={() => go('/partners')}>Partner with us <Arrow /></button>
        </Reveal>
      </div>
    </section>
    <section id="founding-team" className="aintrix-container ax-space">
      <div>
        <div className="ax-head">
          <div><Label>06 / Founding team</Label><h2>Leadership</h2></div>
          <button className="ax-link" onClick={() => go('/people')}>Our people <Arrow /></button>
        </div>
        <div className="ax-roles">
          {LEADERSHIP_ROLES.map((role, i) => <button key={role.id} aria-haspopup="dialog" onClick={() => setProfile(role)}>
            <span>{VENTURES[i].name}<Arrow /></span><p>{role.focus}</p>
          </button>)}
        </div>
      </div>
      <TeamProfile profile={profile} onClose={() => setProfile(null)} />
    </section>
  </div>
}
