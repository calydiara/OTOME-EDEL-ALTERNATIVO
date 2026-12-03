// Episodios de EDEL alternativo: solo los especiales (los guiones de cada ruta).
// Los ids son los del juego original. `modes` dice en qué modalidad se juega:
// 'multi' = cada una juega su ruta y se esperan en las decisiones (src/multi/sync.js).
export const SPECIAL_4_ID = 4.5        // «Cuarta Pared»
export const SPECIAL_29N_ID = 4.8      // «Domingo 29N»
export const RUTA_APROBADO_ID = 4.9    // «Ruta al Aprobado» (solo ruta de Sara)
export const AVAILABLE_EPISODES = [SPECIAL_4_ID, SPECIAL_29N_ID, RUTA_APROBADO_ID]
export const LATEST_EPISODE = RUTA_APROBADO_ID

/** Episodios que tiene una ruta (no todos están en las dos). */
export const episodesOf = (protagonistId) => AVAILABLE_EPISODES.filter((ep) => EPISODES[ep].firstScene[protagonistId])

/** Nombre del episodio: directamente su título. */
export function getEpisodeLabel(epNum) {
  return EPISODES[epNum]?.title ?? ''
}

/** Metadata y escena de inicio por episodio, por protagonista. */
export const EPISODES = {
  [SPECIAL_4_ID]: {
    title: 'Vida en el piso franco',
    special: true,
    tag: 'Cuarta pared',
    published: '19/11/2026',
    modes: ['solo', 'multi'],
    note: 'Versión paralela y no canónica del Episodio 4',
    endSubtitle: 'Continuará…',
    synopsis: {
      soledad: 'Me despierto en el piso franco, me ducho… y de pronto la que piensa ya no soy exactamente yo. En el salón, alguien con la cara de Ayla me mira como si me conociera de otra vida. Esto nunca pasó. ¿O sí?',
      ayla: 'Mismo piso franco, misma mañana que ya viví en un sueño. Cuando la cabeza me da vueltas, la que habla ya no soy exactamente yo… y en el pasillo me espera alguien que no debería estar aquí. Esto nunca pasó. ¿O sí?',
    },
    firstScene: {
      soledad: 'sol_ep4_especial',
      ayla:    'ayla_ep4_especial',
    },
  },
  [SPECIAL_29N_ID]: {
    title: '29N',
    special: true,
    tag: 'Historia que no pasó',
    published: '29/11/2026',
    modes: ['solo', 'multi'],
    note: 'Especial de las elecciones generales · no canónico',
    endSubtitle: 'Voto emitido',
    lovometer: true,
    synopsis: {
      soledad: 'Sábado, jornada de reflexión, y mañana hay elecciones generales. No sé a quién votar. Del desayuno con mis padres a la cena-debate que ha montado Luna, todo el mundo me cuenta lo suyo, y cada cosa que contesto me acerca o me aleja de alguien.',
      ayla: 'Acabo de sacarme la nacionalidad y mañana voto por primera vez en unas generales. Quiero votar; lo que no sé es a quién. Del té con Lydia a la cena-debate en el despacho de Luna, el sábado se me llena de opiniones, y cada respuesta me acerca o me aleja de alguien.',
    },
    firstScene: {
      soledad: 'sol_29n',
      ayla:    'ayla_29n',
    },
    // Pantalla de aviso antes de la primera escena (se pasa con «Entendido»)
    notice: {
      kicker: '✦ Episodio especial ✦',
      title: 'Elecciones generales del 29 de noviembre de 2026',
      paragraphs: [
        'Este episodio no forma parte de la historia oficial de EDEL. Las opciones resumen los **programas electorales del 29N** del PSOE, el PP, Vox y Frente Amplio y **declaraciones públicas de campaña**, y los diálogos se apoyan en noticias reales. Ningún partido es «el bueno» y cualquiera puede ganar.',
        'Vas a tomar **49 decisiones**. Casi todas tienen cuatro respuestas; dos tienen tres, porque un partido no tiene propuesta sobre ese tema. Con quién comes y quién te llama para el café dependen de lo que hagas, pero las preguntas que cuentan son las mismas en todas las partidas. Cada respuesta acerca a tu protagonista a una forma de pensar y te acerca o te aleja de cada personaje, **aunque no esté delante**. El **lovómetro** te lo va enseñando. Cada partida empieza de cero: **la afinidad se reinicia** al volver a empezar el episodio.',
        'El resultado es **orientativo**: solo puntúan cuatro partidos y no sustituye leer los programas. Al final verás con quién has coincidido más.',
        '**Ojo con preguntar a los personajes a quién van a votar.** Solo te lo dirán si os lleváis muy bien. Si no, prepárate para un corte. Y hay quien todavía no lo tiene claro.',
      ],
      button: 'Entendido',
    },
  },
  [RUTA_APROBADO_ID]: {
    title: 'Ruta al Aprobado',
    special: true,
    tag: 'Cuarta pared',
    published: '03/12/2026',
    modes: ['solo'],
    note: 'Simulacro del examen teórico de la DGT',
    endSubtitle: 'Simulacro terminado',
    lovometer: true,
    synopsis: {
      soledad: 'Soledad ya tiene el carné; Sara, todavía no. Así que hoy se sienta Sara en la silla de protagonista: treinta preguntas, un minuto para cada una y un examinador distinto en cada parada. Solo con cero fallos hay visto bueno.',
    },
    firstScene: {
      soledad: 'sol_teorico',
    },
  },
}

export function getFirstScene(epNum, protagonistId) {
  return EPISODES[epNum]?.firstScene?.[protagonistId] ?? null
}

export function getSynopsis(epNum, protagonistId) {
  return EPISODES[epNum]?.synopsis?.[protagonistId] ?? ''
}

/** Portada de cada episodio: el fondo que más aparece en las escenas de esa ruta. */
export const EPISODE_COVERS = {
  default: {
    [SPECIAL_4_ID]: '/assets/backgrounds/piso_franco_dia.webp',
    [SPECIAL_29N_ID]: '/assets/backgrounds/comedor_soledad_dia.webp',
    [RUTA_APROBADO_ID]: '/assets/backgrounds/coche_interior_noche.webp',
  },
  soledad: {
    [SPECIAL_4_ID]: '/assets/backgrounds/piso_franco_dia.webp',
    [SPECIAL_29N_ID]: '/assets/backgrounds/comedor_soledad_dia.webp',
    [RUTA_APROBADO_ID]: '/assets/backgrounds/coche_interior_noche.webp',
  },
  ayla: {
    [SPECIAL_4_ID]: '/assets/backgrounds/piso_franco_noche.webp',
    [SPECIAL_29N_ID]: '/assets/backgrounds/residencia_habitacion_dia.webp',
  },
}
