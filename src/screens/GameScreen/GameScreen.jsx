import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useGameStore } from '../../store/gameStore'
import { useScene } from '../../hooks/useScene'
import Background from '../../components/Background/Background'
import CharacterSprite from '../../components/CharacterSprite/CharacterSprite'
import DialogueBox from '../../components/DialogueBox/DialogueBox'
import ThoughtBox from '../../components/ThoughtBox/ThoughtBox'
import { useImmersive, useMobileLandscape, useMobilePortrait } from '../../hooks/useMobileLandscape'
import ChoicePanel from '../../components/ChoicePanel/ChoicePanel'
import AffinityMeter from '../../components/AffinityMeter/AffinityMeter'
import SpecialNotice from '../../components/SpecialNotice/SpecialNotice'
import PhoneCallOverlay, { PhoneIcon } from '../../components/PhoneCallOverlay/PhoneCallOverlay'
import ChatMessageOverlay, { ChatIcon } from '../../components/ChatMessageOverlay/ChatMessageOverlay'
import { GALLERY_IMAGES, getGalleryImage } from '../../constants/galleryImages'
import { EPISODES, getEpisodeLabel, getFirstScene } from '../../constants/episodes'
import CartelCard from '../../components/CartelCard/CartelCard'
import LoveMeter from '../../components/LoveMeter/LoveMeter'
import Gauge from '../../components/Gauge/Gauge'
import Summary29N from '../../components/Summary29N/Summary29N'
import { AltInline, AltLogo, LockIcon, PoweredBy, Spark } from '../../components/Edel/Edel'
import { getKeyDecisionsForScene } from '../../constants/keyDecisions'
import { isNpcPov } from '../../constants/characters'
import NpcPovNotice from '../../components/SpecialNotice/NpcPovNotice'
import { routeOf } from '../../constants/theme'
import { PartnerBadge, WaitPanel } from '../../multi/Multi'
import { pointOf } from '../../multi/sync'
import { leaveRoom, setProgress, useRoom } from '../../multi/room'
import { JointReveal, PartnerWait, SyncWait } from '../../multi/FinalPanels'
import { isFinalScene, mergePartner, publish } from '../../multi/final'
import GameShell, { BookList } from '../../components/GameShell/GameShell'
import { loadParts } from '../../utils/parts'
import { shownAffinity } from '../../utils/routeResolvers'
import styles from './GameScreen.module.css'


