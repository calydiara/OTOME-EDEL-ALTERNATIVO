import { useState } from 'react'
import { AltLogo, PoweredBy } from '../Edel/Edel'
import { ROUTE, routeOf } from '../../constants/theme'
import styles from './GameShell.module.css'

const PATHS = {
  play: <path d="M7 4l13 8-13 8z" />,
  list: <><path d="M5 4h10l4 4v12H5z" /><path d="M9 12h6M9 16h4" /></>,
  person: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1-4 4-6 7-6s6 2 7 6" /></>,
  image: <><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M4 16l4-4 4 4 3-3 5 5" /></>,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
  swap: <><path d="M16 3l4 4-4 4" /><path d="M20 7H4" /><path d="M8 21l-4-4 4-4" /><path d="M4 17h16" /></>,
  heart: <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />,
  insta: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></>,
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><path d="M9 22V12h6v10" /></>,
  down: <path d="M6 9l6 6 6-6" />,
}
function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.icon}>{PATHS[name]}</svg>
}

const INSTAGRAM = 'https://www.instagram.com/calydiara/'

/** Lista «Saltar a…»: partes del episodio y, si las hay, sus decisiones clave. */
export function BookList({ parts, onJump, children }) {
  return (
    <>
      {parts.map((p, i) => (
        <button key={`${p.scene}:${p.node}`} disabled={p.locked} onClick={() => onJump(p)}
          className={`${styles.part} ${p.here ? styles.partHere : ''}`}>
          <span className={styles.partNum}>{i + 1}</span>
          <span className={styles.partTitle}>{p.title}</span>
          <span className={styles.partStatus}>{p.status}</span>
        </button>
      ))}
      {children}
    </>
  )
}

function Panel({ title, kicker, onClose, children }) {
  return (
    <div className={`edel-panel edel-hud ${styles.panel}`} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
      <div className={styles.panelHead}>
        <span>{title}</span>
        <button className={`edel-ghost ${styles.close}`} aria-label="Cerrar" onClick={onClose}>×</button>
      </div>
      {kicker && <div className={styles.panelKicker}>{kicker}</div>}
      <div className={styles.panelBody}>{children}</div>
    </div>
  )
}

/**
 * Marco de la partida.
 *  desktop   → logo, panel de jugadora, pestañas, botones laterales y pie;
 *              la escena (1280×800) se ve reducida en el centro.
 *  portrait  → móvil en vertical: barra arriba y pie con botones.
 *  landscape → móvil en horizontal: solo la escena, a pantalla completa.
 */
