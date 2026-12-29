import { MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { SiteFooter } from '@/components/footer/SiteFooter'
import { ClosingSection } from '@/components/footer/ClosingSection'
import { ArchitecturalHero } from '@/components/hero/ArchitecturalHero'
import { INTRO_SESSION_STORAGE_KEY } from '@/components/intro/constants'
import { IntroSequence } from '@/components/intro/IntroSequence'
import { Header } from '@/components/layout/Header'
import type { AppRoute } from '@/data/aintrixData'
import { useLenis } from '@/hooks/useLenis'
import { isSupabaseConfigured } from '@/lib/supabase'
import { Landing } from '@/pages/Landing'
import { SubPageView } from '@/pages/SubPages'

function hasCompletedIntroInSession(): boolean {
  try {
    return window.sessionStorage.getItem(INTRO_SESSION_STORAGE_KEY) === 'true'
  } catch {
    return false
  }
}

function markIntroCompletedInSession(): void {
  try {
    window.sessionStorage.setItem(INTRO_SESSION_STORAGE_KEY, 'true')
  } catch {
    // Ignore storage errors in restricted browser contexts.
  }
}

function getCurrentRoute(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  return path as AppRoute
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(getCurrentRoute)
  const [introComplete, setIntroComplete] = useState<boolean>(() => {
    // Direct deep links skip intro so content loads immediately
    if (getCurrentRoute() !== '/') return true
    return hasCompletedIntroInSession()
  })
  const [heroRevealed, setHeroRevealed] = useState<boolean>(() => introComplete)
  useLenis({ enabled: introComplete })

  useEffect(() => {
    const onPopState = () => {
      setRoute(getCurrentRoute())
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const handleRevealStart = useCallback(() => {
    setHeroRevealed(true)
  }, [])

  const handleIntroComplete = useCallback(() => {
    markIntroCompletedInSession()
    setHeroRevealed(true)
    setIntroComplete(true)
  }, [])

  const handleNavigate = useCallback((nextRoute: AppRoute, sectionId?: string) => {
    const isHomeAnchor =
      sectionId &&
      (nextRoute === '/' ||
        nextRoute === '/company' ||
        nextRoute === '/ventures' ||
        nextRoute === '/industries' ||
        nextRoute === '/venture-studio' ||
        nextRoute === '/people' ||
        nextRoute === '/partners')

    if (isHomeAnchor) {
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/')
        setRoute('/')
      }
      window.requestAnimationFrame(() => {
        const el = document.getElementById(sectionId)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' })
        }
      })
      return
    }

    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute)
      setRoute(nextRoute)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const isHomeRoute = route === '/'

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-supabase-ready={isSupabaseConfigured}
        className="relative min-h-dvh w-full overflow-x-clip bg-[#050505] text-[#FFFFFF]"
      >
        <Header
          visible={heroRevealed}
          activeRoute={route}
          onNavigate={handleNavigate}
        />

        <main aria-hidden={!heroRevealed} className="relative w-full bg-[#050505]">
          {isHomeRoute ? (
            <>
              <ArchitecturalHero
                active={heroRevealed}
                onExplore={() => handleNavigate('/company', 'philosophy')}
                onNavigate={handleNavigate}
              />
              <Landing go={handleNavigate} />
              <ClosingSection onNavigate={handleNavigate} />
            </>
          ) : (
            <SubPageView route={route} onNavigate={handleNavigate} />
          )}
        </main>

        {introComplete && <SiteFooter onNavigate={handleNavigate} />}

        {!introComplete && isHomeRoute && (
          <IntroSequence
            onRevealStart={handleRevealStart}
            onComplete={handleIntroComplete}
          />
        )}
      </div>
    </MotionConfig>
  )
}

export default App
