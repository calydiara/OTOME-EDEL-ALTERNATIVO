export const GALLERY_IMAGES = [
  {
    id: 'isa_ayla_abrazo',
    file: 'gallery_ayla/isa_ayla_abrazo.webp',
    title: 'El abrazo',
    subtitle: 'Isa y Ayla',
    routes: ['ayla'],
    episode: 4.5,
  },
  // Especial «Domingo 29N»: una imagen por partido; en cada partida solo se
  // consigue la del partido al que acaba votando la protagonista
  ...[
    ['fa', 'a Frente Amplio'], ['psoe', 'al PSOE'], ['pp', 'al PP'], ['vox', 'a Vox'],
  ].flatMap(([party, label]) => [
    {
      id: `cg_final_29n_soledad_${party}`,
      file: `gallery_soledad/cg_final_29n_soledad_${party}.webp`,
      title: `Vota ${label}`,
      subtitle: 'Domingo 29N',
      routes: ['soledad'],
      episode: 4.8,
    },
    {
      id: `cg_final_29n_ayla_${party}`,
      file: `gallery_ayla/cg_final_29n_ayla_${party}.webp`,
      title: `Vota ${label}`,
      subtitle: 'Domingo 29N',
      routes: ['ayla'],
      episode: 4.8,
    },
  ]),
  {
    id: 'sara_soledad_abrazo',
    file: 'gallery_soledad/sara_soledad_abrazo.webp',
    title: 'El abrazo',
    subtitle: 'Sara y Soledad',
    routes: ['soledad'],
    episode: 4.5,
  },
]

export function getGalleryImage(id) {
  return GALLERY_IMAGES.find((img) => img.id === id) ?? null
}
