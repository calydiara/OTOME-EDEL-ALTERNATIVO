import { useLayoutEffect, useRef, useState } from 'react'
import { NPC_CHARACTERS, PROTAGONISTS } from '../../constants/characters'
import { routeOf } from '../../constants/theme'
import { useGameStore } from '../../store/gameStore'
import styles from './DialogueBox.module.css'

// Lienzo de 1280×800. La foto de la protagonista ocupa y≈588–778 (abajo a la
// izquierda): el cuadro de diálogo no debe bajar de BOX_BOTTOM_LIMIT.
const BOX_TOP = 250
const BOX_BOTTOM_LIMIT = 552
const BOX_MIN_TOP = 24

export default function DialogueBox({ node }) {
  const protagonistId = useGameStore((s) => s.protagonistId)
  const boxRef = useRef(null)
  const [top, setTop] = useState(BOX_TOP)

  // Los diálogos largos suben: se mide el cuadro y se coloca para que su borde
  // inferior quede por encima de la foto de la protagonista.
  useLayoutEffect(() => {
    const el = boxRef.current
    if (!el) return undefined
    const fit = () => {
      const h = el.offsetHeight
      setTop(Math.max(BOX_MIN_TOP, Math.min(BOX_TOP, BOX_BOTTOM_LIMIT - h)))
    }
    fit()
    if (typeof ResizeObserver === 'undefined') return undefined
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [node])

  if (!node || ['choice', 'thought', 'cartel', 'summary', 'setup', 'route', 'check', 'sync', 'partner', 'cond', 'set', 'state', 'goto'].includes(node.type)) return null

  const route = routeOf(protagonistId)

  // Narración y voz propia de la protagonista (sin personaje) -> misma
  // barra inferior; la narración se distingue en cursiva y entre paréntesis
  const isNarration = node.type === 'narration'
  const isOwnVoice = node.type === 'dialogue' && !node.character

  if (isNarration || isOwnVoice) {
    return (
      <div data-dlg className={styles.ownVoiceBox} style={{ '--accent': route.border, '--hover': route.hover }}>
        {/* plain: tarjeta de título (acto, créditos…): sin paréntesis ni cursiva */}
        <p className={`${styles.ownVoiceText} ${isNarration && !node.plain ? styles.narrationText : ''}`}>
          {isNarration && !node.plain ? `(${node.text})` : node.text}
        </p>
        <span className={styles.ownVoiceArrow}>▼</span>
      </div>
    )
  }

  const npcChar = NPC_CHARACTERS.find((c) => c.id === node.character)
  const protagonistChar = PROTAGONISTS.find((p) => p.id === node.character)

  // Name label: NPC name, or protagonist first name for cross-route appearances
  // node.speakerName permite que el sprite de un personaje lo "habite" otra
  // persona (p. ej. el episodio especial: Ayla en pantalla, Isa hablando).
  const labelName = node.speakerName ?? npcChar?.name ?? (protagonistChar ? protagonistChar.name.split(' ')[0] : null)

  return (
    <div data-dlg ref={boxRef} className={styles.box} style={{ top, borderTopColor: route.border, '--hover': route.hover, '--name': route.ink }}>
      {labelName && (
        <p className={styles.name}>
          {labelName}
        </p>
      )}
      <p className={styles.text}>{node.text}</p>
      <span className={styles.arrow}>▼</span>
    </div>
  )
}
