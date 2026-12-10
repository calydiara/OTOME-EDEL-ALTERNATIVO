// Finales del episodio final, por ruta: «final:ancla» (lo que guarda markEnding).
export const ENDINGS = {
  soledad: [
    ['bueno:luna', 'Bueno · Luna'], ['bueno:ethan', 'Bueno · Ethan'], ['bueno:frey', 'Bueno · Frey'],
    ['neutro:luna', 'Neutro · Luna'], ['neutro:ethan', 'Neutro · Ethan'], ['neutro:frey', 'Neutro · Frey'],
    ['neutro:ryan', 'Neutro · Ryan'], ['neutro:dani', 'Neutro · Dani'],
    ['malo:luna', 'Malo · Luna'], ['malo:ethan', 'Malo · Ethan'], ['malo:frey', 'Malo · Frey'], ['malo:sin', 'Malo · sin ancla'],
  ],
  ayla: [
    ['bueno:xavier', 'Bueno · Xavier'], ['bueno:lydia', 'Bueno · Lydia'], ['bueno:ethan', 'Bueno · Ethan'],
    ['neutro:xavier', 'Neutro · Xavier'], ['neutro:lydia', 'Neutro · Lydia'], ['neutro:ethan', 'Neutro · Ethan'],
    ['neutro:frey', 'Neutro · Frey'], ['neutro:nico', 'Neutro · Nico'],
    ['malo:xavier', 'Malo · Xavier'], ['malo:lydia', 'Malo · Lydia'], ['malo:ethan', 'Malo · Ethan'], ['malo:sin', 'Malo · sin ancla'],
  ],
}

// Recompensa al ver los 12 finales de una ruta
export const ENDINGS_REWARD = {
  soledad: {
    title: 'Una página del cuaderno',
    lines: [
      'Una página del cuaderno que no recuerdas haber escrito. Doce bocetos pequeños, uno por cada vida. Debajo, con su letra:',
      'No hay una buena. Hay doce en las que alguien me quiso lo bastante para quedarse. Con eso me vale.',
    ],
  },
  ayla: {
    title: 'Una hoja de contactos',
    lines: [
      'Una hoja de contactos con doce fotos. En el margen, a lápiz, la letra de su padre:',
      'Jenta mi. Todas son verdad. Elige la que quieras colgar.',
    ],
  },
}
