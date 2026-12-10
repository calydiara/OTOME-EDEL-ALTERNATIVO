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
  // Episodio final: afinidad de 0 a 100 por protagonista (sol_af_<id> / ayl_af_<id>)
  const finalKey = useGameStore((s) => (/^ep[fi]_/.test(s.sceneId ?? '') && characterId
    ? `${s.protagonistId === 'ayla' ? 'ayl' : 'sol'}_af_${characterId === 'noa' ? 'noah' : characterId}` : null))
  const finalValue = useGameStore((s) => (finalKey ? s.runFlags[finalKey] : undefined))
  const value = useGameStore((s) => shownAffinity(s.runFlags[`af_${characterId}`]))
  const pulse = usePulse(characterId === 'noa' ? 'noah' : characterId)
  if (finalKey) {
    if (finalValue === undefined) return null
    const v = Math.max(0, Math.min(100, Math.round(finalValue ?? 0)))
    return (
      <LoveTube level={v} label={pulse ? (pulse.d > 0 ? `+${pulse.d}` : `−${Math.abs(pulse.d)}`) : String(v)}
        bumpKey={pulse?.tick ?? null} ariaLabel={`Afinidad con ${characterName(characterId)}`} />
    )
  }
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
