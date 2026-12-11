// Episodios de EDEL alternativo: solo los especiales (los guiones de cada ruta).
// Los ids son los del juego original. `modes` dice en qué modalidad se juega:
// 'multi' = cada una juega su ruta y se esperan en las decisiones (src/multi/sync.js).
export const SPECIAL_4_ID = 4.5        // «Cuarta Pared»
export const SPECIAL_29N_ID = 4.8      // «Domingo 29N»
export const RUTA_APROBADO_ID = 4.9    // «Ruta al Aprobado» (solo ruta de Sara)
export const FINAL_1_ID = 5.1          // Episodio final multijugador · capítulo 1 «La llamada»
export const FINAL_2_ID = 5.2          // capítulo 2 «La cueva»
export const FINAL_3_ID = 5.3          // capítulo 3 «El regreso» (bueno, neutro o malo)
export const EPILOGO_BUENO_ID = 5.4     // «Epílogo · Solo nosotros» (tras el final bueno, solo en solitario)
export const VOLVER_NORMALIDAD_ID = 5.9 // «Intentando volver a la normalidad» (cierre de Cuarta Pared y del otome)
export const AVAILABLE_EPISODES = [SPECIAL_4_ID, SPECIAL_29N_ID, RUTA_APROBADO_ID, FINAL_1_ID, FINAL_2_ID, FINAL_3_ID, EPILOGO_BUENO_ID, VOLVER_NORMALIDAD_ID]
export const LATEST_EPISODE = VOLVER_NORMALIDAD_ID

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
    modes: ['solo', 'multi'],
    note: 'Episodio final · en solitario o multijugador · capítulo 1 de 3',
    endSubtitle: 'Continúa en el capítulo 2',
    finalAffinity: true,
    synopsis: {
      soledad: 'Cinco años después, las palabras se me escriben solas en la piel y una desaparecida tiene mi letra en la pared. Esta noche tengo que pedirle a alguien que sea mi ancla.',
      ayla: 'Cinco años después, cada vez que paro el tiempo me cuesta un mechón, y mi padre sigue atrapado en una hora que no existe. Esta noche tengo que pedirle a alguien que sea mi ancla.',
    },
    firstScene: { soledad: 'epf_c1_sol', ayla: 'epf_c1_ayla' },
    soloScene: { soledad: 'epi_c1_sol', ayla: 'epi_c1_ayla' },
    soloNotice: {
      soledad: {
        kicker: '✦ Antes de empezar ✦',
        title: 'El ancla (en solitario)',
        paragraphs: [
          'Juegas sola: **Ayla** también está, pero sus decisiones ya están tomadas. En las decisiones clave decides tú; Ayla elegirá lo mismo que tú si tu **afinidad con ella es 60 o más**. Si no coincidís, se abre una **grieta**.',
          'Al final de este capítulo («¿Serás mi ancla?») le pides a alguien que sea tu **ancla**. Necesita **afinidad 70 o más**; para **sujetarte a medianoche** (capítulo 2), **80**. **Sin ancla, el final es el malo.**',
          'Puedes pedírselo a **Luna**, **Ethan** o **Frey** (empiezan en 50). Y también hay dos anclas escondidas: **Ryan** (empieza en 50) y **Dani** (empieza en 45). Con ellos el final es siempre el **neutro**, a su manera. A Dani solo llegas a 70 eligiendo lo mejor en sus dos escenas.',
          'Ethan puede ser tu ancla: Ayla ya tiene la suya.',
          'Para que tus decisiones cuenten, **juega los tres capítulos seguidos** en este navegador.',
        ],
        button: 'Entendido',
      },
      ayla: {
        kicker: '✦ Antes de empezar ✦',
        title: 'El ancla (en solitario)',
        paragraphs: [
          'Juegas sola: **Soledad** también está, pero sus decisiones ya están tomadas. En las decisiones clave decides tú; Soledad elegirá lo mismo que tú si tu **afinidad con ella es 60 o más**. Si no coincidís, se abre una **grieta**.',
          'Al final de este capítulo («¿Serás mi ancla?») le pides a alguien que sea tu **ancla**. Necesita **afinidad 70 o más**; para **sujetarte a medianoche** (capítulo 2), **80**. **Sin ancla, el final es el malo.**',
          'Puedes pedírselo a **Xavier**, **Lydia** o **Ethan** (empiezan en 50). Y también hay dos anclas escondidas: **Frey** y **Nico** (empiezan en 45). Con ellos el final es siempre el **neutro**, a su manera. Solo llegas a 70 eligiendo lo mejor en sus dos escenas.',
          'Ethan puede ser tu ancla: Soledad ya tiene la suya.',
          'Para que tus decisiones cuenten, **juega los tres capítulos seguidos** en este navegador.',
        ],
        button: 'Entendido',
      },
    },
    // Aviso del ancla antes de la primera escena (texto de cada jugadora)
    notice: {
      soledad: {
        kicker: '✦ Antes de empezar ✦',
        title: 'El ancla',
        paragraphs: [
          'Al final de este capítulo («¿Serás mi ancla?») cada una le pide a una persona que sea su **ancla**. Solo puedes pedírselo a alguien con **afinidad 70 o más**: por debajo, te dirá que no, con cariño. Para que **te sujete a medianoche** (capítulo 2) tiene que llegar a **80**.',
          '**Sin ancla, el mundo cae en el final malo**, aunque no haya grietas. **Ethan es uno solo:** será el ancla de la primera que se lo pida, y a la otra le saldrá en gris. Habladlo antes entre vosotras.',
          'Todos empiezan en 50. **Luna** sube en «La primera desaparecida», «La palabra que se repite», «Lo que se escribe de noche», «Lo que Luna calla» y «Ven a casa» (hasta 100). **Ethan**, en «La primera desaparecida», «La piel», «La palabra que se repite» y «Ven a casa» (hasta 90). **Frey**, en «Pintar con Noah», «Lo que Luna calla», «Los diarios Mendoza» y «Ven a casa» (hasta 100). Son máximos eligiendo siempre lo que más le sube; algunas de esas opciones son de ramas distintas.',
          '⚠️ **Cuidado con quedarte sin ancla.** Te faltan 20 puntos para poder pedirlo. Si los repartes entre tus tres lazos, puede que ninguno llegue a 70. **Elige pronto a quién quieres y súbelo a él.**',
        ],
        button: 'Entendido',
      },
      ayla: {
        kicker: '✦ Antes de empezar ✦',
        title: 'El ancla',
        paragraphs: [
          'Al final de este capítulo («¿Serás mi ancla?») cada una le pide a una persona que sea su **ancla**. Solo puedes pedírselo a alguien con **afinidad 70 o más**: por debajo, te dirá que no, con cariño. Para que **te sujete a medianoche** (capítulo 2) tiene que llegar a **80**.',
          '**Sin ancla, el mundo cae en el final malo**, aunque no haya grietas. **Ethan es uno solo:** será el ancla de la primera que se lo pida, y a la otra le saldrá en gris. Habladlo antes entre vosotras.',
          'Todos empiezan en 50. **Xavier** sube en «Sin peluca», «Viernes por la mañana» y «La foto en la que no estás» (hasta 90). **Lydia**, en «Sin peluca», «Un segundo de lluvia», «Viernes por la mañana», «Un segundo» y «El limitador» (hasta 100). **Ethan**, solo en «La primera desaparecida» y «Un segundo» (hasta 90): si es tu ancla, no te saltes ninguna. Son máximos eligiendo siempre lo que más le sube; algunas de esas opciones son de ramas distintas.',
          '⚠️ **Cuidado con quedarte sin ancla.** Te faltan 20 puntos para poder pedirlo. Si los repartes entre tus tres lazos, puede que ninguno llegue a 70. **Elige pronto a quién quieres y súbelo a él.**',
          '⚠️ **Sobre todo tú:** en el capítulo 2 tus lazos no suben antes de «Con tu ancla», que es la última oportunidad de pedirlo. **Tu 70 lo tienes que conseguir en este capítulo.**',
        ],
        button: 'Entendido',
      },
    },
  },
  [FINAL_2_ID]: {
    title: 'Final · 2. La cueva',
    special: true,
    tag: 'Episodio final',
    published: '04/12/2026',
    modes: ['solo', 'multi'],
    note: 'Episodio final · en solitario o multijugador · capítulo 2 de 3',
    endSubtitle: 'Continúa en el capítulo 3',
    finalAffinity: true,
    synopsis: {
      soledad: 'Halloween. Bajamos al Infantado y a medianoche tendré que tender la mano. Si mi ancla no me quiere lo bastante, la puerta se lo lleva a él.',
      ayla: 'Halloween. A medianoche la hora se rompe y alguien tiene que tirar de mí desde fuera del tiempo. Si no me quiere lo bastante, la hora se lo cobra.',
    },
    firstScene: { soledad: 'epf_c2_sol', ayla: 'epf_c2_ayla' },
    soloScene: { soledad: 'epi_c2_sol', ayla: 'epi_c2_ayla' },
    soloNotice: {
      kicker: '✦ Antes de empezar ✦',
      title: 'El ancla (en solitario)',
      paragraphs: [
        'La afinidad viene del capítulo 1. **Si ya tienes ancla**, tiene que llegar a **80 a medianoche** para sujetarte. Si no tienes, en **«Con tu ancla»** puedes volver a pedirlo con **70**: es la última oportunidad.',
        'Las anclas escondidas (**Ryan** y **Dani** con Soledad, **Frey** y **Nico** con Ayla) tienen aquí escenas nuevas para subir. Con ellas el final es el **neutro**.',
        'En las decisiones clave, la otra elige lo mismo que tú si tu afinidad con ella es **60 o más**. Con **3 grietas** o más, el final es el malo.',
      ],
      button: 'Entendido',
    },
    // Aviso del ancla antes de la primera escena (texto de cada jugadora)
    notice: {
      soledad: {
        kicker: '✦ Antes de empezar ✦',
        title: 'El ancla',
        paragraphs: [
          'La afinidad viene del capítulo 1. **Si ya tienes ancla**, tiene que llegar a **80 a medianoche** para sujetarte: sigue subiéndola.',
          '**Si no tienes ancla** (te dijo que no, no se lo pediste o se rompió el compromiso), en **«Con tu ancla»** puedes volver a pedírselo a la misma persona o a otra, si llega a **70**. **Es la última oportunidad.** Sin ancla, el final del mundo será el malo.',
          'Si tu ancla es **Luna**, tienes que **perdonarla** en «Los años que faltan». Si no la perdonas, el compromiso se rompe.',
          '**Luna** sube antes de «Con tu ancla» en «Los años que faltan», y después en «Antes de bajar», «Prepararse», «La voz de mamá», «El patio de los Leones» y «El jardín de Érebo» (hasta +60). **Ethan**, antes en «Rayito de sol», y después en «Prepararse», «El patio de los Leones» y «El jardín de Érebo» (hasta +40). **Frey**, solo después: «El patio de los Leones» y «El jardín de Érebo» (hasta +30).',
          '⚠️ **Con Frey:** no sube antes de «Con tu ancla». Si no tienes 70 al empezar, no podrás pedírselo.',
        ],
        button: 'Entendido',
      },
      ayla: {
        kicker: '✦ Antes de empezar ✦',
        title: 'El ancla',
        paragraphs: [
          'La afinidad viene del capítulo 1. **Si ya tienes ancla**, tiene que llegar a **80 a medianoche** para sujetarte: sigue subiéndola.',
          '**Si no tienes ancla** (te dijo que no, no se lo pediste o se rompió el compromiso), en **«Con tu ancla»** puedes volver a pedírselo a la misma persona o a otra, si llega a **70**. **Es la última oportunidad.** Sin ancla, el final del mundo será el malo.',
          'Antes de «Con tu ancla» no sube ninguno de tus lazos. Después: **Xavier**, en «Antes de bajar», «Lydia pregunta, de camino», «El patio de los Leones» y «La hora se rompe» (hasta +45). **Lydia**, en «Lydia pregunta, de camino» y «La hora se rompe» (hasta +20). **Ethan**, en «El patio de los Leones» y «La hora se rompe» (hasta +35).',
          '⚠️ **Con Lydia:** este capítulo solo le suma 20. Si empiezas por debajo de 60, no llegará a 80 a medianoche.',
        ],
        button: 'Entendido',
      },
    },
  },
  [FINAL_3_ID]: {
    title: 'Final · 3. El regreso',
    special: true,
    tag: 'Episodio final',
    published: '04/12/2026',
    modes: ['solo', 'multi'],
    note: 'Episodio final · en solitario o multijugador · capítulo 3 de 3 (final bueno, neutro o malo)',
    endSubtitle: 'Fin',
    finalAffinity: true,
    synopsis: {
      soledad: 'Lo que pasó a medianoche ya no se puede cambiar. Ahora toca volver, o no volver, y ver qué queda de cada uno.',
      ayla: 'Lo que pasó a medianoche ya no se puede cambiar. Ahora toca volver, o no volver, y ver qué queda de cada uno.',
    },
    firstScene: { soledad: 'epf_c3_sol', ayla: 'epf_c3_ayla' },
    soloScene: { soledad: 'epi_c3_sol', ayla: 'epi_c3_ayla' },
    soloNotice: {
      kicker: '✦ Antes de empezar ✦',
      title: 'El final (en solitario)',
      paragraphs: [
        'El final ya está decidido: **sin ancla**, malo; con un **ancla escondida**, neutro; con **3 grietas** o más, malo; con **1 o 2**, neutro; sin grietas y con tu ancla sujetándote a medianoche, **bueno**.',
        'Cada final que veas se guarda en **Finales**, en la galería. Hay **12 por ruta**. Si los ves todos, hay una recompensa.',
        '⚠️ **En el final bueno**, todavía puede abrirse una grieta en «Volver a por alguien». Si se abre, el mundo baja al final neutro.',
      ],
      button: 'Entendido',
    },
    // Aviso del ancla antes de la primera escena
    notice: {
      kicker: '✦ Antes de empezar ✦',
      title: 'El ancla',
      paragraphs: [
        'El ancla ya está decidida: viene del capítulo 2 y aquí no se puede cambiar. Decide **qué versión del final vives** y **qué imagen consigues**.',
        'Lo que pasa en el mundo (bueno, neutro o malo) lo decidisteis entre las dos, con las grietas y las anclas. Si una de las dos llegó **sin ancla**, juega la versión «sin ancla» de su final.',
        'Tus lazos siguen contigo aunque no sean tu ancla: todos tienen su final.',
        '⚠️ **En el final bueno**, todavía puede abrirse una grieta en «Volver a por alguien». Si se abre, el mundo baja al final neutro.',
      ],
      button: 'Entendido',
    },
  },
  [EPILOGO_BUENO_ID]: {
    title: 'Final · Epílogo: Solo nosotros',
    special: true,
    tag: 'Epílogo +18',
    published: '10/12/2026',
    modes: ['solo'],
    note: 'Epílogo del final bueno · solo en solitario · contenido erótico +18',
    endSubtitle: 'Fin del epílogo',
    // Se desbloquea al ver algún final bueno en esta ruta
    requiresEnding: 'bueno',
    gauge: { key: 'calor', label: 'Calor', max: 100 },
    synopsis: {
      soledad: 'Una semana después del mirador. La tinta duerme y Soledad tiene, por fin, una noche entera para ella. Solo falta decidir con quién la pasa.',
      ayla: 'Una semana después de la cueva. Nadie a quien salvar, nada que fotografiar para Astraea. Solo una noche y tres mensajes en el móvil.',
    },
    firstScene: { soledad: 'epilogo_sol', ayla: 'epilogo_ayl' },
    notice: {
      kicker: '✦ Antes de empezar ✦',
      title: 'Solo nosotros',
      paragraphs: [
        '🔞 **Contenido sexual explícito para mayores de 18 años.** Hay desnudos y sexo explícito entre adultos que se lo piden y se lo consienten. Si no quieres leerlo, elige a Luna o a Lydia.',
        'Cada noche romántica está escrita **a la manera de** un clásico de la novela erótica: Marguerite Duras, Anaïs Nin, Pauline Réage y Almudena Grandes, D. H. Lawrence. Es un homenaje al tono, con texto original.',
        'Al principio **eliges tu ancla** para esta noche y vives su episodio. Cada ancla tiene el suyo: puedes volver a jugar para ver los demás.',
        'El medidor **Calor** sube con lo que te atreves a hacer. No hay respuestas malas: todas las ramas llegan al amanecer.',
        'Con tu familia y tus amigas la noche es tierna, no romántica.',
      ],
      button: 'Entendido',
    },
  },
  [VOLVER_NORMALIDAD_ID]: {
    title: 'Intentando volver a la normalidad',
    special: true,
    tag: 'Cuarta pared',
    published: '10/12/2026',
    modes: ['solo', 'multi'],
    note: 'Continuación de «Vida en el piso franco» · último episodio del otome',
    endSubtitle: 'Gracias por jugar. No hay más episodios.',
    lovometer: true,
    // Lovómetro solo de estos personajes (el resto no puntúa en este episodio)
    meters: { soledad: ['soledad', 'ayla'], ayla: ['ayla', 'soledad', 'frey'] },
    // Medidor propio del episodio: cuánto vuelve la jugadora a su vida (máximo canon por ruta)
    gauge: { key: 'normalidad', label: 'Normalidad', max: { soledad: 115, ayla: 105 } },
    synopsis: {
      soledad: 'Ayer nos abrazamos y desaparecimos. Hoy me despierto otra vez con el pelo de Soledad y su voz dentro de la cabeza. Toca declarar en comisaría, devolver un colgante y, sobre todo, encontrar la salida de verdad.',
      ayla: 'Ayer nos despedimos. Hoy me despierto con rizos pelirrojos y una cámara al cuello. Toca declarar delante de Frey sin poder mentir, devolverle el colgante a Grace y aprender a irme sin mirar atrás.',
    },
    firstScene: {
      soledad: 'sol_vn_especial',
      ayla:    'ayla_vn_especial',
    },
    notice: {
      kicker: '✦ Episodio de cierre ✦',
      title: 'Intentando volver a la normalidad',
      paragraphs: [
        'Este es el **último episodio** de EDEL alternativo. Continúa «Vida en el piso franco»: Sara e Isa vuelven a despertarse dentro de Soledad y Ayla.',
        'Esta vez no se mide el romance. El medidor **Normalidad** mide cuánto vuelve tu jugadora a su vida. Vas a tomar **11 decisiones**: las que te acercan a la salida suben la Normalidad. Ninguna corta el episodio: **todas las ramas llegan a la calle**.',
        'Hay **dos imágenes** por ruta. Cada una depende de dos decisiones clave, que puedes ver en el menú.',
        'Las personas reales que aparecen lo hacen como personajes de ficción. Si algo no te encaja o prefieres que se cambie, se cambia.',
      ],
      button: 'Entendido',
    },
  },
}

