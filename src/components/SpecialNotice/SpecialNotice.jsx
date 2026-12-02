import styles from './SpecialNotice.module.css'

/** «**texto**» → <b>texto</b> (únicos estilos que llevan los avisos). */
function withBold(text) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))
}

/**
 * Aviso previo a un episodio especial. Se muestra antes de la primera escena
 * y solo se pasa con el botón. Minimalista: un título y un cuerpo de texto.
 *
 * Sin `notice`, el del especial privado del episodio 4. Con `notice`
 * ({ title, kicker?, paragraphs, button }), el que define el episodio.
 */
export default function SpecialNotice({ onContinue, notice = null }) {
  if (notice) {
    return (
      <div className={`edel-cursor ${styles.screen}`}>
        <div className={styles.card} role="dialog" aria-labelledby="special-notice-title">
          {notice.kicker && <p className={styles.kicker}>{notice.kicker}</p>}
          <h2 id="special-notice-title" className={styles.title}>{notice.title}</h2>
          {notice.paragraphs.map((p, i) => <p key={i}>{withBold(p)}</p>)}
          <button type="button" className={styles.btn} onClick={onContinue} autoFocus>
            {notice.button ?? 'Continuar'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`edel-cursor ${styles.screen}`}>
      <div className={styles.card} role="dialog" aria-labelledby="special-notice-title">
        <h2 id="special-notice-title" className={styles.title}>Antes de empezar</h2>
        <p>
          Este episodio es un especial privado: una versión adaptada del episodio 4 de la partida
          de rol de EDEL, hecha solo para sus jugadoras.
        </p>
        <p>
          Contiene imágenes de las jugadoras y guiños a su vida real. Las personas reales que
          aparecen lo hacen como personajes de ficción, y lo que ocurre en el episodio es ficción.
        </p>
        <p>
          No reproduce conversaciones privadas: son recuerdos y anécdotas reinterpretados para el
          juego, con cariño.
        </p>
        <p>
          El juego está alojado en un espacio protegido con contraseña y no es público. Por favor,
          no compartas el enlace, la contraseña ni capturas fuera del grupo.
        </p>
        <p>Si algo no te encaja o prefieres que se cambie, se cambia.</p>
        <button type="button" className={styles.btn} onClick={onContinue} autoFocus>
          Continuar
        </button>
      </div>
    </div>
  )
}
