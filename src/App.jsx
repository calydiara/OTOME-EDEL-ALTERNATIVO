import { useEffect, useRef, useState } from 'react'
import { resumeRoom } from './multi/room'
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
import { isMobileLandscape, isMobilePortrait, MOBILE_UI_SCALE } from './hooks/useMobileLandscape'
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

/**
 * Tamaño real de la pantalla. Algunos navegadores integrados (WhatsApp, Google)
 * dan un `innerHeight` desfasado al cargar; una capa fija a pantalla completa
 * mide el alto de verdad.
 */
function measureViewport(probe) {
  const W = window.innerWidth
  let H = window.innerHeight
  if (probe) {
    const r = probe.getBoundingClientRect()
    if (r.height > 0) H = r.height
  }
  return { W, H }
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
  const probeRef = useRef(null)
  const audioRef = useRef(null)
  const trackRef = useRef(null)
  const sceneId = useGameStore((s) => s.sceneId)
  // Episodio final: en cuanto el final queda fijado suena su música (si el archivo existe)
  const finalMusic = useGameStore((s) => (/^ep[fi]_/.test(s.sceneId ?? '') ? s.runFlags.mp_musica ?? null : null))
  const missingRef = useRef(new Set())
  const [missingTick, setMissingTick] = useState(0)
  // Móvil en vertical: el lienzo es horizontal (16:10), así que se sugiere girar el teléfono
  const [portraitPhone, setPortraitPhone] = useState(false)
  const [hintDismissed, setHintDismissed] = useState(false)

  useEffect(() => {
    initSession()
    resumeRoom().catch(() => {})
  }, [initSession])

  useEffect(() => {
    // El especial del episodio 4 tiene su propia música; el resto, la general
    const finalSrc = finalMusic ? `/assets/music/final_edel-alt_${finalMusic}.mp3` : null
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

  const expanded = useGameStore((s) => s.expanded)

  // Si se sale de pantalla completa (Esc), la partida vuelve a su marco
  useEffect(() => {
    const onFs = () => { if (!document.fullscreenElement && useGameStore.getState().expanded) useGameStore.setState({ expanded: false }) }
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  // Al empezar (o volver a) la partida en vertical, se vuelve a sugerir girar el móvil
  useEffect(() => { if (currentScreen === 'game') setHintDismissed(false) }, [currentScreen, runKey])

  useEffect(() => {
    function applyScale() {
      const el = ref.current
      if (!el) return
      for (const k of ['portrait', 'mobile', 'expanded', 'pmenu']) delete el.dataset[k]
      el.style.width = ''
      el.style.height = ''
      const { W, H } = measureViewport(probeRef.current)
      const game = currentScreen === 'game'
      const fit = (w, h, scale, dx = 0, dy = 0) => {
        el.style.width = `${w}px`
        el.style.height = `${h}px`
        el.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`
      }

      if (isMobilePortrait()) {
        if (game) {
          // Partida en vertical: diseño propio de 360 de ancho (debajo del aviso de girar)
          const scale = W / 360
          const canvasH = H / scale
          fit(360, canvasH, scale)
          el.style.setProperty('--portrait-canvas-h', `${canvasH}px`)
          // Personajes: un chico (1020 px) ocupa como mucho el 62 % del alto
          el.style.setProperty('--portrait-sprite-scale', String(Math.min(0.5, (canvasH * 0.62) / 1020)))
          el.dataset.portrait = '1'
        } else {
          // Menús en vertical: lienzo estrecho (430 de ancho) con diseño en columna
          const scale = W / 430
          fit(430, H / scale, scale)
          el.dataset.pmenu = '1'
        }
        setPortraitPhone(game)
        return
      }
      setPortraitPhone(false)

      if (isMobileLandscape()) {
        // Móvil en horizontal: la escena a pantalla completa, con los textos un 30 % más grandes
        const scale = H / GAME_H
        fit(Math.max(GAME_W, W / scale), GAME_H, scale)
        el.dataset.mobile = '1'
        return
      }

      if (game && expanded) {
        // Escritorio agrandado: misma disposición que el móvil en horizontal, con el lienzo
        // más alto (los textos quedan a su tamaño normal). Los fondos miden 1600 × 900: en
        // pantallas muy grandes la escena no pasa de 2000 × 1250 para que no se pixelen.
        const LH = Math.round(GAME_H * MOBILE_UI_SCALE)
        const LW = Math.round(LH * GAME_W / GAME_H)
        const dw = Math.min(W, 2000)
        const dh = Math.min(H, 1250)
        const scale = Math.min(dw / LW, dh / LH)
        fit(dw / scale, dh / scale, scale, (W - dw) / 2, (H - dh) / 2)
        el.dataset.mobile = '1'
        el.dataset.expanded = '1'
        return
      }

      // Escritorio: el lienzo se estira hasta los bordes (sin franjas); el contenido va centrado
      const scale = Math.min(W / GAME_W, H / GAME_H)
      fit(W / scale, H / scale, scale)
    }
    applyScale()
    // Los navegadores integrados ajustan su barra después de cargar: se vuelve a medir
    const timers = [150, 500, 1200].map((ms) => setTimeout(applyScale, ms))
    const vv = window.visualViewport
    window.addEventListener('resize', applyScale)
    window.addEventListener('orientationchange', applyScale)
    window.addEventListener('pageshow', applyScale)
    vv?.addEventListener('resize', applyScale)
    const ro = typeof ResizeObserver !== 'undefined' && probeRef.current ? new ResizeObserver(applyScale) : null
    ro?.observe(probeRef.current)
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('resize', applyScale)
      window.removeEventListener('orientationchange', applyScale)
      window.removeEventListener('pageshow', applyScale)
      vv?.removeEventListener('resize', applyScale)
      ro?.disconnect()
    }
  }, [currentScreen, expanded])

  return (
    <>
      <div ref={probeRef} className={styles.probe} aria-hidden="true" />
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
            <p className={styles.rotateText}>El episodio se ve a pantalla completa en horizontal.</p>
            <button className={`edel-ghost ${styles.rotateBtn}`} onClick={() => setHintDismissed(true)}>
              Seguir en vertical
            </button>
          </div>
        </div>
      )}
    </>
  )
}
