/** Tono claro de cada ruta (nube de pensamiento). */
export const ROUTE_TINT = { soledad: '#fbe7b0', ayla: '#d3e2f8' }

/**
 * Colores de cada ruta (diseño EDEL alternativo):
 * Sara/Soledad → mostaza · Isa/Ayla → lapislázuli.
 * `vars` son las variables CSS que usan las pantallas .route-themed.
 */
export const ROUTE = {
  soledad: {
    player: 'Sara', name: 'Soledad', border: '#d9a514', hover: '#e0952e', ink: '#7a5800', onDark: '#f2c14e',
    face: 'linear-gradient(#fbdca0, #f3c467)', light: '#f6ddba', card: '#e0952e', cardText: '#f0b45f',
    vars: { '--acc': '#e0ac1f', '--acc-rgb': '224,172,31', '--acc-l': '#f7d36b', '--acc-d': '#b8860b', '--acc-t': '#f2c14e', '--acc-ink': '#1d1b48', '--acc-soft': '#fff1c2' },
  },
  ayla: {
    player: 'Isa', name: 'Ayla', border: '#26619c', hover: '#26619c', ink: '#26619c', onDark: '#8fb4f0',
    face: 'linear-gradient(#bfe3cd, #8fcaa6)', light: '#c9ead6', card: '#43b07c', cardText: '#8fe3a8',
    vars: { '--acc': '#3a74c9', '--acc-rgb': '58,116,201', '--acc-l': '#7fa6e6', '--acc-d': '#26619c', '--acc-t': '#8fb4f0', '--acc-ink': '#ffffff', '--acc-soft': '#dfe9fb' },
  },
}
export const routeOf = (id) => ROUTE[id] ?? ROUTE.soledad
