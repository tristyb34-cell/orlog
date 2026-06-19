import { useEffect, useRef } from 'react'

/**
 * Focus a screen's heading on mount so keyboard/SR users land on the new screen
 * rather than on the button they just activated. The heading must carry
 * tabIndex={-1}.
 */
export function useFocusHeading<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])
  return ref
}
