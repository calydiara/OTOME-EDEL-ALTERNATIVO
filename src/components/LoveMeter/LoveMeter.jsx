import { useEffect, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { INCLINATION, shownAffinity, shownDelta } from '../../utils/routeResolvers'
import { characterName } from '../../hooks/useScene'
import LoveTube from '../LoveTube/LoveTube'

/** Último cambio de afinidad de ese personaje mientras dura la animación. */
function usePulse(id) {
  const pulse = useGameStore((s) => s.lovePulse)
  const [shown, setShown] = useState(null)
  useEffect(() => {
    const d = pulse?.deltas?.[id]
    if (!pulse || !d) return undefined
    setShown({ d, tick: pulse.tick })
    const t = setTimeout(() => setShown(null), 1600)
    return () => clearTimeout(t)
  }, [pulse?.tick, id])
  return shown
}

/**
 * Lovómetro del personaje que está en pantalla (afinidad del especial, ±100).
 * Al cambiar, el corazón enseña el cambio (+3, −1,5…); si no, la afinidad.
 */
export default function LoveMeter({ characterId }) {
  const value = useGameStore((s) => shownAffinity(s.runFlags[`af_${characterId}`]))
  const pulse = usePulse(characterId)
  if (!characterId || !INCLINATION[characterId]) return null
  return (
    <LoveTube
      level={value}
      label={pulse ? shownDelta(pulse.d) : value < 0 ? `−${Math.abs(value)}` : String(value)}
      bumpKey={pulse?.tick ?? null}
      ariaLabel={`Afinidad con ${characterName(characterId)}`}
    />
  )
}
