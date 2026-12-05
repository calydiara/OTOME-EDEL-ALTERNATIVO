import { useGameStore } from '../../store/gameStore'
import styles from './Background.module.css'

/**
 * Fondo por defecto (sin escenario): morado oscuro con un degradado claro en
 * el centro, para que se lea bien un personaje que aparezca delante.
 * Se usa cuando la escena no tiene fondo, cuando pide 'edel_morado' y cuando
 * la imagen del escenario no existe o no carga (queda debajo de la imagen).
 */
const MORADO_LAYERS = [
  'radial-gradient(42% 72% at 52% 58%, rgba(207, 178, 255, 0.38), transparent 72%)',
  'radial-gradient(38% 22% at 64% 42%, rgba(201, 106, 138, 0.35), transparent 70%)',
  'linear-gradient(180deg, #2b2a62 0%, #25265a 50%, #14142e 100%)',
]
const MORADO = MORADO_LAYERS.join(', ')

const urlOf = (id) => `url('/assets/backgrounds/${id}.webp')`

export default function Background() {
  const stored = useGameStore((s) => s.backgroundId)
  // «gris:<fondo>»: el escenario sin color (fuera del tiempo, filtro del Sosiego)
  const gray = typeof stored === 'string' && stored.startsWith('gris:')
  const backgroundId = gray ? stored.slice(5) : stored

  let bgStyle
  if (backgroundId === 'pantalla_negra') {
    bgStyle = { backgroundImage: 'none', background: '#000' }
  } else if (!backgroundId || backgroundId === 'edel_morado') {
    // Sin escenario → fondo morado por defecto
    bgStyle = { backgroundImage: MORADO }
  } else if (backgroundId === 'blanco') {
    // Recuerdo sin escenario: blanco
    bgStyle = { backgroundImage: 'none', background: '#fff' }
  } else if (backgroundId.startsWith('recuerdo:')) {
    // Recuerdo (flashback): el escenario al 30 % sobre blanco
    const ids = backgroundId.slice(9).split('|')
    bgStyle = { backgroundImage: ['linear-gradient(rgba(255,255,255,.7), rgba(255,255,255,.7))', ...ids.map(urlOf)].join(', '), backgroundColor: '#fff' }
  } else {
    // Con imagen: el morado queda debajo, así que si el archivo falta o no carga se ve el morado.
    // «a|b»: si aún no existe «a», se ve «b» (los fondos van en capas, el primero encima).
    bgStyle = { backgroundImage: `${backgroundId.split('|').map(urlOf).join(', ')}, ${MORADO}` }
  }

  if (gray) bgStyle = { ...bgStyle, filter: 'grayscale(1) brightness(0.9)' }
  return <div className={styles.background} style={bgStyle} />
}
