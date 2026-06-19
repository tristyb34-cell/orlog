import { useEffect } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { useGame } from './state/store'
import { boardById } from './themes/boards'
import { LiveRegions } from './a11y/liveRegions'
import { Scene } from './components/Scene'
import { Menu } from './components/Menu'
import { Setup } from './components/Setup'
import { Game } from './components/Game'
import { Stats } from './components/Stats'

function boardVars(boardId: string): React.CSSProperties {
  const b = boardById(boardId)
  return {
    background: b.bg,
    // Theme tokens consumed throughout the UI.
    ['--accent' as string]: b.accent,
    ['--on-accent' as string]: b.onAccent,
    ['--surface' as string]: b.surface,
    ['--border' as string]: b.border,
    ['--text' as string]: b.text,
    ['--text-muted' as string]: b.textMuted,
  }
}

function App() {
  const screen = useGame((s) => s.screen)
  const prefs = useGame((s) => s.prefs)

  // Keep the theme colour-scheme on the document for form controls etc.
  useEffect(() => {
    document.documentElement.style.colorScheme = 'dark'
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative h-full w-full overflow-hidden" style={boardVars(prefs.boardId)}>
        <LiveRegions />
        <Scene />
        <div className="relative z-10 h-full w-full">
        <AnimatePresence mode="wait">
          {screen === 'menu' && <Menu key="menu" />}
          {screen === 'setup' && <Setup key="setup" />}
          {screen === 'stats' && <Stats key="stats" />}
          {screen === 'game' && <Game key="game" />}
        </AnimatePresence>
        </div>
      </div>
    </MotionConfig>
  )
}

export default App