/** Primera escena; en solitario, la versión individual si el episodio la tiene. */
export function getFirstScene(epNum, protagonistId, mode = 'multi') {
  const ep = EPISODES[epNum]
  return (mode === 'solo' && ep?.soloScene?.[protagonistId]) || ep?.firstScene?.[protagonistId] || null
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
    [EPILOGO_BUENO_ID]: '/assets/backgrounds/azotea_ciudad_noche.webp',
    [VOLVER_NORMALIDAD_ID]: '/assets/backgrounds/casa_soledad_exterior_dia.webp',
  },
  soledad: {
    [EPILOGO_BUENO_ID]: '/assets/backgrounds/habitacion_frey_noche.webp',
    [SPECIAL_4_ID]: '/assets/backgrounds/piso_franco_dia.webp',
    [SPECIAL_29N_ID]: '/assets/backgrounds/comedor_soledad_dia.webp',
    [RUTA_APROBADO_ID]: '/assets/backgrounds/coche_interior_noche.webp',
    [VOLVER_NORMALIDAD_ID]: '/assets/backgrounds/comisaria_tarde.webp',
  },
  ayla: {
    [SPECIAL_4_ID]: '/assets/backgrounds/piso_franco_noche.webp',
    [SPECIAL_29N_ID]: '/assets/backgrounds/residencia_habitacion_dia.webp',
    [VOLVER_NORMALIDAD_ID]: '/assets/backgrounds/comisaria_tarde.webp',
  },
}
