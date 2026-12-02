import { useEffect, useState } from 'react'
import { useGameStore } from '../store/gameStore'

/** Expresión de repuesto si ni siquiera el retrato base (neutral) existe para esa protagonista. */
const NEUTRAL_SUBSTITUTE = 'happy'

// ── Encuadre de la cara en el círculo de la protagonista ──────────────────
// El círculo (190 px con borde de 5 → 180 px útiles) muestra el sprite con
// `object-fit: cover` en una caja de 180 × 360 anclada arriba. Si el personaje
// no queda centrado en el archivo exportado, la cara se desplazaría al cambiar
// de expresión. Para evitarlo se mide dónde está el personaje (por la
// transparencia) y se ajusta `object-position` horizontal.
const CIRCLE_W = 180
const CIRCLE_H = 360
/** Centro horizontal del personaje que tenían los sprites originales (≈ 52,5 % del ancho). */
const TARGET_CENTER = 0.525

const measureCache = new Map()   // src → { cx, ratio } | null

function measure(src) {
  if (measureCache.has(src)) return Promise.resolve(measureCache.get(src))
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      try {
        const ratio = img.naturalWidth / img.naturalHeight
        const w = 200
        const h = Math.max(1, Math.round(w / ratio))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(img, 0, 0, w, h)
        const data = ctx.getImageData(0, 0, w, h).data
        let min = w
        let max = -1
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (data[(y * w + x) * 4 + 3] > 20) {
              if (x < min) min = x
              if (x > max) max = x
            }
          }
        }
        const result = max < 0 ? null : { cx: (min + max + 1) / 2 / w, ratio }
        measureCache.set(src, result)
        resolve(result)
      } catch {
        measureCache.set(src, null)
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/** `object-position` horizontal (0–1) que deja el personaje donde estaba en los sprites originales. */
function objectPositionX({ cx, ratio }) {
  const shownW = CIRCLE_H * ratio            // ancho al que queda el sprite (se escala por la altura)
  if (shownW <= CIRCLE_W) return 0.5
  const wantedOffset = cx * shownW - CIRCLE_W / 2 - (TARGET_CENTER - 0.5) * shownW
  return Math.min(1, Math.max(0, wantedOffset / (shownW - CIRCLE_W)))
}

/**
 * Resuelve la ruta del retrato arc1_<expr> de la protagonista activa con una
 * cadena de fallback en 3 pasos:
 *   1. arc1.webp (si expr === 'neutral') o arc1_<expr>.webp
 *   2. si faltaba una emoción concreta: arc1.webp (el retrato neutro/serio);
 *      si ni el neutro existe: arc1_happy.webp
 *   3. avatarFallback (foto de perfil genérica)
 *
 * Devuelve además `style` (object-position) para el <img> dentro del círculo.
 */
export function useProtagonistFace(realProtagonistId, expr, avatarFallback) {
  const [stage, setStage] = useState(0)
  const [pos, setPos] = useState(null)
  // En los episodios especiales el retrato puede pasar a la persona real (isa, sara…)
  const portraitOverride = useGameStore((s) => s.portraitOverride)
  const storedLook = useGameStore((s) => s.characterLooks?.[realProtagonistId])
  const protagonistId = portraitOverride ?? realProtagonistId
  // Solo el cambio de pelo (arc2) cambia el retrato; otras variantes (p. ej. de fiesta) no
  const look = !portraitOverride && /^arc2/.test(storedLook ?? '') ? 'arc2' : 'arc1'
  const isNeutral = expr === 'neutral'

  useEffect(() => { setStage(0) }, [protagonistId, expr, look])

  const primarySrc = protagonistId ? `/assets/sprites/${protagonistId}/${look}${isNeutral ? '' : `_${expr}`}.webp` : null
  const bareSrc = protagonistId ? `/assets/sprites/${protagonistId}/${look}.webp` : null
  const substituteSrc = protagonistId ? `/assets/sprites/${protagonistId}/${look}_${NEUTRAL_SUBSTITUTE}.webp` : null

  let src = primarySrc
  if (stage === 1) src = isNeutral ? substituteSrc : bareSrc
  if (stage >= 2) src = avatarFallback

  useEffect(() => {
    if (!src) { setPos(null); return undefined }
    let cancelled = false
    measure(src).then((m) => {
      if (!cancelled) setPos(m ? objectPositionX(m) : null)
    })
    return () => { cancelled = true }
  }, [src])

  if (!protagonistId) return { src: null, onError: () => {}, style: undefined }

  function onError() {
    setStage((s) => s + 1)
  }

  const style = pos === null ? undefined : { objectPosition: `${(pos * 100).toFixed(1)}% 0%` }
  return { src, onError, style }
}
