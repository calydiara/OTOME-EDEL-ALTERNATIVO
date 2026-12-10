import { useState, useEffect } from 'react'
import { useCharacterAffinity } from '../../hooks/useAffinity'
import { useGameStore } from '../../store/gameStore'
import { NPC_CHARACTERS, PROTAGONISTS } from '../../constants/characters'
import styles from './CharacterSprite.module.css'

/** Expresión de repuesto si ni siquiera el retrato base (neutral) existe para ese look. */
const NEUTRAL_SUBSTITUTE = 'happy'


/**
 * Muestra el sprite centrado del personaje activo.
 *
 * Ruta del sprite: /assets/sprites/<id>/<look>_<expression>.webp
 * "neutral" (o cualquier expresión sin retrato propio) usa <look>.webp, el
 * retrato base serio/neutro que ahora tiene cada personaje.
 * Cadena de fallback:
 *   1. <look>_<expression>.webp (o <look>.webp si expression es "neutral")
 *   2. <look>.webp — si faltaba una emoción concreta, cae al neutral;
 *      <look>_happy.webp — si ni el neutral existe
 *   3. avatar genérico del personaje
 *
 * lookChanges en los nodos JSON cambian el look via gameStore.
 * protagonistOnly: solo renderiza si la protagonista activa coincide.
 * spriteSize 'small': escala reducida (Apolo).
 */
export default function CharacterSprite({ characterId, visible = true }) {
  const { expression: affinityExpression } = useCharacterAffinity(characterId)
  const expressionOverride = useGameStore((s) => s.characterExpressions?.[characterId] ?? null)
  const expression = expressionOverride ?? affinityExpression
  const protagonistId = useGameStore((s) => s.protagonistId)
  const storedLook = useGameStore((s) => s.characterLooks[characterId] ?? 'arc1')
  // Soledad y Ayla salen siempre con su look arc2
  const look = characterId === 'soledad' || characterId === 'ayla' ? 'arc2' : storedLook
  const spriteOpacity = useGameStore((s) => s.spriteOpacity)
  const [stage, setStage] = useState(0)

  const charData = characterId
    ? NPC_CHARACTERS.find((c) => c.id === characterId) ?? PROTAGONISTS.find((p) => p.id === characterId)
    : null
  // spriteDir: carpeta de sprites cuando no coincide con el id (p. ej. 'CDM/castiel')
  const dir         = charData?.spriteDir ?? characterId
  const isNeutral   = expression === 'neutral'
  const primarySrc  = characterId ? `/assets/sprites/${dir}/${look}${isNeutral ? '' : `_${expression}`}.webp` : null

  useEffect(() => { setStage(0) }, [characterId, look, expression])

  if (!characterId) return null

  if (charData?.protagonistOnly && charData.protagonistOnly !== protagonistId) return null

  const bareSrc      = `/assets/sprites/${dir}/${look}.webp`
  const substituteSrc = `/assets/sprites/${dir}/${look}_${NEUTRAL_SUBSTITUTE}.webp`
  const avatarSrc    = charData?.avatar ?? null

  let src = primarySrc
  if (stage === 1) src = isNeutral ? substituteSrc : bareSrc
  if (stage >= 2) src = avatarSrc ?? bareSrc

  const isSmall = charData?.spriteSize === 'small'

  // Con opacidad < 1 el fundido (entrada y salida) es lento; la salida conserva
  // la clase mientras el sprite se desvanece
  const ghost = spriteOpacity < 1

  return (
    <div
      className={`${styles.wrapper} ${visible ? styles.visible : styles.hidden} ${ghost ? styles.ghost : ''} ${isSmall ? styles.small : ''}`}
      style={visible && ghost ? { opacity: spriteOpacity } : undefined}
    >
      <img
        className={styles.sprite}
        src={src}
        alt={characterId}
        draggable={false}
        onError={() => setStage((s) => s + 1)}
        // Chicas (816 px) y Sara/Isa (1000 px): se marcan para igualarlas a los chicos (1020 px)
        onLoad={(e) => {
          const h = e.currentTarget.naturalHeight
          e.currentTarget.toggleAttribute('data-short', h <= 900)
          e.currentTarget.toggleAttribute('data-mid', h > 900 && h < 1010)
        }}
      />
    </div>
  )
}
