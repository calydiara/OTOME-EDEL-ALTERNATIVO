/**
 * Piezas visuales compartidas del estilo nuevo de menús (plantilla EDEL).
 */

const SPARK_PATH = 'M12 0c1 7 5 11 12 12-7 1-11 5-12 12-1-7-5-11-12-12 7-1 11-5 12-12z'

/** Destello ✦ */
export function Spark({ size = 16, color = '#cfb2ff', glow = true, style, className }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={className}
      style={{
        width: size,
        height: size,
        fill: color,
        flexShrink: 0,
        filter: glow ? `drop-shadow(0 0 6px ${color})` : undefined,
        ...style,
      }}
    >
      <path d={SPARK_PATH} />
    </svg>
  )
}

/** Trazado de circuito de las esquinas */
function Circuit({ style, withPink = false }) {
  return (
    <svg className="edel-circuit" aria-hidden="true" style={style} width="220" height="150" viewBox="0 0 220 150">
      <path d="M0 112 H34 V14" />
      <rect x="30" y="10" width="8" height="8" />
      <rect x="30" y="108" width="8" height="8" />
      <path d="M66 0 V58 L86 78 V134" />
      <rect x="82" y="130" width="8" height="8" />
      {withPink && <path className="pk" d="M150 0 V40 L162 52" />}
    </svg>
  )
}

/**
 * Cielo nocturno + estrellas + circuitos en las esquinas.
 * `rightInset` desplaza el circuito inferior (p. ej. para dejar libre el menú lateral).
 */
export function EdelBackdrop({ circuits = true, rightInset = 0, sky = true }) {
  return (
    <>
      {sky && <div className="edel-sky edel-fill" />}
      <div className="edel-stars" />
      {circuits && (
        <>
          <Circuit style={{ top: 0, left: 0 }} withPink />
          <Circuit style={{ bottom: 0, right: rightInset, transform: 'rotate(180deg)' }} />
        </>
      )}
    </>
  )
}

/** Firma «powered by Calydiara» */
export function PoweredBy({ style }) {
  return (
    <div className="edel-powered" style={style}>
      powered by
      <svg viewBox="0 0 300 300" aria-hidden="true" style={{ width: 18, height: 18, display: 'block' }}>
        <polygon points="150,15 150,150 218,150" fill="#85a8d8" />
        <polygon points="150,150 286,152 150,218" fill="#b9e1f3" />
        <polygon points="150,150 150,286 84,150" fill="#a95fa1" />
        <polygon points="14,150 150,84 150,150" fill="#8a4a98" />
      </svg>
      <b>Calydiara</b>
    </div>
  )
}

/** Candado de línea (imagen no conseguida) */
export function LockIcon({ size = 32, stroke = '#cfb2ff', width = 1.8 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      style={{
        width: size, height: size, fill: 'none', stroke, strokeWidth: width,
        strokeLinecap: 'round', strokeLinejoin: 'round',
      }}
    >
      <rect x="5" y="11" width="14" height="10" rx="1" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

/** Logo EDEL tachado + «alternativo» manuscrito. */
export function AltLogo({ size = 64, tracking = '0.14em', style, as: Tag = 'h1' }) {
  const big = size > 80
  return (
    <Tag className="alt-logo" aria-label="EDEL alternativo"
      style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: size, ...style }}>
      <span className="edel-neon" style={{ letterSpacing: tracking, paddingLeft: tracking }}>EDEL</span>
      <span className="alt-strike" aria-hidden="true" />
      <span className="alt-tag" aria-hidden="true">
        alternativo
        <svg viewBox="0 0 200 24" preserveAspectRatio="none">
          <path d="M3 14 C 28 7, 52 18, 80 11 S 128 5, 152 13 S 186 10, 197 6" strokeWidth={big ? 5 : 3} vectorEffect="non-scaling-stroke" />
          <path d="M14 19 C 50 14, 96 20, 140 16 S 178 15, 190 12" strokeWidth={big ? 2.5 : 1.5} opacity=".75" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
    </Tag>
  )
}

/** Logo pequeño en línea, con etiqueta de modo opcional. */
export function AltInline({ mode = null, style }) {
  const tag = { marginLeft: 6, padding: '3px 10px', fontFamily: "'Nunito', sans-serif", fontWeight: 800, fontSize: 10, letterSpacing: '0.14em' }
  return (
    <div className="alt-inline" style={{ marginBottom: 8, ...style }}>
      <span className="edel-neon" style={{ fontFamily: "'Nunito', sans-serif", fontWeight: 700, fontSize: 12, letterSpacing: '0.32em' }}>EDEL</span>
      <span className="alt-mini">alternativo</span>
      {mode === 'solo' && <span style={{ ...tag, border: '1.5px solid rgba(255,95,208,.5)', color: '#ffd6f3' }}>MODO · EN SOLITARIO</span>}
      {mode === 'multi' && <span style={{ ...tag, background: '#ff5fd0', color: '#1d1b48' }}>MODO · MULTIJUGADOR</span>}
    </div>
  )
}

/** Barra superior de las pantallas de menú: volver + secciones. */
export function AltBar({ active, back, setScreen, inGame = false }) {
  const links = [['episodeList', 'Episodios'], ['characters', 'Personajes'], ['gallery', 'Galería'], ['credits', 'Créditos']].filter(([id]) => !(inGame && id === 'episodeList'))
  return (
    <nav className="alt-bar" aria-label="Menú">
      <button className="edel-ghost" style={{ marginRight: 'auto' }} onClick={() => setScreen(back.to)}>← {back.label}</button>
      {links.map(([id, label]) => (
        <button key={id} className="edel-ghost" aria-current={active === id ? 'page' : undefined} onClick={() => setScreen(id)}>{label}</button>
      ))}
    </nav>
  )
}
