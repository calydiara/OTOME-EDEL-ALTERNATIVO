export const PROTAGONISTS = [
  {
    id: 'soledad',
    name: 'Soledad Ramírez',
    age: '22 años',
    nationality: 'Española',
    description: 'Joven de apariencia tranquila que retoma sus estudios en la Universidad Somnia. Observa más de lo que deja ver.',
    landingBio: 'He vuelto a la Universidad Somnia para terminar lo que dejé a medias. Dicen que soy tranquila, pero es solo que prefiero observar antes de hablar. Hay caras conocidas por aquí... y no todas me alegran igual.',
    creator: 'saramarillo',
    avatar: '/assets/sprites/soledad/arc1_happy.webp',
    color: 'var(--color-soledad)',
    available: true,
    looks: [
      { id: 'arc1', description: 'Pelo largo castaño', episodes: '1–13' },
      { id: 'arc2', description: 'Pelo corto (se lo corta en ep. 14)', episodes: '14+' },
    ],
  },
  {
    id: 'ayla',
    name: 'Ayla Solberg',
    age: '21 años',
    nationality: 'Noruega',
    description: 'Estudiante de arte y arqueología. Porte elegante, mirada serena y un ligero acento nórdico.',
    landingBio: 'Estudio arte y arqueología, aunque a veces siento que investigo más a las personas que a las piedras. Vengo de lejos, pero esta ciudad empieza a sentirse menos extraña de lo que esperaba.',
    creator: 'isaweakness',
    avatar: '/assets/sprites/ayla/arc1_happy.webp',
    color: 'var(--color-ayla)',
    available: true,
  },
]

