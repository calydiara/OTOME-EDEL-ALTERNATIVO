import styles from './SpecialNotice.module.css'

/**
 * Aviso previo a un POV de NPC (prueba). Se muestra cada vez que se entra en
 * la partida y solo se pasa con «Continuar».
 */
export default function NpcPovNotice({ onContinue }) {
  return (
    <div className={`edel-cursor ${styles.screen}`}>
      <div className={styles.card} role="dialog" aria-labelledby="npc-notice-title">
        <h2 id="npc-notice-title" className={styles.title}>Antes de empezar</h2>
        <p>
          Este POV no es real: ha sido creado por una IA a partir de la historia.
        </p>
        <p>
          No forma parte de la campaña original. Es una prueba de cómo se podría
          vivir un episodio desde el punto de vista de un NPC.
        </p>
        <button type="button" className={styles.btn} onClick={onContinue} autoFocus>
          Continuar
        </button>
      </div>
    </div>
  )
}
