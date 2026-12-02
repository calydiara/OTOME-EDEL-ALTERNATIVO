import { useGameStore } from '../../store/gameStore'
import { PARTIES, leader, shownAffinity } from '../../utils/routeResolvers'
import { characterName } from '../../hooks/useScene'
import { PARTY_LABEL, PARTY_COLOR, A_PARTY, TOWARDS_PARTY, themeLabel, largestRemainder } from '../../constants/summary29n'
import styles from './Summary29N.module.css'

/**
 * «Así ha quedado tu afinidad» (guiones v16, Mecánica · 9 y escena 15.4):
 * qué parte de las respuestas fue a cada partido (orden fijo, resto mayor,
 * sin el desempate), en qué temas coincidió con cada uno y, aparte, la
 * afinidad con cada personaje.
 */
export default function Summary29N({ engine = {}, onContinue }) {
  const flags = useGameStore((s) => s.runFlags)
  const voted = leader(flags, 'last')

  // Decisiones jugadas (registro_temas) en orden: [{ dnum, theme, party }]
  const played = Object.entries(engine.themes ?? {})
    .map(([dnum, theme]) => ({ dnum: Number(dnum), theme, party: flags[`ans_${dnum}`] }))
    .filter((r) => r.party)
    .sort((a, b) => a.dnum - b.dnum)
  const n = played.length
  const counts = Object.fromEntries(PARTIES.map((p) => [p, 0]))
  for (const r of played) counts[r.party]++
  const pct = largestRemainder(counts)

  // Los dos temas con más respuestas de cada partido (empate: el que salió antes)
  const topThemes = (p) => {
    const by = new Map()
    for (const r of played.filter((x) => x.party === p)) {
      const t = by.get(r.theme) ?? { theme: r.theme, n: 0, first: r.dnum }
      t.n++
      by.set(r.theme, t)
    }
    return [...by.values()].sort((a, b) => b.n - a.n || a.first - b.first).slice(0, 2).map((t) => themeLabel(t.theme))
  }

  // Desempate de la llamada de la noche
  let tieLine = null
  if (flags.empate) {
    tieLine = (flags.tie_n ?? 2) > 2
      ? `Había empate. La llamada de la noche lo deshizo hacia ${TOWARDS_PARTY[voted]}.`
      : `Había empate entre ${PARTY_LABEL[flags.tie_a]} y ${PARTY_LABEL[flags.tie_b]}. La llamada de la noche lo deshizo hacia ${TOWARDS_PARTY[voted]}.`
  }

  // Afinidad con cada personaje (el reparto de la ruta y los cameos que han salido)
  const met = Object.keys(flags).filter((k) => k.startsWith('met_')).map((k) => k.slice(4))
  const people = [...new Set([...(engine.cast ?? []), ...met])]
    .map((id) => ({ id, v: shownAffinity(flags[`af_${id}`]) }))
    .sort((a, b) => b.v - a.v)

  return (
    <div className={`edel-cursor ${styles.screen}`} onClick={(e) => e.stopPropagation()}>
      <div className={styles.card}>
        <h2 className={styles.title}>Así ha quedado tu afinidad</h2>
        <p className={styles.subtitle}>
          Has votado {A_PARTY[voted] ?? ''}. Esto es con quién has ido coincidiendo en las {n} decisiones,
          aunque al final hayas votado a uno.
        </p>

        <div className={styles.cols}>
          <section className={styles.col}>
            {PARTIES.map((p) => {
              const themes = topThemes(p)
              return (
                <div key={p} className={styles.party}>
                  <div className={styles.partyRow}>
                    <span className={styles.partyName}>{PARTY_LABEL[p]}</span>
                    <span className={styles.partyTrack}>
                      <span style={{ width: `${pct[p]}%`, background: PARTY_COLOR[p] }} />
                    </span>
                    <b className={styles.partyPct}>{pct[p]} %</b>
                  </div>
                  {p === voted && <span className={styles.votedHere}>Has votado aquí</span>}
                  <p className={styles.partyThemes}>
                    {themes.length === 0
                      ? 'En esta partida no has coincidido con este partido.'
                      : `Has coincidido sobre todo en: ${themes.join(' y ')}.`}
                  </p>
                </div>
              )
            })}
            {tieLine && <p className={styles.text}>{tieLine}</p>}
          </section>

          <section className={styles.col}>
            <h3 className={styles.h3}>Con cada personaje</h3>
            <div className={styles.people}>
              {people.map((p) => (
                <div key={p.id} className={styles.person}>
                  <span className={styles.personName}>{characterName(p.id)}</span>
                  <span className={styles.personTrack}>
                    <span className={`${styles.personFill} ${p.v < 0 ? styles.personNeg : ''}`}
                      style={{ width: `${Math.min(100, Math.abs(p.v))}%` }} />
                  </span>
                  <b className={styles.personVal}>{p.v < 0 ? `−${Math.abs(p.v)}` : p.v}</b>
                </div>
              ))}
            </div>
          </section>
        </div>

        <p className={styles.note}>
          Esto es orientativo: solo puntúan estos cuatro partidos, y en tu provincia se presentan más. Si quieres
          formarte una opinión, lo más fiable es leer los programas y la lista de la JEC.
        </p>
        <button type="button" className={styles.btn} onClick={onContinue} autoFocus>FIN</button>
      </div>
    </div>
  )
}
