import { useLayoutEffect, useRef, useState } from 'react'
import { findProtagonist } from '../../constants/characters'
import { useGameStore } from '../../store/gameStore'
import { ROUTE_TINT, routeOf } from '../../constants/theme'
import { useProtagonistFace } from '../../hooks/useProtagonistFace'
import styles from './ThoughtBox.module.css'

const BUBBLE_TOP = 575
const BUBBLE_BOTTOM_LIMIT = 752 // deja sitio a la cola de la burbuja
const BUBBLE_MIN_TOP = 24

/**
 * Esquina inferior izquierda.
 * El avatar de la protagonista es siempre visible y cambia de expresión
 * según protagonistExpression (fijada por los nodos de la escena).
 * La burbuja de pensamiento solo aparece en nodos de tipo "thought".
 */
export default function ThoughtBox({ node }) {
  const protagonistId = useGameStore((s) => s.protagonistId)
  const protagonistExpression = useGameStore((s) => s.protagonistExpression)
  const phoneCallActive = useGameStore((s) => s.phoneCallActive)
  const callFrozenExpression = useGameStore((s) => s.callFrozenExpression)
  const protagonist = findProtagonist(protagonistId)

  const expr = (phoneCallActive ? callFrozenExpression : null) ?? protagonistExpression ?? 'neutral'
  const face = useProtagonistFace(protagonistId, expr, protagonist?.avatar)

  // Los pensamientos largos suben para que la burbuja (y su cola) no se salga
  // por debajo del lienzo de 800 px de alto.
  const bubbleRef = useRef(null)
  const [bubbleTop, setBubbleTop] = useState(BUBBLE_TOP)
  useLayoutEffect(() => {
    const el = bubbleRef.current
    if (!el) return undefined
    const fit = () => setBubbleTop(Math.max(BUBBLE_MIN_TOP, Math.min(BUBBLE_TOP, BUBBLE_BOTTOM_LIMIT - el.offsetHeight)))
    fit()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [node])

  if (!protagonist) return null

  const isThought = node?.type === 'thought'
  const otherTalking = node?.type === 'dialogue' && !!node.character
  const faceSrc = face.src

  return (
    <>
      <div className={`${styles.avatarWrap} ${otherTalking ? styles.otherTalking : ''}`}>
        <div className={styles.avatarRing} style={{ background: routeOf(protagonistId).face }}>
          <img
            className={styles.avatar}
            src={faceSrc}
            alt={protagonist.name}
            draggable={false}
            onError={face.onError}
            style={face.style}
          />
        </div>
      </div>
      {isThought && node.text && (
        <div data-dlg ref={bubbleRef} className={styles.bubble} style={{ top: bubbleTop, background: ROUTE_TINT[protagonistId] ?? '#eef0f4' }}>
          <p className={styles.text}>{node.text}</p>
        </div>
      )}
    </>
  )
}
