import { useState, useEffect, useRef } from 'react'
import { useCharacterAffinity } from '../../hooks/useAffinity'
import { AFFINITY_MAX } from '../../constants/affinity'
import LoveTube from '../LoveTube/LoveTube'

/**
 * Lovómetro de los episodios (afinidad 0–100 de la ruta) con el diseño fijo
 * de LoveTube: el corazón enseña la afinidad y, un par de segundos tras cada
 * cambio, la variación (+5, −10…), sin %. La afinidad de la ruta no baja de
 * 0, así que aquí el lovómetro siempre sale en azul y con el corazón entero.
 */
export default function AffinityMeter({ characterId }) {
  const { affinityValue, character } = useCharacterAffinity(characterId)
  const prevRef = useRef({ id: characterId, value: affinityValue })
  const [delta, setDelta] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const prev = prevRef.current
    prevRef.current = { id: characterId, value: affinityValue }
    // Si cambia el personaje activo no es una variación de afinidad
    if (prev.id !== characterId || prev.value === affinityValue) return undefined

    const change = Math.round(((affinityValue - prev.value) / AFFINITY_MAX) * 100)
    if (change === 0) return undefined
    setDelta(change)
    setTick((n) => n + 1)
    const t = setTimeout(() => setDelta(null), 2000)
    return () => clearTimeout(t)
  }, [affinityValue, characterId])

  // Policías y siluetas no puntúan: sin lovómetro
  if (!character || character.noAffinity) return null

  const pct = Math.round((affinityValue / AFFINITY_MAX) * 100)
  return (
    <LoveTube
      level={pct}
      label={delta !== null ? `${delta > 0 ? '+' : '−'}${Math.abs(delta)}` : String(pct)}
      bumpKey={delta !== null ? tick : null}
      ariaLabel={`Afinidad con ${character.name}`}
    />
  )
}