export const NPC_CHARACTERS = [
  {
    id: 'ethan',
    name: 'Ethan',
    role: 'Líder del Club Paranormal',
    avatar: '/assets/avatars/Ethan.webp',
    color: 'var(--color-ethan)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
    looks: [
      { id: 'arc1', description: 'Pelo azul azabache', episodes: '1–12' },
      { id: 'arc2', description: 'Pelo negro (cambio de look ep. 13)', episodes: '13+' },
    ],
  },
  {
    id: 'ryan',
    name: 'Ryan',
    role: 'Trabajador de bar',
    avatar: '/assets/avatars/Ryan.webp',
    color: 'var(--color-ryan)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'lydia',
    name: 'Lydia',
    role: 'Compañera de cuarto de Ayla',
    avatar: '/assets/avatars/Lydia.webp',
    color: 'var(--color-lydia)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'frey',
    name: 'Frey',
    role: 'Policía',
    avatar: '/assets/avatars/Frey.webp',
    color: 'var(--color-frey)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'grace',
    name: 'Grace',
    role: '???',
    avatar: '/assets/avatars/Grace.webp',
    color: 'var(--color-grace)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'angry', 'silueta'],
    alwaysMystery: true,
  },
  {
    id: 'saphire',
    name: 'Saphire',
    role: 'Compañera de cuarto de Maven',
    avatar: '/assets/sprites/saphire/arc1.webp',
    color: 'var(--color-sappire)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'xavier',
    name: 'Xavier de Crimson',
    role: '???',
    avatar: '/assets/avatars/Xavier.png',
    color: 'var(--color-xavier)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'luna',
    name: 'Luna',
    role: 'Astraea',
    avatar: '/assets/avatars/Luna.webp',
    color: 'var(--color-luna)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'aurora',
    name: 'Aurora',
    role: '???',
    avatar: '/assets/avatars/Aurora.png',
    color: 'var(--color-aurora)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'dani',
    name: 'Dani',
    role: '???',
    avatar: '/assets/avatars/Dani.png',
    color: 'var(--color-dani)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'estrella',
    name: 'Estrella',
    role: '???',
    avatar: '/assets/sprites/estrella/arc1.webp',
    color: 'var(--color-estrella)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'angry'],
  },
  {
    id: 'leo',
    name: 'Leo',
    role: '???',
    avatar: '/assets/sprites/leo/arc1.webp',
    color: 'var(--color-leo)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    // Los sprites están en la carpeta noah/ (antes noa/)
    id: 'noa',
    name: 'Noah',
    role: 'Abre portales — compañero de Frey',
    avatar: '/assets/avatars/Noa.png',
    spriteDir: 'noah',
    color: 'var(--color-noa)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
    isChild: true,
  },
  {
    id: 'ona',
    name: 'Ona',
    role: 'Facción de Erebo',
    avatar: '/assets/sprites/ona/arc1.webp',
    color: 'var(--color-ona)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'apolo',
    name: 'Apolo',
    role: 'Dios — solo perceptible por Soledad',
    avatar: '/assets/sprites/apolo/arc1.webp',
    color: 'var(--color-apolo)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
    protagonistOnly: 'soledad',
    spriteSize: 'small',
  },
  {
    id: 'lucas',
    name: 'Lucas',
    role: '???',
    avatar: '/assets/avatars/Lucas.webp',
    color: 'var(--color-lucas)',
    expressions: ['neutral', 'happy', 'blush', 'sad', 'surprised', 'angry'],
  },
  {
    id: 'madre',
    name: 'Victoria',
    role: 'Madre de Soledad',
    avatar: '/assets/sprites/madre/arc1.webp',
    color: 'var(--color-madre)',
    expressions: ['neutral', 'happy', 'sad', 'angry', 'emocionada'],
  },
  {
    id: 'padre',
    name: 'Javier',
    role: 'Padre de Soledad',
    avatar: '/assets/sprites/padre/arc1.webp',
    color: 'var(--color-padre)',
    expressions: ['neutral', 'happy', 'sad', 'angry'],
  },
  {
    id: 'hermana_luna',
    name: 'Luna',
    role: 'Hermana de Soledad',
    avatar: '/assets/avatars/Luna.webp',
    color: 'var(--color-hermana-luna)',
    expressions: ['neutral'],
  },
  {
    id: 'policia',
    name: 'Policía',
    role: 'Comisaría de Guadalajara',
    avatar: '/assets/sprites/policia/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral'],
    hideFromList: true,
    noAffinity: true,   // no puntúa: sin lovómetro
  },
  {
    // Policía de la puerta del piso franco (Julio en el episodio especial).
    // Usa el sprite del policía (carpeta policia/), como pide el guion del episodio 4.
    id: 'jackson',
    name: 'Jackson',
    role: 'Policía de la puerta',
    avatar: '/assets/sprites/policia/arc1.webp',
    spriteDir: 'policia',
    color: 'var(--color-policia)',
    expressions: ['neutral'],
    hideFromList: true,
    noAffinity: true,   // no puntúa: sin lovómetro
  },
  {
    id: 'silueta_hombre',
    name: 'Policía',
    role: 'NPC de paso',
    avatar: '/assets/sprites/silueta_hombre/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral'],
    hideFromList: true,
    noAffinity: true,   // no puntúa: sin lovómetro
  },
  {
    id: 'silueta_mujer',
    name: 'Comisaria',
    role: 'Comisaría de Guadalajara',
    avatar: '/assets/sprites/silueta_mujer/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral'],
    hideFromList: true,
    noAffinity: true,   // no puntúa: sin lovómetro
  },
  {
    // Personajes que no se listan en Personajes (Maven sale en el especial «Domingo 29N»)
    id: 'maven',
    name: 'Maven',
    role: '???',
    avatar: '/assets/sprites/maven/arc1_happy.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral', 'happy'],
    hideFromList: true,
  },
  {
    id: 'flix',
    name: 'Flix',
    role: '???',
    avatar: '/assets/sprites/flix/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral'],
    hideFromList: true,
  },
  {
    id: 'nico',
    name: 'Nico',
    role: '???',
    avatar: '/assets/sprites/nico/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral', 'surprised'],
    hideFromList: true,
  },
  {
    // Personajes del especial «Domingo 29N» (no se listan en Personajes)
    id: 'matteo',
    name: 'Matteo',
    role: 'Hermano de Maven',
    avatar: '/assets/sprites/matteo/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral', 'happy', 'angry'],
    hideFromList: true,
  },
  {
    id: 'caleb',
    name: 'Caleb',
    role: 'Amigo de Ethan',
    avatar: '/assets/sprites/Caleb/arc1.webp',
    spriteDir: 'Caleb',
    color: 'var(--color-policia)',
    expressions: ['neutral', 'happy'],
    hideFromList: true,
  },
  {
    id: 'ingrid',
    name: 'Ingrid',
    role: 'Madre de Ayla',
    avatar: '/assets/sprites/ingrid/arc1.webp',
    color: 'var(--color-ayla)',
    expressions: ['neutral'],
    hideFromList: true,
  },
  // Cameos de Corazón de Melón (sprites en CDM/<nombre>/, solo arc1)
  { id: 'cdm_castiel', name: 'Castiel', role: 'Cameo', avatar: '/assets/sprites/CDM/castiel/arc1.webp', spriteDir: 'CDM/castiel', color: 'var(--color-policia)', expressions: ['neutral'], hideFromList: true },
  { id: 'cdm_priya', name: 'Priya', role: 'Cameo', avatar: '/assets/sprites/CDM/priya/arc1.webp', spriteDir: 'CDM/priya', color: 'var(--color-policia)', expressions: ['neutral'], hideFromList: true },
  { id: 'cdm_ryan', name: 'Rayan Zaidi', role: 'Cameo', avatar: '/assets/sprites/CDM/rayan/arc1.webp', spriteDir: 'CDM/rayan', color: 'var(--color-policia)', expressions: ['neutral'], hideFromList: true },
  { id: 'cdm_nathaniel', name: 'Nathaniel', role: 'Cameo', avatar: '/assets/sprites/CDM/nathaniel/arc1.webp', spriteDir: 'CDM/nathaniel', color: 'var(--color-policia)', expressions: ['neutral'], hideFromList: true },
  { id: 'cdm_armin', name: 'Armin', role: 'Cameo', avatar: '/assets/sprites/CDM/armin/arc1.webp', spriteDir: 'CDM/armin', color: 'var(--color-policia)', expressions: ['neutral'], hideFromList: true },
  { id: 'cdm_kentin', name: 'Kentin', role: 'Cameo', avatar: '/assets/sprites/CDM/kentin/arc1.webp', spriteDir: 'CDM/kentin', color: 'var(--color-policia)', expressions: ['neutral'], hideFromList: true },
  { id: 'cdm_lysandro', name: 'Lysandro', role: 'Cameo', avatar: '/assets/sprites/CDM/lysandro/arc1.webp', spriteDir: 'CDM/lysandro', color: 'var(--color-policia)', expressions: ['neutral'], hideFromList: true },
  { id: 'cdm_hyun',name: 'Hyun', role: 'Cameo', avatar: '/assets/sprites/CDM/hyun/arc1.webp', spriteDir: 'CDM/hyun', color: 'var(--color-policia)', expressions: ['neutral'], hideFromList: true },
  {
    id: 'servidor_himnos',
    name: 'Servidor de Himnos',
    role: '???',
    avatar: '/assets/sprites/servidor_himnos/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral'],
    hideFromList: true,
  },
  {
    // Persona real del grupo Las vitaminadas (episodio especial)
    id: 'isa',
    name: 'Isa',
    role: 'Jugadora de Ayla',
    avatar: '/assets/sprites/isa/arc1.webp',
    color: 'var(--color-ayla)',
    expressions: ['neutral'],
    hideFromList: true,
  },
  {
    // Persona real del grupo Las vitaminadas (episodio especial)
    id: 'sara',
    name: 'Sara',
    role: 'Jugadora de Soledad',
    avatar: '/assets/sprites/sara/arc1.webp',
    color: 'var(--color-soledad)',
    expressions: ['neutral'],
    hideFromList: true,
  },
  {
    // Persona real del grupo Las vitaminadas (episodio especial)
    id: 'persona_c',
    name: 'Claudia',
    role: 'La Máster',
    avatar: '/assets/sprites/persona_c/arc1.webp',
    color: 'var(--color-frey)',
    expressions: ['neutral'],
    hideFromList: true,
  },
  {
    // Persona real del grupo Las vitaminadas (episodio especial)
    id: 'persona_a',
    name: 'Ana',
    role: 'Vitaminada',
    avatar: '/assets/sprites/persona_a/arc1.webp',
    color: 'var(--color-grace)',
    expressions: ['neutral'],
    hideFromList: true,
  },
  {
    // Persona real del grupo Las vitaminadas (episodio especial)
    id: 'persona_l',
    name: 'Lore',
    role: 'Prima de Sara',
    avatar: '/assets/sprites/persona_l/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral'],
    hideFromList: true,
  },
  {
    // Persona real del grupo Las vitaminadas (episodio especial)
    id: 'persona_j',
    name: 'Julio',
    role: 'Policía de guardia',
    avatar: '/assets/sprites/persona_j/arc1.webp',
    color: 'var(--color-policia)',
    expressions: ['neutral'],
    hideFromList: true,
  },
]

/**
 * POVs de NPC (pruebas): episodios jugables desde el punto de vista de un
 * personaje no protagonista. Los guiones los ha escrito una IA a partir de la
 * historia, no forman parte de la campaña original (se avisa al empezar).
 * Funcionan como una protagonista más en la partida (avatar, color, sprite
 * de la cara en burbujas), pero no tienen ruta propia de episodios, galería
 * ni afinidades.
 */
export const NPC_POVS = []

/** Protagonista o POV de NPC por id (para avatar, color y nombre en partida). */
export const findProtagonist = (id) =>
  PROTAGONISTS.find((p) => p.id === id) ?? NPC_POVS.find((p) => p.id === id)

export const isNpcPov = (id) => NPC_POVS.some((p) => p.id === id)