export default function GameShell({
  layout, protagonistId, title, partNow, partTotal, lazos, images, multi, panel, setPanel,
  onNav, onSwitch, settings, book, children, overlays,
}) {
  const r = routeOf(protagonistId)
  const photo = `/assets/avatars/${r === ROUTE.ayla ? 'isa' : 'sara'}.webp`
  const [menu, setMenu] = useState(false)
  const toggle = (p) => { setMenu(false); setPanel(panel === p ? null : p) }
  const go = (dest) => { setMenu(false); onNav(dest) }
  const panels = (
    <>
      {panel === 'book' && <Panel title="Saltar a…" kicker={title} onClose={() => setPanel(null)}>{book}</Panel>}
      {panel === 'settings' && <Panel title="Ajustes" onClose={() => setPanel(null)}>{settings}</Panel>}
    </>
  )
  const part = partTotal > 1 && partNow > 0

  if (layout === 'landscape') return <div className={`route-themed ${styles.full}`} style={r.vars}>{children}{overlays}</div>

  if (layout === 'portrait') {
    return (
      <div className={`route-themed edel-cursor ${styles.phone}`} style={r.vars}>
        <header className={styles.phoneTop}>
          <span className="alt-inline"><span className={`edel-neon ${styles.phoneLogo}`}>EDEL</span><span className="alt-mini" style={{ fontSize: 14 }}>alt.</span></span>
          <button className={styles.phonePlayer} aria-expanded={menu} onClick={() => { setPanel(null); setMenu((m) => !m) }}>
            <img src={photo} alt="" />{r.player}<Icon name="down" />
          </button>
        </header>
        <main className={styles.phoneStage}>
          {children}
          <span className={styles.phoneChip}>{title}{part ? ` · Parte ${partNow}/${partTotal}` : ''}</span>
          {menu && (
            <div className={`edel-panel ${styles.phoneMenu}`}>
              {!multi && <button className="edel-ghost" onClick={() => go('episodeList')}>Mis episodios</button>}
              {multi && <button className="edel-ghost" onClick={() => go('multiRoom')}>Sala de espera</button>}
              <button className="edel-ghost" onClick={() => go('characters')}>Personajes</button>
              <button className="edel-ghost" onClick={() => go('gallery')}>Galería</button>
              {!multi && <button className="edel-ghost" onClick={() => { setMenu(false); onSwitch() }}>⇄ Cambiar de jugadora</button>}
              <button className="edel-ghost" onClick={() => go('lobby')}>⌂ Menú principal</button>
            </div>
          )}
          {panels}
        </main>
        <nav className={styles.phoneNav} aria-label="Acciones">
          <button aria-expanded={panel === 'book'} onClick={() => toggle('book')}><Icon name="book" />Saltar</button>
          <button aria-expanded={panel === 'settings'} onClick={() => toggle('settings')}><Icon name="gear" />Ajustes</button>
          <button onClick={() => go('credits')}><Icon name="heart" />Créditos</button>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer"><Icon name="insta" />Instagram</a>
          <button onClick={() => go('lobby')}><Icon name="home" />Menú</button>
        </nav>
        {overlays}
      </div>
    )
  }

  return (
    <div className={`route-themed edel-cursor ${styles.desk}`} style={r.vars}>
      <div className="edel-stars" style={{ opacity: 0.35 }} />
      <div className={styles.logo}><AltLogo size={68} as="div" /></div>
      <div className={`edel-panel edel-hud ${styles.player}`}>
        <div className={styles.playerRow}>
          <img src={photo} alt="" />
          <span className={styles.playerName}><b>{r.player}</b><small>RUTA DE {r.player.toUpperCase()} · {r.name.toUpperCase()}</small></span>
          <span className={styles.playerEp}><b>{title}</b>{part && <small>Parte {partNow} de {partTotal}</small>}</span>
        </div>
        <div className={styles.chips}>
          {lazos !== null && <span><i style={{ color: '#ff6fae' }}>♥</i> Lazos {lazos}%</span>}
          {images && <span><i style={{ color: 'var(--acc-t)' }}>✦</i> Imágenes {images}</span>}
          {multi
            ? <button className="edel-ghost" onClick={() => onNav('multiRoom')}>Sala de espera</button>
            : <button className="edel-ghost" onClick={onSwitch}><Icon name="swap" />Cambiar de jugadora</button>}
        </div>
      </div>
      <div className={styles.side}>
        <button aria-label="Ajustes" title="Ajustes" aria-expanded={panel === 'settings'} onClick={() => toggle('settings')}><Icon name="gear" /></button>
        <button aria-label="Saltar a una parte del episodio" title="Saltar a…" aria-expanded={panel === 'book'} onClick={() => toggle('book')}><Icon name="book" /></button>
      </div>
      <nav className={styles.tabs} aria-label="Secciones">
        <button className={styles.tabOn} aria-current="page"><Icon name="play" />Episodio en curso</button>
        {!multi && <button onClick={() => onNav('episodeList')}><Icon name="list" />Mis episodios</button>}
        <button onClick={() => onNav('characters')}><Icon name="person" />Personajes</button>
        <button onClick={() => onNav('gallery')}><Icon name="image" />Galería</button>
      </nav>
      <main className={styles.stage}>
        <div className={styles.scaled}>{children}</div>
        {panels}
      </main>
      <footer className={styles.foot}>
        <PoweredBy style={{ margin: 0 }} />
        <nav aria-label="Pie">
          <button onClick={() => onNav('credits')}>Créditos</button>
          <span aria-hidden="true">·</span>
          <button onClick={() => onNav('lobby')}>Menú principal</button>
          <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Instagram de Calydiara"><Icon name="insta" /></a>
        </nav>
      </footer>
      {overlays}
    </div>
  )
}
