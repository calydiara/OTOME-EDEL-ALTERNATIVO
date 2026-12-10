import { useGameStore } from '../../store/gameStore'
import { EPISODES, EPISODE_COVERS, episodesOf, getEpisodeLabel, getSynopsis } from '../../constants/episodes'
import { GALLERY_IMAGES } from '../../constants/galleryImages'
import { ROUTE, routeOf } from '../../constants/theme'
import { Spark } from '../../components/Edel/Edel'
import { RouteScreen, RouteTabs, usePlayEpisode, useRouteId } from '../../components/RouteScreen'
import { usePortraitMenu } from '../../hooks/useMobileLandscape'

const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })
const soloTag = { border: '1.5px solid rgba(207,178,255,.55)', color: '#e9dcff' }

function Swap({ id }) {
  return (
    <span style={ui({ display: 'inline-flex', gap: 8, padding: '6px 12px', border: '1.5px solid rgba(var(--acc-rgb),.45)', fontSize: 13 })}>
      {ROUTE[id].player} <span style={{ color: 'var(--acc-t)' }}>⇄</span> <span style={{ color: ROUTE[id].cardText }}>{ROUTE[id].name}</span>
    </span>
  )
}

export default function EpisodeListScreen() {
  const id = useRouteId()
  const route = routeOf(id)
  const play = usePlayEpisode()
  const P = usePortraitMenu()
  const completed = useGameStore((s) => s.completedEpisodes[id]) ?? []
  const counts = useGameStore((s) => s.episodePlayCounts[id]) ?? {}
  const unlocked = useGameStore((s) => s.unlockedImages[id]) ?? []
  const endings = useGameStore((s) => s.seenEndings?.[id]) ?? []
  const pending = episodesOf(id).filter((ep) => !completed.includes(ep))
  const done = episodesOf(id).filter((ep) => completed.includes(ep))

  const card = (ep, i) => {
    const meta = EPISODES[ep]
    const isDone = completed.includes(ep)
    const multi = meta.modes.includes('multi')
    const images = GALLERY_IMAGES.filter((g) => g.episode === ep && g.routes.includes(id))
    const got = images.filter((g) => unlocked.includes(g.id)).length
    const n = counts[ep] ?? 0
    const locked = !!meta.requiresEnding && !endings.some((k) => k.startsWith(`${meta.requiresEnding}:`))
    return (
      <div key={ep} style={{ display: 'flex', flexDirection: P ? 'column' : 'row', gap: P ? 14 : 22, marginTop: P ? 26 : 20, alignItems: 'stretch' }}>
        <div className="alt-photo" style={{ transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)` }}>
          <img src={EPISODE_COVERS[id]?.[ep] ?? EPISODE_COVERS.default[ep]} alt="" style={{ display: 'block', width: '100%', height: P ? 180 : 250, objectFit: 'cover', borderRadius: 3 }} />
        </div>
        <div className="edel-panel edel-hud" style={{ flex: 1, padding: P ? '18px 18px' : '24px 30px', boxShadow: '0 14px 34px rgba(0,0,0,.3)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 26 }}><span style={{ color: 'var(--acc-t)' }}>{getEpisodeLabel(ep)}</span></div>
          <div style={{ marginTop: 4, fontFamily: "'Space Mono', monospace", fontSize: 12, letterSpacing: '0.08em', color: '#c9c3e6' }}>Publicado el {meta.published}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            <span className="mode-tag" style={{ border: '1.5px dashed #fff', color: '#fff' }}>{meta.tag}</span>
            <span className="mode-tag" style={soloTag}>{multi ? 'En solitario' : 'Solo en solitario'}</span>
            {multi && <span className="mode-tag" style={{ background: 'var(--acc)', color: 'var(--acc-ink)' }}>Multijugador</span>}
          </div>
          <p style={{ margin: '14px 0 16px', fontSize: P ? 15 : 17, lineHeight: 1.5, color: '#c9c3e6', textWrap: 'pretty' }}>{getSynopsis(ep, id)}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14, marginTop: 'auto' }}>
            {meta.tag === 'Cuarta pared' && <Swap id={id} />}
            {images.length > 0 && <span style={ui({ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: '#cfb2ff' })}><Spark size={15} color="#cfb2ff" glow={false} /> Imágenes {got}/{images.length}</span>}
            <button className={`${isDone ? 'edel-ghost' : 'edel-btn'} edel-hud`} style={{ marginLeft: 'auto', padding: isDone ? '13px 28px' : '14px 36px', fontSize: 17, ...(P ? { flex: '1 0 100%', marginLeft: 0 } : null) }} disabled={locked} title={locked ? 'Se desbloquea al ver un final bueno' : undefined} onClick={() => !locked && play(ep)}>
              {locked ? '🔒 Ve un final bueno' : isDone ? 'Volver a jugar' : 'Jugar episodio'}
            </button>
          </div>
          {isDone && <div style={{ marginTop: 8, textAlign: 'right', fontSize: 14, color: '#c9c3e6' }}>Jugado <b style={{ color: '#cfb2ff' }}>{n} {n === 1 ? 'vez' : 'veces'}</b></div>}
        </div>
      </div>
    )
  }

  return (
    <RouteScreen active="episodeList">
      <div style={{ display: 'flex', flexDirection: P ? 'column' : 'row', alignItems: P ? 'stretch' : 'center', gap: P ? 6 : 0, justifyContent: 'space-between' }}>
        <span style={{ fontFamily: "'Caveat', cursive", fontWeight: 700, fontSize: 30, color: 'var(--acc-t)' }}>Ruta de {route.player}</span>
        <RouteTabs />
      </div>
      {pending.length > 0 ? (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: P ? 6 : 14, marginTop: 10 }}>
            <span className="alt-pill dashed">Al otro lado de la cuarta pared</span>
            <span style={{ fontStyle: 'italic', fontSize: 14, color: '#c9c3e6' }}>Aquí las jugadoras relevan a las protagonistas</span>
          </div>
          {pending.map(card)}
        </>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '26px 60px' }}>
          <div className="edel-panel edel-hud" style={{ width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}><Spark size={32} color="#ff5fd0" /></div>
          <h2 className="alt-h2" style={{ fontSize: 36 }}>No hay más episodios disponibles por ahora</h2>
          <p style={{ margin: '10px 0 0', fontSize: 16, color: '#c9c3e6' }}>Vuelve pronto para continuar la historia.</p>
        </div>
      )}
      {done.length > 0 && (
        <>
          <div style={{ marginTop: 34 }}><span className="alt-pill">Episodios terminados</span></div>
          {done.map(card)}
        </>
      )}
    </RouteScreen>
  )
}
