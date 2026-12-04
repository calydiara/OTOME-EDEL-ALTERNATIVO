import { useSyncExternalStore } from 'react'
import { useGameStore } from '../store/gameStore'

/**
 * «Móvil en horizontal»: teléfono con la pantalla girada (poco alto, más ancho
 * que alto). En ese modo el juego ocupa toda la pantalla (fondos a pantalla
 * completa) y los cuadros de diálogo y los textos se ven un 30 % más grandes.
 * Tablets y ordenadores no entran (altura > 520 px).
 */
export const MOBILE_MAX_HEIGHT = 520
export const MOBILE_UI_SCALE = 1.3

export function isMobileLandscape() {
  if (typeof window === 'undefined') return false
  return window.innerWidth > window.innerHeight && window.innerHeight <= MOBILE_MAX_HEIGHT
}

/** Teléfono en vertical: la partida usa el diseño móvil. */
export function isMobilePortrait() {
  return typeof window !== 'undefined' && window.innerWidth < 700 && window.innerHeight > window.innerWidth
}
export function useMobilePortrait() {
  return useSyncExternalStore(subscribe, isMobilePortrait, () => false)
}

function subscribe(cb) {
  window.addEventListener('resize', cb)
  return () => window.removeEventListener('resize', cb)
}

export function useMobileLandscape() {
  return useSyncExternalStore(subscribe, isMobileLandscape, () => false)
}

/**
 * Disposición inmersiva (escena a toda pantalla, botones en los márgenes izquierdo y superior):
 * móvil en horizontal, o escritorio con la pantalla de juego agrandada.
 */
export function useImmersive() {
  const mobile = useMobileLandscape()
  const portrait = useMobilePortrait()
  const expanded = useGameStore((s) => s.expanded)
  return mobile || (expanded && !portrait)
}

/** Móvil en vertical fuera de la partida: menús con diseño vertical. */
export function usePortraitMenu() {
  return useMobilePortrait()
}
