import { useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { galleryEpisodesOf, getEpisodeLabel, isMultiOnly } from '../../constants/episodes'
import { GALLERY_IMAGES } from '../../constants/galleryImages'
import { ENDINGS, ENDINGS_REWARD } from '../../constants/endings'
import { routeOf } from '../../constants/theme'
import { LockIcon, Spark } from '../../components/Edel/Edel'
import { RouteScreen, RouteTabs, usePlayEpisode, useRouteId } from '../../components/RouteScreen'
import { usePortraitMenu } from '../../hooks/useMobileLandscape'

const ui = (o) => ({ fontFamily: "'Nunito', sans-serif", fontWeight: 800, ...o })
const overlay = { position: 'absolute', inset: 0, zIndex: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(90% 80% at 50% 50%, rgba(37,38,90,.75), rgba(14,14,40,.95))', color: '#f4efff' }

export default function GalleryScreen() {
  const id = useRouteId()
  const play = usePlayEpisode()
  const P = usePortraitMenu()
  const unlocked = useGameStore((s) => s.unlockedImages[id]) ?? []
  const counts = useGameStore((s) => s.episodePlayCounts[id]) ?? {}
  const [viewing, setViewing] = useState(null)
  const [locked, setLocked] = useState(false)
  const seen = useGameStore((s) => s.seenEndings?.[id]) ?? []
  const endings = ENDINGS[id] ?? []
  const seenCount = endings.filter(([k]) => seen.includes(k)).length
  const reward = endings.length > 0 && seenCount === endings.length ? ENDINGS_REWARD[id] : null

  return (
    <>
      <RouteScreen active="gallery">
        <div style={{ display: 'flex', flexDirection: P ? 'column' : 'row', alignItems: P ? 'stretch' : 'center', gap: P ? 8 : 0, justifyContent: 'space-between' }}>
          <h2 className="alt-h2" style={{ fontSize: P ? 30 : 42, textShadow: '0 0 22px rgba(var(--acc-rgb),.45)' }}>Mis imágenes <span style={{ fontFamily: "'Caveat', cursive", fontSize: 30, color: 'var(--acc-t)', textShadow: 'none' }}>· Ruta de {routeOf(id).player}</span></h2>
          <RouteTabs />
        </div>
        {endings.length > 0 && (
          <section style={{ marginTop: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span className="alt-pill" style={{ fontSize: 24, padding: '10px 22px' }}>Finales</span>
              <span style={ui({ padding: '8px 14px', border: `1.5px solid ${seenCount ? '#cfb2ff' : 'rgba(var(--acc-rgb),.45)'}`, color: seenCount ? '#cfb2ff' : '#8f8bb8', fontSize: 14 })}>{seenCount} / {endings.length}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: P ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: P ? 10 : 14, marginTop: 20 }}>
              {endings.map(([k, label]) => {
                const ok = seen.includes(k)
                return (
                  <div key={k} style={ui({ padding: '14px 12px', textAlign: 'center', fontSize: 15, border: `1.5px solid ${ok ? '#cfb2ff' : 'rgba(143,139,184,.35)'}`, background: ok ? 'rgba(207,178,255,.12)' : 'rgba(30,30,72,.6)', color: ok ? '#f4efff' : '#6f6b94' })}>
                    {ok ? label : '???'}
                  </div>
                )
              })}
            </div>
            {reward ? (
              <div className="edel-panel" style={{ marginTop: 20, padding: P ? '16px 18px' : '22px 30px' }}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 24, color: 'var(--acc-t)' }}>{reward.title}</div>
                {reward.lines.map((l, i) => (
                  <p key={i} style={{ margin: '10px 0 0', fontStyle: 'italic', fontSize: i ? 20 : 16, lineHeight: 1.5, color: i ? '#f4efff' : '#c9c3e6', fontFamily: i ? "'Caveat', cursive" : undefined }}>{l}</p>
                ))}
              </div>
            ) : (
              <div style={ui({ marginTop: 14, fontSize: 14, color: '#8f8bb8' })}>Se marcan al terminar el capítulo 3 del episodio final. Si los ves todos, hay una recompensa.</div>
            )}
          </section>
        )}
        {galleryEpisodesOf(id).filter((ep) => GALLERY_IMAGES.some((g) => g.episode === ep && g.routes.includes(id))).map((ep) => {
          const items = GALLERY_IMAGES.filter((g) => g.episode === ep && g.routes.includes(id))
          const got = items.filter((g) => unlocked.includes(g.id)).length
          const n = counts[ep] ?? 0
          return (
            <section key={ep} style={{ marginTop: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="alt-pill" style={{ fontSize: 24, padding: '10px 22px' }}>{getEpisodeLabel(ep)}</span>
                <span style={ui({ padding: '8px 14px', border: `1.5px solid ${got ? '#cfb2ff' : 'rgba(var(--acc-rgb),.45)'}`, color: got ? '#cfb2ff' : '#8f8bb8', fontSize: 14 })}>{got} / {items.length}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 26 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: P ? 18 : 34 }}>
                  {items.map((g, i) => {
                    const rot = { transform: `rotate(${i % 2 ? 3 : -3}deg)` }
                    return unlocked.includes(g.id) ? (
                      <button key={g.id} onClick={() => setViewing(g)} aria-label={g.title}
                        style={{ ...rot, background: '#fff', padding: '12px 12px 10px', borderRadius: 4, boxShadow: '0 14px 34px rgba(120,30,90,.3)' }}>
                        <img src={`/assets/gallery/${g.file}`} alt="" style={{ display: 'block', width: P ? 150 : 220, height: P ? 180 : 260, objectFit: 'cover', objectPosition: '50% 20%' }} />
                        <span style={{ display: 'block', marginTop: 6, fontFamily: "'Caveat', cursive", fontWeight: 700, fontSize: 22, color: '#2b2a62' }}>{g.title}</span>
                      </button>
                    ) : (
                      <button key={g.id} onClick={() => setLocked(true)} aria-label="Imagen no conseguida"
                        style={{ ...rot, position: 'relative', width: P ? 150 : 176, height: P ? 190 : 224, background: 'linear-gradient(160deg, rgba(52,51,109,.9), rgba(30,30,72,.95))', border: '1.5px solid rgba(var(--acc-rgb),.45)', boxShadow: '0 12px 28px rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Spark size={18} color="var(--acc)" glow={false} style={{ position: 'absolute', top: 16, left: 18, opacity: 0.6 }} />
                        <Spark size={22} color="#cfb2ff" glow={false} style={{ position: 'absolute', bottom: 18, right: 20, opacity: 0.5 }} />
                        <LockIcon size={40} stroke="var(--acc)" width={1.6} />
                      </button>
                    )
                  })}
                </div>
                {isMultiOnly(ep)
                  ? <div style={ui({ marginTop: 24, fontSize: 15, color: '#cfb2ff' })}>Se juega en multijugador, desde una sala</div>
                  : <button className={n ? 'edel-btn' : 'edel-ghost'} style={{ marginTop: 24, padding: '14px 36px', fontSize: 16 }} onClick={() => play(ep)}>{n ? 'Volver a jugar el episodio' : 'Jugar episodio'}</button>}
                <div style={{ marginTop: 10, fontSize: 15, color: '#c9c3e6' }}>Episodio jugado <b style={{ color: '#cfb2ff' }}>{n} {n === 1 ? 'vez' : 'veces'}</b></div>
              </div>
            </section>
          )
        })}
      </RouteScreen>
      {viewing && (
        <div style={overlay} onClick={() => setViewing(null)} role="dialog" aria-label={viewing.title}>
          <img src={`/assets/gallery/${viewing.file}`} alt={viewing.title} style={{ maxWidth: P ? '92%' : 1100, maxHeight: P ? '78%' : 680, border: P ? '6px solid #fff' : '10px solid #fff', boxShadow: '0 30px 80px rgba(0,0,0,.6)' }} />
          <p style={ui({ marginTop: 14, fontSize: 13, color: '#c9c3e6' })}>{viewing.title} · {viewing.subtitle} — toca para cerrar</p>
        </div>
      )}
      {locked && (
        <div style={overlay} role="dialog" aria-label="Imagen no conseguida">
          <div className="edel-panel edel-hud" style={{ width: P ? 360 : 560, height: P ? 300 : 338, padding: P ? 18 : 0, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, textAlign: 'center' }}>
            <div style={{ width: 78, height: 78, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid rgba(255,95,208,.45)', background: 'rgba(255,95,208,.08)' }}><LockIcon stroke="#ff5fd0" /></div>
            <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: 30 }}>Imagen no conseguida</div>
            <div style={{ fontFamily: "'Nunito', sans-serif", fontSize: 14, color: '#c9c3e6', maxWidth: 380 }}>Esta vez la historia fue por otro lado y la imagen se quedó sin hacer.</div>
          </div>
          <button className="edel-ghost edel-hud" style={{ marginTop: 26, padding: '14px 44px', fontSize: 16 }} onClick={() => setLocked(false)}>Continuar</button>
        </div>
      )}
    </>
  )
}
