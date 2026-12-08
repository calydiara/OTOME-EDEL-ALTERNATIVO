import { useState } from 'react'
import { AltLogo, PoweredBy } from '../Edel/Edel'
import { ROUTE, routeOf } from '../../constants/theme'
import styles from './GameShell.module.css'
import { useRoom } from '../../multi/room'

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
  expand: <><path d="M15 3h6v6" /><path d="M9 21H3v-6" /><path d="M21 3l-7 7" /><path d="M3 21l7-7" /></>,
  shrink: <><path d="M4 14h6v6" /><path d="M20 10h-6V4" /><path d="M14 10l7-7" /><path d="M3 21l7-7" /></>,
  users: <><circle cx="8.5" cy="8.5" r="3.2" /><circle cx="16.5" cy="9.5" r="2.6" /><path d="M2.5 20c.8-3.6 3.4-5.4 6-5.4s5.2 1.8 6 5.4" /></>,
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
  onNav, onSwitch, settings, book, children, overlays, onExpand, onShrink,
}) {
  const r = routeOf(protagonistId)
  // En la sala, cada una ve su propio nombre (el que puso al entrar)
  const roomName = useRoom((s) => (s.status !== 'off' ? s.name : null))
  const player = (multi && roomName) || r.player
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

  if (layout === 'landscape') {
    // Escena a pantalla completa; los botones esenciales, en el margen izquierdo y en el superior
    const rail = (label, icon, onClick, on) => (
      <button aria-label={label} title={label} aria-expanded={on} onClick={(e) => { e.stopPropagation(); onClick() }}>
        <Icon name={icon} /><span>{label}</span>
      </button>
    )
    return (
      <div className={`route-themed edel-cursor ${styles.imm}`} style={r.vars}>
        <header className={styles.immTop}>
          <span className={`alt-inline ${styles.immLogo}`}><span className="edel-neon">EDEL</span><span className="alt-mini">alt.</span></span>
          <span className={styles.immTitle}><b>{title}</b>{part && <small>Parte {partNow} de {partTotal}</small>}</span>
          <span className={styles.immChips}>
            {lazos !== null && <span><i style={{ color: '#ff6fae' }}>♥</i> {lazos}%</span>}
            {images && <span><i style={{ color: 'var(--acc-t)' }}>✦</i> {images}</span>}
            <span className={styles.immPlayer}><img src={photo} alt="" />{player}</span>
          </span>
        </header>
        <nav className={styles.immRail} aria-label="Acciones">
          {multi ? rail('Sala', 'users', () => go('multiRoom')) : rail('Episodios', 'list', () => go('episodeList'))}
          {rail('Saltar', 'book', () => toggle('book'), panel === 'book')}
          {rail('Ajustes', 'gear', () => toggle('settings'), panel === 'settings')}
          {rail('Galería', 'image', () => go('gallery'))}
          {rail('Personajes', 'person', () => go('characters'))}
          <span className={styles.immGap} />
          {onShrink && rail('Reducir', 'shrink', onShrink)}
          {rail('Menú', 'home', () => go('lobby'))}
        </nav>
        <main className={styles.immStage}>
          {children}
          {panels}
        </main>
        {overlays}
      </div>
    )
  }

  if (layout === 'portrait') {
    // Móvil en vertical: la escena a pantalla completa; arriba, una barra fina sobre
    // la escena con el episodio y los botones (el resto de secciones, en el menú de la jugadora)
    return (
      <div className={`route-themed edel-cursor ${styles.phone}`} style={r.vars}>
        <main className={styles.phoneStage}>
          {children}
          {menu && (
            <div className={`edel-panel ${styles.phoneMenu}`}>
              {!multi && <button className="edel-ghost" onClick={() => go('episodeList')}>Mis episodios</button>}
              {multi && <button className="edel-ghost" onClick={() => go('multiRoom')}>Sala de espera</button>}
              <button className="edel-ghost" onClick={() => go('characters')}>Personajes</button>
              <button className="edel-ghost" onClick={() => go('gallery')}>Galería</button>
              {!multi && <button className="edel-ghost" onClick={() => { setMenu(false); onSwitch() }}>⇄ Cambiar de jugadora</button>}
              <button className="edel-ghost" onClick={() => go('credits')}>♥ Créditos</button>
              <a className="edel-ghost" href={INSTAGRAM} target="_blank" rel="noopener noreferrer">Instagram</a>
              <button className="edel-ghost" onClick={() => go('lobby')}>⌂ Menú principal</button>
            </div>
          )}
          {panels}
        </main>
        <header className={styles.phoneTop}>
          <span className={`edel-panel ${styles.phoneTitle}`}>
            <small><span className="edel-neon">EDEL</span> alt. · Ruta de {player}</small>
            <b>{title}</b>
            {part && <small>Parte {partNow} de {partTotal}</small>}
          </span>
          <button className={styles.phoneBtn} aria-label="Saltar a…" title="Saltar a…" aria-expanded={panel === 'book'} onClick={() => { setMenu(false); toggle('book') }}><Icon name="book" /></button>
          <button className={styles.phoneBtn} aria-label="Ajustes" title="Ajustes" aria-expanded={panel === 'settings'} onClick={() => { setMenu(false); toggle('settings') }}><Icon name="gear" /></button>
          <button className={styles.phonePlayer} aria-label="Menú" aria-expanded={menu} onClick={() => { setPanel(null); setMenu((m) => !m) }}>
            <img src={photo} alt="" /><Icon name="down" />
          </button>
        </header>
        {overlays}
      </div>
    )
  }

  return (
    <div className={`route-themed edel-cursor ${styles.desk}`} style={r.vars}>
      <div className="edel-stars" style={{ opacity: 0.35 }} />
      <div className={styles.deskInner}>
      <div className={styles.logo}><AltLogo size={68} as="div" /></div>
      <div className={`edel-panel edel-hud ${styles.player}`}>
        <div className={styles.playerRow}>
          <img src={photo} alt="" />
          <span className={styles.playerName}><b>{player}</b><small>RUTA DE {player.toUpperCase()} · {r.name.toUpperCase()}</small></span>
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
        {onExpand && (
          <button className={styles.expandBtn} title="Agrandar la pantalla de juego" aria-label="Agrandar la pantalla de juego"
            onClick={(e) => { e.stopPropagation(); onExpand() }}>
            <Icon name="expand" />Agrandar
          </button>
        )}
      </main>
      </div>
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