export default function GameScreen() {
  const sceneId            = useGameStore((s) => s.sceneId)
  const activeCharacterId  = useGameStore((s) => s.activeCharacterId)
  const imageReveal        = useGameStore((s) => s.imageReveal)
  // Orientación del recuerdo que se muestra (vertical u horizontal), para elegir el diseño de la tarjeta
  const [revealPortrait, setRevealPortrait] = useState(false)
  // «mobile»: disposición inmersiva (móvil en horizontal o escritorio agrandado)
  const mobile = useImmersive()
  const phoneLandscape = useMobileLandscape()
  const portraitPhone = useMobilePortrait()
  const layout = mobile ? 'landscape' : portraitPhone ? 'portrait' : 'desktop'
  const expanded = useGameStore((s) => s.expanded)
  const setExpanded = useGameStore((s) => s.setExpanded)
  const currentScreen = useGameStore((s) => s.currentScreen)
  useEffect(() => {
    const meta = imageReveal && imageReveal !== 'cg_bloqueado' ? getGalleryImage(imageReveal) : null
    if (!meta) { setRevealPortrait(false); return undefined }
    let cancelled = false
    const img = new Image()
    img.onload = () => { if (!cancelled) setRevealPortrait(img.naturalHeight > img.naturalWidth) }
    img.src = `/assets/gallery/${meta.file}`
    return () => { cancelled = true }
  }, [imageReveal])
  const clearImageReveal   = useGameStore((s) => s.clearImageReveal)
  // Al salir la imagen, un toque de lectura no la cierra sin verla (medio segundo de margen)
  const revealAt = useRef(0)
  useEffect(() => { if (imageReveal) revealAt.current = Date.now() }, [imageReveal])
  const closeReveal = () => { if (Date.now() - revealAt.current > 600) clearImageReveal() }
  const setScreen          = useGameStore((s) => s.setScreen)
  const saveProgress       = useGameStore((s) => s.saveProgress)
  const userId             = useGameStore((s) => s.userId)
  const volume             = useGameStore((s) => s.volume)
  const setVolume          = useGameStore((s) => s.setVolume)
  const phoneCallActive    = useGameStore((s) => s.phoneCallActive)
  const chatActive         = useGameStore((s) => s.chatActive)
  const protagonistId      = useGameStore((s) => s.protagonistId)
  const accent             = routeOf(protagonistId).border
  // Los POV de NPC (pruebas) tampoco tienen afinidad ni lista de episodios propia
  const isNpcRoute         = isNpcPov(protagonistId)
  // Los episodios especiales (id de escena acabado en _especial) no dan afinidad
  const isSpecialScene     = /_especial$/.test(sceneId ?? '')
  // Tampoco los especiales que no terminan en _especial (p. ej. «Domingo 29N»)
  const selectedEpisode    = useGameStore((s) => s.selectedEpisode)
  const isSpecialEpisode   = !!EPISODES[selectedEpisode]?.special
  const noAffinity         = isSpecialScene || isSpecialEpisode

  // Aviso propio del episodio (p. ej. «Domingo 29N»): solo antes de la primera escena
  // (puede ser uno para las dos o uno por protagonista: { soledad, ayla })
  const gameMode = useGameStore((s) => s.gameMode)
  const soloNotice = gameMode === 'solo' ? EPISODES[selectedEpisode]?.soloNotice : null
  const rawNotice = soloNotice ?? EPISODES[selectedEpisode]?.notice
  const episodeNotice = rawNotice && sceneId === getFirstScene(selectedEpisode, protagonistId, gameMode)
    ? (rawNotice.paragraphs ? rawNotice : rawNotice[protagonistId] ?? null) : null

  // Aviso previo (especial privado o POV de NPC): se enseña cada vez que se entra en la partida
  const [noticeOk, setNoticeOk] = useState(!isSpecialScene && !isNpcRoute && !episodeNotice)

  const glitchTick         = useGameStore((s) => s.glitchTick)
  const resetRunFlags      = useGameStore((s) => s.resetRunFlags)
  const [glitching, setGlitching] = useState(false)

  // Efecto glitch (episodios especiales): se activa cada vez que un nodo lo pide
  useEffect(() => {
    if (!glitchTick) return
    setGlitching(true)
    const t = setTimeout(() => setGlitching(false), 900)
    return () => clearTimeout(t)
  }, [glitchTick])

  // Al salir de la partida se descartan flags y retrato alternativo
  const endReplay          = useGameStore((s) => s.endReplay)
  const freezeAffinity     = useGameStore((s) => s.freezeAffinityToBackup)
  const resetCharacterLooks = useGameStore((s) => s.resetCharacterLooks)
  // Los looks de un especial (pelo corto, arc2…) no pasan a la historia principal
  const specialRef = useRef(isSpecialEpisode)
  specialRef.current = isSpecialEpisode
  useEffect(() => () => {
    resetRunFlags()
    if (specialRef.current) resetCharacterLooks()
  }, [resetRunFlags, resetCharacterLooks])

  const keepSpecialAffinity = useGameStore((s) => s.keepSpecialAffinity)
  const [confirmMenu, setConfirmMenu] = useState(null)   // 'protagonistSelect' | 'episodeList'
  const [menuOpen,    setMenuOpen]    = useState(false)   // ☰ (móvil en horizontal)
  const [panel,       setPanel]       = useState(null)    // 'book' | 'settings'
  const lastVolume = useRef(0.5)   // volumen previo al silenciar
  const [showKeyNote, setShowKeyNote] = useState(false)   // aviso «!» sobre repetir el episodio

  // Multijugador: tras decidir se espera a la otra jugadora (wait = { point, choice })
  const multi = useRoom((s) => s.status !== 'off' && !!s.progress.run)
  const [wait, setWait] = useState(null)
  const [joint, setJoint] = useState(null)   // episodio final: { node, choice } tras una conjunta

  const { scene, currentNode, loading, error, advanceTo, makeChoice, jumpToNode } = useScene(sceneId)
  // Lovómetro (especial 29N): medidor del personaje en pantalla y panel de grupo en la cena
  const hasLovometer = !!(EPISODES[selectedEpisode]?.lovometer || EPISODES[selectedEpisode]?.finalAffinity)
  const isSummary = !loading && currentNode?.type === 'summary'
  // Personajes que tienen lovómetro en este episodio (si el episodio lo limita)
  const allowedMeters = EPISODES[selectedEpisode]?.meters?.[protagonistId] ?? null
  const meterFor = (id) => (!allowedMeters || allowedMeters.includes(id) ? id : null)
  const episodeGauge = EPISODES[selectedEpisode]?.gauge ?? null

  // Decisiones clave del episodio en curso (saltar a ellas desde el menú ☰)
  const setSceneId      = useGameStore((s) => s.setScene)
  const setPendingNode  = useGameStore((s) => s.setPendingNode)
  const unlockedImages  = useGameStore((s) => s.unlockedImages)
  const keyDecisions    = multi ? [] : getKeyDecisionsForScene(protagonistId, sceneId)
  const myImages        = unlockedImages[protagonistId] ?? []
  const completed       = useGameStore((s) => s.completedEpisodes[protagonistId]) ?? []
  const affinities      = useGameStore((s) => s.affinities[protagonistId]) ?? {}
  const runFlags        = useGameStore((s) => s.runFlags)

  // Partes del episodio («Saltar a…»). Al llegar a una se guarda cómo iba la
  // partida (flags y lovómetro), para que volver a ella no descuadre nada.
  const [parts, setParts] = useState([])
  const [here, setHere] = useState(-1)
  const reached = useRef(new Map())
  const stageRef = useRef(null)
  // Partes ya jugadas en otras partidas (se guardan en el navegador con cómo iba la partida)
  const partsKey = `edelalt:parts:${selectedEpisode}:${protagonistId}`
  const played = useRef({})
  useEffect(() => {
    try { played.current = JSON.parse(localStorage.getItem(partsKey) || '{}') } catch { played.current = {} }
  }, [partsKey])
  // El capítulo 3 del final sale de una escena que salta a la de su final: se sigue la escena actual
  const partsFrom = /^ep[fi]_/.test(sceneId ?? '') ? sceneId : null
  useEffect(() => {
    let off = false
    loadParts(selectedEpisode, protagonistId, partsFrom).then((l) => { if (!off) setParts(l) })
    return () => { off = true }
  }, [selectedEpisode, protagonistId, partsFrom])
  useEffect(() => {
    if (loading || !currentNode) return
    const i = parts.findIndex((p) => p.scene === sceneId && p.node === currentNode.id)
    if (i < 0) return
    setHere(i)
    const flags = { ...useGameStore.getState().runFlags }
    reached.current.set(i, flags)
    played.current[`${sceneId}|${currentNode.id}`] = flags
    try { localStorage.setItem(partsKey, JSON.stringify(played.current)) } catch { /* sin espacio */ }
  }, [parts, sceneId, currentNode, loading])

  // Móvil en vertical: la foto se coloca según lo alto que sea el cuadro de texto
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (layout !== 'portrait' || !stage) return undefined
    const el = stage.querySelector('[data-dlg]')
    const fit = () => stage.style.setProperty('--dlg-h', `${el?.offsetHeight ?? 0}px`)
    fit()
    if (!el) return undefined
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [layout, currentNode, noticeOk, loading])

  const isChoice = !loading && !error && currentNode?.type === 'choice'
  const isWaitNode = !loading && !error && (currentNode?.type === 'sync' || currentNode?.type === 'partner')
  const finalEp = isFinalScene(sceneId)

  // Episodio final: se publica dónde estoy y se recogen los flags de la otra
  const partnerProgress = useRoom((s) => s.partner?.progress)
  useEffect(() => { if (finalEp) mergePartner() }, [finalEp, partnerProgress])
  useEffect(() => {
    if (finalEp && currentNode?.type === 'choice' && currentNode.pos != null) publish(currentNode.pos)
  }, [finalEp, currentNode])
  const isPhone  = !loading && !error && currentNode?.type === 'phone'
  const isChat   = !loading && !error && currentNode?.type === 'chat'

  useEffect(() => {
    function onKey(e) {
      if (useGameStore.getState().currentScreen !== 'game') return
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setPanel(null)
        return
      }
      if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') {
        if (!noticeOk) return
        // Enter o espacio sobre un botón enfocado: lo pulsa, no avanza
        if (e.target instanceof Element && e.target.closest('button, a, input')) return
        e.preventDefault()
        if (imageReveal && !confirmMenu && !menuOpen && !panel) { closeReveal(); return }
        if (!currentNode || isChoice || isWaitNode || wait || joint || imageReveal || confirmMenu || menuOpen || panel || currentNode.type === 'summary') return
        advanceTo(currentNode.next ?? null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [currentNode, isChoice, isWaitNode, advanceTo, noticeOk, confirmMenu, menuOpen, panel, wait, joint, imageReveal])

  if (!noticeOk) {
    return isNpcRoute
      ? <NpcPovNotice onContinue={() => setNoticeOk(true)} />
      : <SpecialNotice notice={episodeNotice} onContinue={() => setNoticeOk(true)} />
  }
  if (loading) return <div className={styles.loading}>Cargando...</div>
  if (error)   return <div className={styles.error}>Error al cargar la escena.</div>

  function handleNext() {
    if (panel) { setPanel(null); return }
    if (!currentNode || isChoice || isWaitNode || wait || joint || confirmMenu || menuOpen) return
    advanceTo(currentNode.next ?? null)
  }

  function handleChoice(choice) {
    if (finalEp) {
      if (currentNode.joint) { setJoint({ node: currentNode, choice }); return }
      makeChoice(choice)
      publish(currentNode.pos)
      return
    }
    const point = multi ? pointOf(protagonistId, sceneId, currentNode.id) : 0
    if (!point) { makeChoice(choice); return }
    const p = useRoom.getState().progress
    setProgress({ reach: Math.max(p.reach, point), picks: { ...p.picks, [point]: currentNode.choices.indexOf(choice) } })
    setWait({ point, choice })
  }

  function handleNavClick(dest) {
    setMenuOpen(false)
    setPanel(null)
    // Estas pantallas se abren encima: la partida sigue donde estaba
    if (['characters', 'gallery', 'credits'].includes(dest)) { setScreen(dest); return }
    setConfirmMenu(dest)
  }

  function handleJump(decision, snapshot = null) {
    setMenuOpen(false)
    setPanel(null)
    if (snapshot) useGameStore.setState({ runFlags: { ...snapshot }, lovePulse: null })
    clearImageReveal()
    freezeAffinity()   // en una repetición, saltar no toca la afinidad
    if (multi) setProgress({ pos: 0 })   // en la sala: vuelvo atrás, la otra no debe darme por adelantada
    if (decision.scene === sceneId) {
      jumpToNode(decision.node)
    } else {
      setPendingNode(decision.node)
      setSceneId(decision.scene)
    }
  }

  function handleConfirmNav() {
    if (confirmMenu === 'switch') {
      const other = protagonistId === 'ayla' ? 'soledad' : 'ayla'
      const first = getFirstScene(selectedEpisode, other, useGameStore.getState().gameMode)
      endReplay()
      clearImageReveal()
      const s = useGameStore.getState()
      s.selectProtagonist(other)
      setConfirmMenu(null)
      if (first) { s.setScene(first); s.newRun() } else setScreen('episodeList')
      return
    }
    endReplay()
    if (multi && confirmMenu === 'lobby') leaveRoom()
    if (userId) saveProgress()
    setScreen(confirmMenu)
    setConfirmMenu(null)
  }

  const bookParts = parts.map((p, i) => {
    const before = played.current[`${p.scene}|${p.node}`]
    const seen = reached.current.has(i) || !!before
    const isHere = i === here
    // Las partes sin jugar se abren al haber terminado el episodio (salvo si lleva
    // lovómetro, que depende de todo lo decidido antes). En multijugador, solo las ya jugadas.
    const open = isHere || seen || (!multi && completed.includes(selectedEpisode) && !hasLovometer)
    return { ...p, index: i, here: isHere, locked: !open, status: isHere ? 'AQUÍ ESTÁS' : seen ? 'JUGADA' : open ? 'DISPONIBLE' : 'BLOQUEADA' }
  })
  const keyBox = keyDecisions.length > 0 && (
                <div className={styles.drawerSection}>
                  <div className={styles.keyHead}>
                    <p className={styles.drawerSectionTitle}>Decisiones clave</p>
                    <button
                      className={`edel-ghost ${styles.keyInfoBtn} ${showKeyNote ? styles.keyInfoOn : ''}`}
                      onClick={() => setShowKeyNote((v) => !v)}
                      aria-label="Aviso sobre repetir el episodio"
                      aria-expanded={showKeyNote}
                      title="Si repites el episodio"
                    >
                      !
                    </button>
                  </div>
                  {showKeyNote && (
                    <p className={styles.keyNote}>
                      Si repites el episodio y saltas con estos atajos, no vuelves a tomar las decisiones
                      anteriores. Para conseguir la imagen tendrás que elegir la opción correcta en
                      <b> todas</b> las decisiones clave, también en las que te saltes.
                    </p>
                  )}
                  {keyDecisions.map((d, i) => {
                    const img = getGalleryImage(d.image)
                    const done = myImages.includes(d.image)
                    return (
                      <button
                        key={`${d.scene}:${d.node}`}
                        className={`edel-menu edel-hud ${styles.drawerItem} ${styles.keyItem}`}
                        onClick={() => handleJump(d)}
                      >
                        <span className={styles.keyLabel}>{i + 1}. {d.label}</span>
                        {img && (
                          <span className={styles.keyImage}>
                            {done ? '✓ ' : ''}Imagen: {img.title}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )

  const bookList = (
    <BookList parts={bookParts} onJump={(p) => handleJump(p, reached.current.get(p.index) ?? played.current[`${p.scene}|${p.node}`])}>{keyBox}</BookList>
  )
  const volumeBox = (
              <div className={styles.drawerSection}>
                <p className={styles.drawerSectionTitle}>Volumen</p>
                <div className={`edel-panel edel-hud ${styles.volume}`}>
                  <div className={styles.volumeHead}>
                    <span>Música</span>
                    <b>{Math.round(volume * 100)}%</b>
                  </div>
                  <div className={styles.volumeRow}>
                    <button
                      className={`edel-ghost ${styles.volumeMute}`}
                      title={volume > 0 ? 'Silenciar' : 'Activar sonido'}
                      aria-label={volume > 0 ? 'Silenciar' : 'Activar sonido'}
                      onClick={() => {
                        if (volume > 0) { lastVolume.current = volume; setVolume(0) }
                        else setVolume(lastVolume.current || 0.5)
                      }}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 9v6h4l5 4V5L8 9z" />
                        {volume > 0
                          ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
                          : <path d="M17 9l5 6M22 9l-5 6" />}
                      </svg>
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      className={styles.volumeSlider}
                      aria-label="Volumen de la música"
                    />
                  </div>
                </div>
              </div>
  )
  const settings = (
    <>
      {volumeBox}
      {multi
        ? <button className={`edel-menu ${styles.drawerItem}`} onClick={() => handleNavClick('multiRoom')}>Sala de espera</button>
        : <button className={`edel-menu ${styles.drawerItem}`} onClick={() => handleNavClick('protagonistSelect')}>Elegir protagonista</button>}
      <button className={`edel-menu ${styles.drawerItem}`} onClick={() => handleNavClick('lobby')}>Menú principal</button>
    </>
  )

  // Lazos con quien está en pantalla e imágenes de este episodio
  const lazos = !activeCharacterId || isNpcRoute ? null
    : hasLovometer ? (meterFor(activeCharacterId) ? shownAffinity(runFlags[`af_${activeCharacterId}`]) : null)
      : noAffinity ? null : affinities[activeCharacterId] ?? 0
  const epImages = GALLERY_IMAGES.filter((g) => g.episode === selectedEpisode && g.routes.includes(protagonistId))
  const images = epImages.length ? `${epImages.filter((g) => myImages.includes(g.id)).length}/${epImages.length}` : null

  const stage = (
    <div ref={stageRef} className={`${styles.screen} ${glitching ? styles.glitch : ''}`} onClick={handleNext}>
      {glitching && <div className={styles.glitchBar} />}
      {/* Fondo */}
      <Background />

      {/* Sprite del personaje activo — oculto en llamadas/chats */}
      <CharacterSprite characterId={activeCharacterId} visible={!!activeCharacterId && !isPhone && !isChat} />

      {/* Oscurece el fondo para que la decisión se lea mejor */}
      {isChoice && <div className={styles.choiceScrim} />}

      <div className={styles.ui}>

        {/* ── Hamburger (top-left) ──────────────────────────── */}
        {false && <button
          className={styles.hamburgerBtn}
          title="Menú"
          aria-label="Menú"
          onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o) }}
        >
          <span className={styles.bar} />
          <span className={styles.bar} />
          <span className={styles.bar} />
        </button>}

        {/* ── Título centrado (top-center) ──────────────────── */}
        

        {/* ── Icono de llamada/chat persistente (líneas propias intermedias) ─ */}
        {phoneCallActive && !isPhone && (
          <div className={styles.commBadge} style={{ background: accent }} title="Llamada en curso">
            <PhoneIcon className={styles.commBadgeIcon} />
          </div>
        )}
        {chatActive && !isChat && (
          <div className={styles.commBadge} style={{ background: accent }} title="Conversación en curso">
            <ChatIcon className={styles.commBadgeIcon} />
          </div>
        )}

        {/* ── Drawer lateral izquierdo ──────────────────────── */}
        {menuOpen && (
          <div
            className={`edel-cursor ${styles.menuOverlay}`}
            onClick={(e) => { e.stopPropagation(); setMenuOpen(false) }}
          >
            <nav className={styles.menuDrawer} onClick={(e) => e.stopPropagation()}>
              <div className={styles.drawerLogo}><AltLogo size={40} as="div" /></div>
              <div className={styles.drawerRule}>
                <span /><Spark size={12} color="currentColor" glow={false} /><span />
              </div>

              {multi && (
                <button className={`edel-menu edel-hud ${styles.drawerItem}`} onClick={() => handleNavClick('multiRoom')}>
                  <span className={styles.drawerMenuIcon}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="8.5" r="3.2" /><circle cx="16.5" cy="9.5" r="2.6" /><path d="M2.5 20c.8-3.6 3.4-5.4 6-5.4s5.2 1.8 6 5.4" /></svg>
                  </span>
                  Sala de espera
                </button>
              )}
              {!multi && <button
                className={`edel-menu edel-hud ${styles.drawerItem}`}
                onClick={() => handleNavClick('protagonistSelect')}
              >
                <span className={styles.drawerMenuIcon}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1-4 4-6 7-6s6 2 7 6" /></svg>
                </span>
                Elegir protagonista
              </button>}
              {!isNpcRoute && !multi && (
                <button
                  className={`edel-menu edel-hud ${styles.drawerItem}`}
                  onClick={() => handleNavClick('episodeList')}
                >
                  <span className={styles.drawerMenuIcon}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h10l4 4v12H5z" /><path d="M9 12h6M9 16h4" /></svg>
                  </span>
                  Lista de episodios
                </button>
              )}
              <button className={`edel-menu edel-hud ${styles.drawerItem}`} onClick={() => handleNavClick('lobby')}>
                <span className={styles.drawerMenuIcon}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9H4z" /></svg>
                </span>
                Portada
              </button>

              {volumeBox}
              {bookList}
            </nav>
          </div>
        )}

        {/* ── Cartel centrado («✦ Soledad vota a … ✦») ─────── */}
        {!loading && currentNode?.type === 'cartel' && <CartelCard node={currentNode} />}

        {/* ── Lovómetro del especial: el de quien está en pantalla (también en llamadas y mensajes) ── */}
        {hasLovometer && !loading && !isSummary && (
          <LoveMeter characterId={meterFor(activeCharacterId)} />
        )}

        {/* ── Medidor propio del episodio («Normalidad») ───── */}
        {episodeGauge && !loading && <Gauge gauge={episodeGauge} protagonistId={protagonistId} />}

        {/* ── Resumen final (estadísticas de la partida) ──── */}
        {isSummary && <Summary29N engine={scene?.engine} onContinue={() => { keepSpecialAffinity(scene?.engine?.cast ?? []); advanceTo(null) }} />}

        {/* ── Diálogo, narración y pensamiento ─────────────── */}
        {!isPhone && !isChat && <DialogueBox node={currentNode} />}
        {!isPhone && !isChat && <ThoughtBox node={currentNode} />}

        {/* ── Chat y llamada ────────────────────────────────── */}
        {isChat && (
          <ChatMessageOverlay
            node={currentNode}
            onAdvance={() => advanceTo(currentNode.next ?? null)}
          />
        )}

        {/* ── Panel de elecciones ───────────────────────────── */}
        {isChoice && !wait && !joint && (
          <div onClick={(e) => e.stopPropagation()}>
            <ChoicePanel
              key={currentNode.id}
              timer={currentNode.timer ?? 0}
              timeout={currentNode.timeout ?? 0}
              paused={currentScreen !== 'game' || !!panel || menuOpen || !!confirmMenu || !!imageReveal}
              choices={currentNode.choices}
              text={currentNode.text}
              heading={currentNode.heading}
              shuffle={!!currentNode.shuffle}
              nodeId={currentNode.id}
              onChoice={handleChoice}
            />
          </div>
        )}

        {/* ── Multijugador ──────────────────────────────────── */}
        {multi && <PartnerBadge style={layout === 'landscape' ? null : layout === 'portrait' ? { left: 12, top: 46 } : { left: 22 }} />}
        {isWaitNode && currentNode.type === 'sync' && (
          <SyncWait key={currentNode.id} node={currentNode} onDone={() => advanceTo(currentNode.next ?? null)} />
        )}
        {isWaitNode && currentNode.type === 'partner' && (
          <PartnerWait key={currentNode.id} node={currentNode}
            onDone={(letter) => advanceTo(currentNode.branches?.[letter] ?? currentNode.next ?? null)} />
        )}
        {joint && (
          <JointReveal key={joint.node.id} node={joint.node} choice={joint.choice}
            onContinue={() => { const c = joint.choice; setJoint(null); makeChoice(c); publish(joint.node.pos) }} />
        )}
        {wait && (
          <WaitPanel key={wait.point} point={wait.point} mine={wait.choice.label}
            onContinue={() => { setWait(null); makeChoice(wait.choice) }} />
        )}

        {/* ── Medidor de afinidad ───────────────────────────── */}
        {activeCharacterId && !noAffinity && !isNpcRoute && (
          <AffinityMeter characterId={activeCharacterId} />
        )}


      </div>

      {/* ── Llamada telefónica ───────────────────────────── */}
      {isPhone && (
        <PhoneCallOverlay
          node={currentNode}
          onAdvance={() => advanceTo(currentNode.next ?? null)}
        />
      )}

    </div>
  )

  const overlays = (
    <>
      {/* ── Diálogo de confirmación de salida ─────────────── */}
      {confirmMenu && (
        <div className={`edel-cursor ${styles.confirmOverlay}`} onClick={(e) => e.stopPropagation()}>
          <div className={`edel-hud ${styles.confirmBox}`}>
            <p className={styles.confirmText}>
              {{
                protagonistSelect: '¿Volver a elegir protagonista?',
                switch: `¿Cambiar a ${protagonistId === 'ayla' ? 'Sara' : 'Isa'}? Dejarás el episodio a medias.`,
                episodeList: '¿Volver a la lista de episodios?',
                lobby: multi ? '¿Salir de la sala y volver a la portada?' : '¿Volver a la portada?',
                multiRoom: '¿Volver a la sala? Al entrar otra vez empezarás el episodio desde el principio.',
              }[confirmMenu]}
            </p>
            {userId && <p className={styles.confirmSub}>Tu progreso se guardará.</p>}
            <div className={styles.confirmBtns}>
              <button className={`edel-btn ${styles.confirmYes}`} onClick={handleConfirmNav}>Sí, salir</button>
              <button className={`edel-ghost ${styles.confirmNo}`} onClick={() => setConfirmMenu(null)}>Cancelar</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Imagen desbloqueada (estilo plantilla EDEL) ───── */}
      {imageReveal && (() => {
        const isLocked = imageReveal === 'cg_bloqueado'
        const meta = isLocked ? null : getGalleryImage(imageReveal)
        const r = routeOf(protagonistId)
        const look = { c: r.vars['--acc'], light: r.vars['--acc-l'], text: r.onDark }
        // «Imagen no conseguida» tiene la proporción vertical de la galería (3:4, 900×1200).
        // En móvil el recuerdo horizontal también va en columnas (imagen a la izquierda).
        const portraitCard = isLocked || revealPortrait || mobile
        const wideCard = mobile && !isLocked && !revealPortrait
        return (
          <div
            className={`edel-cursor ${styles.imageReveal}`}
            style={{ '--route': look.c, '--route-light': look.light, '--route-text': look.text }}
            // No bloquea: tocar en cualquier sitio (fuera de los botones) la cierra y se sigue leyendo
            onClick={(e) => { e.stopPropagation(); if (!e.target.closest('button, a')) closeReveal() }}
          >
            <div className="edel-sky edel-fill" />
            {meta && <img src={`/assets/gallery/${meta.file}`} alt="" className={styles.revealBg} />}
            <div className={styles.revealDim} />

            <div className={`edel-hud ${styles.memory} ${portraitCard ? styles.memoryPortrait : ''} ${wideCard ? styles.memoryWide : ''}`}>
              <div className={styles.memoryKicker}><AltInline /></div>
              <h3 className={styles.memoryTitle}>
                <Spark size={20} color="#ff5fd0" />
                {isLocked ? 'Imagen no conseguida' : 'Imagen conseguida'}
                <Spark size={20} color="#ff5fd0" />
              </h3>

              <div className={styles.shot}>
                <div className={`${styles.shotImg} ${isLocked ? styles.shotLocked : ''}`}>
                  {isLocked ? (
                    <>
                      <LockIcon size={84} stroke="#ff5fd0" width={1.4} />
                      <div className={styles.shotCap}>
                        <strong>La imagen se quedó sin hacer</strong>
                        <span>Esta vez la historia fue por otro lado</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <img src={`/assets/gallery/${meta?.file}`} alt="" />
                      {meta && (
                        <div className={styles.shotCap}>
                          <strong>{meta.title}</strong>
                          <span>{getEpisodeLabel(meta.episode)} · {meta.subtitle}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
                <i className={styles.barTopMid} />
                <i className={styles.barTopL} />
                <i className={styles.barTopR} />
                <i className={styles.barBotMid} />
                <i className={styles.barBotL} />
                <i className={styles.barBotR} />
                <Spark size={18} color="#cfb2ff" style={{ position: 'absolute', top: -9, right: -9, zIndex: 3 }} />
              </div>

              <div className={styles.revealActions}>
                {!isLocked && (
                  <button
                    className={`edel-ghost edel-hud ${styles.revealBtnGhost}`}
                    onClick={() => { clearImageReveal(); setScreen('gallery') }}
                  >
                    Ver en galería
                  </button>
                )}
                <button className={`edel-btn ${styles.revealBtn}`} onClick={clearImageReveal}>
                  Continuar
                </button>
              </div>
              <PoweredBy style={{ marginTop: 20 }} />
            </div>
          </div>
        )
      })()}
    </>
  )

  return (
    <GameShell
      layout={layout} protagonistId={protagonistId} title={EPISODES[selectedEpisode]?.title ?? ''}
      partNow={here + 1} partTotal={parts.length} lazos={lazos} images={images} multi={multi}
      panel={panel} setPanel={setPanel} onNav={handleNavClick} onSwitch={() => { setPanel(null); setConfirmMenu('switch') }}
      settings={settings} book={bookList} overlays={overlays}
      onExpand={layout === 'desktop' ? () => setExpanded(true) : null}
      onShrink={layout === 'landscape' && expanded && !phoneLandscape ? () => setExpanded(false) : null}
    >
      {stage}
    </GameShell>
  )
}
