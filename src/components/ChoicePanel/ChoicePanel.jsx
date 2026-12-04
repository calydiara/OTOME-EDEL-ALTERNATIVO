import { useEffect, useMemo, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { routeOf } from '../../constants/theme'
import { canAskVote } from '../../utils/routeResolvers'
import { evalExpr } from '../../multi/final'
import styles from './ChoicePanel.module.css'

const LETTERS = ['A', 'B', 'C', 'D', 'E']

/** ¿Se enseña esta opción con los flags de la partida? */
function visible(c, flags) {
  if (c.hideIf && flags[c.hideIf]) return false
  // showIfParty: solo si ese partido está entre los empatados (desempate de la noche)
  if (c.showIfParty && c.showIfParty !== flags.tie_a && c.showIfParty !== flags.tie_b) return false
  // showIfRoleIn: solo si quien ocupa ese papel tiene respuesta
  if (c.showIfRoleIn && !c.showIfRoleIn.ids.includes(flags[`role_${c.showIfRoleIn.role}`])) return false
  // showIfAsk: pregunta del voto, solo con más del 50 % de afinidad
  if (c.showIfAsk && !canAskVote(flags, c.showIfAsk)) return false
  return true
}

export default function ChoicePanel({ choices: allChoices = [], text = null, heading = null, shuffle = false, nodeId = null, timer = 0, timeout = 0, paused = false, onChoice }) {
  const protagonistId = useGameStore((s) => s.protagonistId)
  const runFlags = useGameStore((s) => s.runFlags)
  // Decisión con tiempo: al agotarse cuenta como la opción `timeout` (un fallo)
  const [left, setLeft] = useState(timer)
  const expire = useRef(null)
  expire.current = () => onChoice(allChoices[timeout])
  useEffect(() => { setLeft(timer) }, [nodeId, timer])
  useEffect(() => {
    if (!timer || paused) return undefined
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(t)
  }, [nodeId, timer, paused])
  useEffect(() => { if (timer && left === 0) expire.current() }, [left, timer])
  // Orden barajado (estable mientras se ve la misma decisión): la posición no delata el partido
  const order = useMemo(() => {
    const idx = allChoices.map((_, i) => i)
    if (!shuffle) return idx
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[idx[i], idx[j]] = [idx[j], idx[i]]
    }
    return idx
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodeId, allChoices.length, shuffle])
  const choices = order.map((i) => allChoices[i]).filter((c) => c && visible(c, runFlags))
  if (!choices.length) return null

  const route = routeOf(protagonistId)

  return (
    <div className={`${styles.panel} ${choices.length > 5 ? styles.compact : ''}`}>
      <p className={styles.decideLabel} style={{ color: route.onDark }}>{heading ?? '¿QUÉ DECIDES?'}{timer > 0 && <b role="timer" style={{ marginLeft: 14, letterSpacing: '0.06em', fontSize: 18, color: left <= 10 ? '#ff8fa3' : '#fff' }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b>}</p>
      {text && <p className={styles.question}>{text}</p>}
      {choices.map((choice, i) => {
        // Episodio final: opción en gris (p. ej. «Ethan ya se lo ha prometido a Ayla»)
        const off = !!choice.disabledIf && !!evalExpr(choice.disabledIf, runFlags)
        return (
        <button
          key={i}
          className={styles.choice}
          disabled={off}
          title={off ? choice.disabledLabel : undefined}
          style={off ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
          onClick={() => { if (!off) onChoice(choice) }}
        >
          <span className={styles.letterBadge} style={{ background: route.ink }}>
            {LETTERS[i] ?? String.fromCharCode(65 + i)}
          </span>
          {choice.label}
          {off && choice.disabledLabel && <em style={{ display: 'block', fontSize: '0.8em', marginTop: 4 }}>{choice.disabledLabel}</em>}
        </button>
        )
      })}
    </div>
  )
}
