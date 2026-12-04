// Episodios de EDEL alternativo: solo los especiales (los guiones de cada ruta).
// Los ids son los del juego original. `modes` dice en qué modalidad se juega:
// 'multi' = cada una juega su ruta y se esperan en las decisiones (src/multi/sync.js).
export const SPECIAL_4_ID = 4.5        // «Cuarta Pared»
export const SPECIAL_29N_ID = 4.8      // «Domingo 29N»
export const RUTA_APROBADO_ID = 4.9    // «Ruta al Aprobado» (solo ruta de Sara)
export const FINAL_1_ID = 5.1          // Episodio final multijugador · capítulo 1 «La llamada»
export const FINAL_2_ID = 5.2          // capítulo 2 «La cueva»
export const FINAL_3_ID = 5.3          // capítulo 3 «El regreso» (bueno, neutro o malo)
export const AVAILABLE_EPISODES = [SPECIAL_4_ID, SPECIAL_29N_ID, RUTA_APROBADO_ID, FINAL_1_ID, FINAL_2_ID, FINAL_3_ID]
export const LATEST_EPISODE = RUTA_APROBADO_ID

/** Episodios con galería de una ruta, también los que solo se juegan en multijugador. */
export const galleryEpisodesOf = (protagonistId) => AVAILABLE_EPISODES.filter((ep) => EPISODES[ep].firstScene[protagonistId])
export const isMultiOnly = (ep) => !EPISODES[ep]?.modes.includes('solo')

/** Episodios que tiene una ruta (no todos están en las dos). */
export const episodesOf = (protagonistId) => AVAILABLE_EPISODES.filter((ep) => EPISODES[ep].firstScene[protagonistId] && EPISODES[ep].modes.includes('solo'))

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
  [FINAL_1_ID]: {
    title: 'Final · 1. La llamada',
    special: true,
    tag: 'Episodio final',
    published: '04/12/2026',
    modes: ['multi'],
    note: 'Episodio final multijugador · capítulo 1 de 3',
    endSubtitle: 'Continúa en el capítulo 2',
    finalAffinity: true,
    synopsis: {
      soledad: 'Cinco años después, las palabras se me escriben solas en la piel y una desaparecida tiene mi letra en la pared. Esta noche tengo que pedirle a alguien que sea mi ancla.',
      ayla: 'Cinco años después, cada vez que paro el tiempo me cuesta un mechón, y mi padre sigue atrapado en una hora que no existe. Esta noche tengo que pedirle a alguien que sea mi ancla.',
    },
    firstScene: { soledad: 'epf_c1_sol', ayla: 'epf_c1_ayla' },
  },
  [FINAL_2_ID]: {
    title: 'Final · 2. La cueva',
    special: true,
    tag: 'Episodio final',
    published: '04/12/2026',
    modes: ['multi'],
    note: 'Episodio final multijugador · capítulo 2 de 3',
    endSubtitle: 'Continúa en el capítulo 3',
    finalAffinity: true,
    synopsis: {
      soledad: 'Halloween. Bajamos al Infantado y a medianoche tendré que tender la mano. Si mi ancla no me quiere lo bastante, la puerta se lo lleva a él.',
      ayla: 'Halloween. A medianoche la hora se rompe y alguien tiene que tirar de mí desde fuera del tiempo. Si no me quiere lo bastante, la hora se lo cobra.',
    },
    firstScene: { soledad: 'epf_c2_sol', ayla: 'epf_c2_ayla' },
  },
  [FINAL_3_ID]: {
    title: 'Final · 3. El regreso',
    special: true,
    tag: 'Episodio final',
    published: '04/12/2026',
    modes: ['multi'],
    note: 'Episodio final multijugador · capítulo 3 de 3 (final bueno, neutro o malo)',
    endSubtitle: 'Fin',
    finalAffinity: true,
    synopsis: {
      soledad: 'Lo que pasó a medianoche ya no se puede cambiar. Ahora toca volver, o no volver, y ver qué queda de cada uno.',
      ayla: 'Lo que pasó a medianoche ya no se puede cambiar. Ahora toca volver, o no volver, y ver qué queda de cada uno.',
    },
    firstScene: { soledad: 'epf_c3_sol', ayla: 'epf_c3_ayla' },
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
    [FINAL_1_ID]: '/assets/backgrounds/callejones_guadalajara_noche.webp',
    [FINAL_2_ID]: '/assets/backgrounds/palacio_infantado_patio_noche.webp',
    [FINAL_3_ID]: '/assets/backgrounds/mirador_guadalajara_noche.webp',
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
