import { useEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import styles from './Gauge.module.css'

/**
 * Medidor propio de un episodio (p. ej. «Normalidad»): una barra arriba de la
 * escena con el valor del flag de la partida. Al cambiar enseña el cambio (+10, −5).
 * gauge = { key, label, max: número o { soledad, ayla } }
 */
export default function Gauge({ gauge, protagonistId }) {
  const value = useGameStore((s) => s.runFlags[gauge.key] ?? 0)
  const max = (typeof gauge.max === 'object' ? gauge.max[protagonistId] : gauge.max) || 100
  const prev = useRef(value)
  const [delta, setDelta] = useState(null)

  useEffect(() => {
    const d = value - prev.current
    prev.current = value
    if (!d) return undefined
    setDelta({ d, tick: Date.now() })
    const t = setTimeout(() => setDelta(null), 1600)
    return () => clearTimeout(t)
  }, [value])

  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  const shown = value < 0 ? `−${Math.abs(value)}` : String(value)
  return (
    <div className={styles.gauge} role="meter" aria-label={gauge.label}
      aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <span className={styles.label}>{gauge.label}</span>
      <span className={styles.track}><span className={styles.fill} style={{ width: `${pct}%` }} /></span>
      <b key={delta?.tick ?? 'v'} className={`${styles.value} ${delta ? (delta.d > 0 ? styles.up : styles.down) : ''}`}>
        {delta ? (delta.d > 0 ? `+${delta.d}` : `−${Math.abs(delta.d)}`) : shown}
      </b>
    </div>
  )
}
