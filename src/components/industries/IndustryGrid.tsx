import { motion, useInView, useMotionValueEvent, useScroll } from 'framer-motion'
import { useRef, useState } from 'react'
import { ScrollFrameSequence } from '@/components/common/ScrollFrameSequence'
import { IndustryDetail } from './IndustryDetail'
import { evaluateIndustryTrack, INDUSTRY_SECTOR_CENTER_FRAMES as centers } from './industryCardTrack'
import { BRAND_CONTENT, INDUSTRIES, type AppRoute, type IndustrySpec } from '@/data/aintrixData'
import { useReducedMotion } from '@/hooks/useReducedMotion'

const frameCount = 112
const frameUrl = (index: number) =>
  `${import.meta.env.BASE_URL}assets/industry-orbit/${String(index + 1).padStart(3, '0')}.webp`

export function IndustryGrid({ onNavigate }: { onNavigate: (route: AppRoute) => void }) {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const plate = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const lastIndex = useRef(0)
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<IndustrySpec | null>(null)
  const reduced = useReducedMotion()
  const nearby = useInView(section, { margin: '100% 0px', once: true })
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })
  useMotionValueEvent(scrollYProgress, 'change', value => { progress.current = value })

  function updateFrame(value: number) {
    if (reduced) return
    const sample = evaluateIndustryTrack(value * (frameCount - 1))
    if (plate.current) {
      const { leftPct, topPct, widthPct, heightPct, rotateYDeg, opacity, scale } = sample
      Object.assign(plate.current.style, {
        left: `${leftPct + widthPct / 2}%`,
        top: `${topPct + heightPct / 2}%`,
        width: `${widthPct * 0.86}%`,
        opacity,
        transform: `translate(-50%, -50%) perspective(1000px) rotateY(${rotateYDeg}deg) scale(${scale})`,
      })
    }
    if (sample.sectorIndex !== lastIndex.current) {
      lastIndex.current = sample.sectorIndex
      setIndex(sample.sectorIndex)
    }
  }

  function jumpTo(next: number) {
    if (reduced) {
      lastIndex.current = next
      setIndex(next)
      return
    }
    if (!section.current || !stage.current) return
    const top = section.current.getBoundingClientRect().top + window.scrollY
    const distance = section.current.offsetHeight - stage.current.offsetHeight
    window.scrollTo({ top: top + distance * centers[next] / (frameCount - 1), behavior: 'smooth' })
  }

  const current = INDUSTRIES[index]
  const title = current.title.toLowerCase().replace(/\b[a-z]/g, letter => letter.toUpperCase())

  return (
    <section id="industries" ref={section} aria-labelledby="industries-heading"
      className={`relative bg-[#050505] text-white ${reduced ? '' : 'h-[420svh]'}`}>
      <div ref={stage} className={`flex flex-col overflow-hidden pt-20 pb-5 ${reduced ? 'relative min-h-svh' : 'sticky top-0 h-svh min-h-[520px]'}`}>
        <div className="aintrix-container flex items-center justify-between gap-3">
          <h2 id="industries-heading" className="font-display text-xl tracking-tight sm:text-3xl">Frontier industries</h2>
          <button type="button" onClick={() => onNavigate('/industries')}
            className="min-h-11 cursor-pointer text-sm text-neutral-300 hover:text-white">
            All briefs &#8599;
          </button>
        </div>
        <div className={`relative flex-1 [mask-image:linear-gradient(transparent,black_14%,black_86%,transparent)] ${reduced ? 'min-h-[45svh]' : ''}`}>
          {nearby && (
            <div className="absolute inset-0">
              <ScrollFrameSequence frameCount={frameCount} getFrameUrl={frameUrl} progressRef={progress}
                staticFrameIndex={27} damping={13} maxConcurrentLoads={3} portraitSafeWidthRatio={0.65}
                posterAlt="" onDampedProgress={updateFrame}>
                <div ref={plate} aria-hidden="true"
                  className="absolute top-[48%] left-[49%] w-[36%] text-center font-display leading-none font-medium tracking-[-0.04em] text-black/80"
                  style={{ transform: 'translate(-50%, -50%)', fontSize: 'clamp(20px, 5vw, 9vh)' }}>
                  {current.number}
                </div>
              </ScrollFrameSequence>
            </div>
          )}
        </div>
        <div className="aintrix-container">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <motion.button type="button" aria-label={`View ${title} brief`} aria-haspopup="dialog" onClick={() => setSelected(current)}
              className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 text-left md:w-auto">
              <motion.span key={current.slug} initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
                <span className="block font-display text-[clamp(1.35rem,3vw,3.25rem)] leading-tight tracking-tight">{title}</span>
                <span className="block text-sm text-neutral-400">{current.description}</span>
              </motion.span>
              <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border border-white/35 text-xl transition-colors group-hover:bg-white group-hover:text-black">&#8599;</span>
            </motion.button>
            <div role="group" aria-label="Select industry" className="flex w-full justify-between md:w-auto">
              {INDUSTRIES.map((item, i) => (
                <button key={item.slug} type="button" aria-label={item.title} aria-current={index === i || undefined}
                  onClick={() => jumpTo(i)}
                  className={`size-11 cursor-pointer rounded-full font-mono text-xs transition-colors ${index === i ? 'bg-white text-black' : 'text-neutral-400 hover:text-white'}`}>
                  {item.number}
                </button>
              ))}
            </div>
          </div>
          <div className="my-3 h-px bg-white/15">
            {!reduced && <motion.div className="h-full origin-left bg-white" style={{ scaleX: scrollYProgress }} />}
          </div>
          <p className="text-xs leading-relaxed text-neutral-400">{BRAND_CONTENT.industries.mandatoryDisclaimer}</p>
        </div>
      </div>
      <IndustryDetail industry={selected} onClose={() => setSelected(null)} onOpenPage={onNavigate} />
    </section>
  )
}
