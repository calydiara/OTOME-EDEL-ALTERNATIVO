/**
 * Decisiones clave de cada episodio: las que deciden si se consigue (o no)
 * la imagen de la galería. Desde el menú lateral (☰) se puede saltar
 * directamente a cualquiera de ellas.
 *
 * Cada entrada: { scene, node, label, image }
 *   scene → id del JSON de escena donde está la decisión
 *   node  → id del nodo "choice" al que se salta
 *   label → descripción corta del momento (sin desvelar la opción correcta)
 *   image → id de la imagen de galería que depende de esa decisión
 *
 * Para añadir una decisión nueva basta con una línea aquí.
 */
const D = (scene, node, label, image) => ({ scene, node, label, image })

export const KEY_DECISIONS = {
  soledad: {
    4.5: [
      D('sol_ep4_especial', 's10_13', 'Ana ha vuelto a cambiar de tema', 'sara_soledad_abrazo'),
      D('sol_ep4_especial', 's13_14', '¿Qué haces con el colgante?', 'sara_soledad_abrazo'),
      D('sol_ep4_especial', 's14_10', '¡Rápido! ¿Dónde te escondes?', 'sara_soledad_abrazo'),
      D('sol_ep4_especial', 's15_05', 'Ryan espera en el rellano', 'sara_soledad_abrazo'),
      D('sol_ep4_especial', 's18_10', 'Claudia y Julio, al otro lado de la puerta', 'sara_soledad_abrazo'),
    ],
    5.9: [
      D('sol_vn_especial', 'sar_vn_d07', 'El reflejo no te imita', 'sara_soledad_espejo'),
      D('sol_vn_especial', 'sar_vn_d08', '¿A quién le toca esta historia?', 'sara_soledad_espejo'),
      D('sol_vn_especial', 'sar_vn_d10', '¿Qué le contestas a Claude?', 'cuatro_puerta_edel'),
      D('sol_vn_especial', 'sar_vn_d11', 'Soledad te señala la acera', 'cuatro_puerta_edel'),
    ],
  },
  ayla: {
    4.5: [
      D('ayla_ep4_especial', 's2_16', 'Sara, a punto de hiperventilar', 'isa_ayla_abrazo'),
      D('ayla_ep4_especial', 's12_19', '¿Qué hacéis con el colgante?', 'isa_ayla_abrazo'),
      D('ayla_ep4_especial', 's13_09', 'Frey, al otro lado de la puerta', 'isa_ayla_abrazo'),
      D('ayla_ep4_especial', 's13_15', '¡Rápido! ¿Dónde te escondes?', 'isa_ayla_abrazo'),
      D('ayla_ep4_especial', 's14_05', 'Lydia espera en el rellano', 'isa_ayla_abrazo'),
      D('ayla_ep4_especial', 's17_26', 'La teoría de Claudia', 'isa_ayla_abrazo'),
    ],
    5.9: [
      D('ayla_vn_especial', 'isa_vn_d06', 'Sara te da la caja', 'isa_grace_hall'),
      D('ayla_vn_especial', 'isa_vn_d07', 'Grace habla de olvidar', 'isa_grace_hall'),
      D('ayla_vn_especial', 'isa_vn_d10', 'Sara lee el mensaje de Claude', 'cuatro_puerta_edel_isa'),
      D('ayla_vn_especial', 'isa_vn_d11', 'Soledad señala la acera', 'cuatro_puerta_edel_isa'),
    ],
  },
}

/** Escenas (JSON) que componen cada episodio, por ruta. */
const EPISODE_SCENES = {
  soledad: {
    4.5: ['sol_ep4_especial'],
    5.9: ['sol_vn_especial'],
  },
  ayla: {
    4.5: ['ayla_ep4_especial'],
    5.9: ['ayla_vn_especial'],
  },
}

/**
 * Decisiones clave del episodio al que pertenece la escena en curso
 * (un episodio puede repartirse en varias escenas, como el 1).
 */
export function getKeyDecisionsForScene(protagonistId, sceneId) {
  const scenesByEpisode = EPISODE_SCENES[protagonistId]
  if (!scenesByEpisode || !sceneId) return []
  for (const [ep, scenes] of Object.entries(scenesByEpisode)) {
    if (scenes.includes(sceneId)) return KEY_DECISIONS[protagonistId]?.[ep] ?? []
  }
  return []
}
