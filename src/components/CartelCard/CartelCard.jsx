import styles from './CartelCard.module.css'

/** Color de acento de cada partido (el mismo que el de su imagen final). */
const PARTY_COLOR = {
  fa: { line: '#e8462e', glow: '#e2f53c' },
  psoe: { line: '#e0101e', glow: '#ff8a8a' },
  pp: { line: '#1d5fbf', glow: '#8fb8ff' },
  vox: { line: '#5cb82e', glow: '#b6f08f' },
}

/**
 * Cartel centrado sobre el fondo de la escena (nodo { type: 'cartel' }):
 * «✦ Soledad vota a ___ ✦» y, debajo, la frase en cursiva. Se pasa con un clic.
 */
export default function CartelCard({ node }) {
  const c = PARTY_COLOR[node.party] ?? { line: '#cfb2ff', glow: '#e9dcff' }
  return (
    <div className={styles.wrap}>
      <div className={styles.card} style={{ '--party': c.line, '--party-glow': c.glow }}>
        <p className={styles.title}>
          <span className={styles.star}>✦</span>
          {node.title}
          <span className={styles.star}>✦</span>
        </p>
        {node.text && <p className={styles.sub}>{node.text}</p>}
        <span className={styles.arrow}>▼</span>
      </div>
    </div>
  )
}
