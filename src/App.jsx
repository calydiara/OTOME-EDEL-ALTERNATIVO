import { useEffect, useRef, useState } from 'react'
import { useGameStore } from './store/gameStore'
import LobbyScreen from './screens/LobbyScreen/LobbyScreen'
import { MultiNameScreen, MultiRoomScreen } from './screens/MultiScreens/MultiScreens'
import EpisodeListScreen from './screens/EpisodeListScreen/EpisodeListScreen'
import ProtagonistSelect from './screens/ProtagonistSelect/ProtagonistSelect'
import CharactersScreen from './screens/CharactersScreen/CharactersScreen'
import GameScreen from './screens/GameScreen/GameScreen'
import EpisodeEndScreen from './screens/EpisodeEndScreen/EpisodeEndScreen'
import GalleryScreen from './screens/GalleryScreen/GalleryScreen'
import CreditsScreen from './screens/CreditsScreen/CreditsScreen'
import { isMobileLandscape, isMobilePortrait } from './hooks/useMobileLandscape'
import styles from './App.module.css'

const MUSIC_SRC = '/assets/music/OTOME EDEL.mp3'
// Música propia solo del especial «Cuarta Pared» (escenas *_especial);
// el resto de episodios, especiales incluidos, usan la general
const SPECIAL_MUSIC_SRC = '/assets/music/ep4_especial_cuarta_pared.mp3'
const SPECIAL_SCENE_RE = /_especial$/

const GAME_W = 1280
const GAME_H = 800

const SCREENS = {
  lobby: LobbyScreen,
  multiName: MultiNameScreen,
  multiRoom: MultiRoomScreen,
  protagonistSelect: ProtagonistSelect,
  episodeList: EpisodeListScreen,
  characters: CharactersScreen,
  game: GameScreen,
  episodeEnd: EpisodeEndScreen,
  gallery: GalleryScreen,
  credits: CreditsScreen,
}

export default function App() {
  const currentScreen = useGameStore((s) => s.currentScreen)
  const volume = useGameStore((s) => s.volume)
  const authLoading = useGameStore((s) => s.authLoading)
  const initSession = useGameStore((s) => s.initSession)
  const gameBehind = useGameStore((s) => s.gameBehind)
  const runKey = useGameStore((s) => s.runKey)
  const Screen = SCREENS[currentScreen] ?? LobbyScreen
  const ref = useRef(null)
  const audioRef = useRef(null)
  const trackRef = useRef(null)
  const sceneId = useGameStore((s) => s.sceneId)
  // Episodio final: en cuanto el final queda fijado suena su música (si el archivo existe)
  const finalMusic = useGameStore((s) => (s.sceneId?.startsWith('epf_') ? s.runFlags.mp_musica ?? null : null))
  const missingRef = useRef(new Set())
  const [missingTick, setMissingTick] = useState(0)
  // Móvil en vertical: el lienzo es horizontal (16:10), así que se sugiere girar el teléfono
  const [portraitPhone, setPortraitPhone] = useState(false)
  const [hintDismissed, setHintDismissed] = useState(false)

  useEffect(() => {
    initSession()
  }, [initSession])

  useEffect(() => {
    // El especial del episodio 4 tiene su propia música; el resto, la general
    const finalSrc = finalMusic ? `/assets/audio/final_edel-alt_${finalMusic}.mp3` : null
    const src = finalSrc && !missingRef.current.has(finalSrc) ? finalSrc
      : SPECIAL_SCENE_RE.test(sceneId ?? '') ? SPECIAL_MUSIC_SRC : MUSIC_SRC

    if (audioRef.current && trackRef.current !== src) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (!audioRef.current) {
      const audio = new Audio(src)
      trackRef.current = src
      if (src === finalSrc) {
        // Si la pista del final todavía no está subida, se vuelve a la general
        audio.addEventListener('error', () => { missingRef.current.add(src); setMissingTick((t) => t + 1) }, { once: true })
      }
      audio.loop = true
      audio.volume = volume
      audioRef.current = audio
    }

    const audio = audioRef.current
    const inEpisode = currentScreen === 'game' || gameBehind

    if (inEpisode) {
      audio.play().catch(() => {})
    } else {
      audio.pause()
      audio.currentTime = 0
    }
  }, [currentScreen, gameBehind, sceneId, finalMusic, missingTick])

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  useEffect(() => {
    function applyScale() {
      if (!ref.current) return
      delete ref.current.dataset.portrait
      ref.current.style.height = ''
      if (currentScreen === 'game' && isMobilePortrait()) {
        // Móvil en vertical: la partida tiene su propio diseño (360 px de ancho)
        const scale = window.innerWidth / 360
        ref.current.style.width = '360px'
        ref.current.style.height = `${window.innerHeight / scale}px`
        ref.current.style.transform = `scale(${scale})`
        ref.current.dataset.portrait = '1'
        delete ref.current.dataset.mobile
        setPortraitPhone(false)
        return
      }
      if (isMobileLandscape() && window.innerWidth / window.innerHeight >= GAME_W / GAME_H) {
        // Móvil en horizontal: el lienzo se ajusta al alto y se estira a lo ancho,
        // así el fondo ocupa toda la pantalla (sin franjas negras a los lados)
        const scale = window.innerHeight / GAME_H
        ref.current.style.width = `${window.innerWidth / scale}px`
        ref.current.style.transform = `scale(${scale})`
        ref.current.dataset.mobile = '1'
      } else {
        const scale = Math.min(window.innerWidth / GAME_W, window.innerHeight / GAME_H)
        const offsetX = (window.innerWidth - GAME_W * scale) / 2
        const offsetY = (window.innerHeight - GAME_H * scale) / 2
        ref.current.style.width = ''
        ref.current.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`
        delete ref.current.dataset.mobile
      }
      setPortraitPhone(window.innerWidth < 700 && window.innerHeight > window.innerWidth)
    }
    applyScale()
    window.addEventListener('resize', applyScale)
    return () => window.removeEventListener('resize', applyScale)
  }, [currentScreen])

  return (
    <>
      <div ref={ref} className={styles.viewport}>
        {!authLoading && (currentScreen === 'game' || gameBehind) && (
          <div className={styles.menuZoom} style={{ zoom: 1, ...(currentScreen === 'game' ? null : { display: 'none' }) }}><GameScreen key={runKey} /></div>
        )}
        {!authLoading && currentScreen !== 'game' && <div className={styles.menuZoom}><Screen /></div>}
      </div>

      {portraitPhone && !hintDismissed && (
        <div className={styles.rotateHint} role="dialog" aria-label="Gira el móvil">
          <div className={`edel-sky ${styles.rotateSky}`} />
          <div className={styles.rotateBox}>
            <svg viewBox="0 0 64 64" aria-hidden="true" className={styles.rotateIcon}>
              <rect x="20" y="6" width="24" height="42" rx="4" />
              <path d="M32 42h.01" />
              <path d="M10 54c6 6 14 8 22 6M54 54c-6 6-14 8-22 6" className={styles.rotateArrow} />
              <path d="M10 50v5h5M54 50v5h-5" className={styles.rotateArrow} />
            </svg>
            <p className={styles.rotateTitle}>Gira el móvil</p>
            <p className={styles.rotateText}>EDEL alternativo se juega mejor en horizontal.</p>
            <button className={`edel-ghost ${styles.rotateBtn}`} onClick={() => setHintDismissed(true)}>
              Seguir en vertical
            </button>
          </div>
        </div>
      )}
    </>
  )
}
