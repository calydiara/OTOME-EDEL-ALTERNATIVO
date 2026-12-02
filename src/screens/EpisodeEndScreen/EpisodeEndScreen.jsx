import { useEffect } from 'react'
import { useGameStore } from '../../store/gameStore'
import { EPISODES, getEpisodeLabel } from '../../constants/episodes'
import { isNpcPov } from '../../constants/characters'
import { AltLogo, EdelBackdrop } from '../../components/Edel/Edel'
import { useRoom } from '../../multi/room'
import styles from './EpisodeEndScreen.module.css'

/**
 * Pantalla de fin de episodio. Minimalista: EDEL arriba del todo, título y
 * cuerpo (dos tipografías). Igual para protagonistas y NPC; en un POV de NPC
 * solo se puede volver a la selección.
 */
export default function EpisodeEndScreen() {
  const setScreen         = useGameStore((s) => s.setScreen)
  const completeEpisode   = useGameStore((s) => s.completeEpisode)
  const saveProgress      = useGameStore((s) => s.saveProgress)
  const selectedEpisode   = useGameStore((s) => s.selectedEpisode)
  const protagonistId     = useGameStore((s) => s.protagonistId)
  const multi             = useRoom((s) => s.status !== 'off' && !!s.progress.run)
  const isNpcRoute        = isNpcPov(protagonistId)

  useEffect(() => {
    completeEpisode(selectedEpisode)
    saveProgress()
  }, [])


  return (
    <div className={`edel-screen edel-cursor ${styles.screen}`}>
      <EdelBackdrop circuits={false} />
      <div className={styles.wordmark}><AltLogo size={40} as="div" /></div>

      <div className={styles.content}>
        <p className={styles.label}>{getEpisodeLabel(selectedEpisode)}</p>
        <h1 className={styles.title}>Fin</h1>
        <p className={styles.subtitle}>
          {isNpcRoute
            ? 'POV de prueba · creado por una IA a partir de la historia'
            : EPISODES[selectedEpisode]?.endSubtitle ?? 'Universidad Somnia · Guadalajara'}
        </p>

        {multi ? (
          <div className={styles.buttons}>
            <button className={`${styles.btn} ${styles.main}`} onClick={() => setScreen('multiRoom')}>Volver a la sala</button>
          </div>
        ) : isNpcRoute ? (
          <div className={styles.buttons}>
            <button className={`${styles.btn} ${styles.main}`} onClick={() => setScreen('protagonistSelect')}>
              Elegir protagonista
            </button>
          </div>
        ) : (
          <>
            <div className={styles.buttons}>
              <button className={styles.btn} onClick={() => setScreen('characters')}>Ver personajes</button>
              <button className={styles.btn} onClick={() => setScreen('gallery')}>Ver galería</button>
              <button className={`${styles.btn} ${styles.main}`} onClick={() => setScreen('episodeList')}>Lista de episodios</button>
            </div>

            <button className={styles.change} onClick={() => setScreen('protagonistSelect')}>
              Cambiar protagonista
            </button>
          </>
        )}
      </div>

    </div>
  )
}
