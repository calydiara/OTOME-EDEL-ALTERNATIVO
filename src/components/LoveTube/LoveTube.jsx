import styles from './LoveTube.module.css'

const HEART = 'M52 90C22 70 4 52 4 30 4 15 16 4 30 4c10 0 18 5 22 13 4-8 12-13 22-13 14 0 26 11 26 26 0 22-18 40-48 60z'
const HALF_L = 'M52 90C22 70 4 52 4 30 4 15 16 4 30 4c10 0 18 5 22 13L45 32 56 45 45 58 55 71 49 82z'
const HALF_R = 'M52 17c4-8 12-13 22-13 14 0 26 11 26 26 0 22-18 40-48 60L49 82 55 71 45 58 56 45 45 32z'

/** Mezcla dos colores hex: t = 0 → a, t = 1 → b. */
function mix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('')}`
}

/**
 * Lovómetro EDEL: el nivel va de −100 a 100 y el tubo se llena con |nivel|.
 * Positivo: rosa y corazón entero. Negativo: gris que se oscurece hacia
 * −100 y corazón roto, con el número en una etiqueta. El número va sin %.
 * Cada vez que cambia `bumpKey`, el corazón late (o tiembla, si está roto).
 */
export default function LoveTube({ level, label, bumpKey = null, ariaLabel }) {
  const lvl = Math.max(-100, Math.min(100, Math.round(level ?? 0)))
  const neg = lvl < 0
  const t = Math.abs(lvl) / 100
  const greys = neg ? {
    '--fill-1': mix('#d6d6de', '#8b8b97', t),
    '--fill-2': mix('#8b8b97', '#4a4a56', t),
    '--heart': mix('#9b9ba8', '#5a5a66', t),
    '--glow': `rgba(0, 0, 0, ${(0.25 + 0.35 * t).toFixed(2)})`,
  } : undefined
  return (
    <div className={`${styles.love} ${neg ? styles.isNegative : ''}`} style={greys}
      role="meter" aria-label={ariaLabel} aria-valuemin={-100} aria-valuemax={100} aria-valuenow={lvl}>
      <div className={styles.tube}>
        <div className={styles.tubeFill} style={{ height: `${Math.abs(lvl)}%` }} />
      </div>
      <div key={bumpKey ?? 'rest'} className={`${styles.loveHeart} ${bumpKey !== null ? styles.bump : ''}`}>
        {neg ? (
          <svg viewBox="0 0 104 96" aria-hidden="true">
            <path className={styles.halfL} d={HALF_L} />
            <path className={styles.halfR} d={HALF_R} />
          </svg>
        ) : (
          <svg viewBox="0 0 104 96" aria-hidden="true"><path d={HEART} /></svg>
        )}
        <b>{label}</b>
      </div>
    </div>
  )
}
