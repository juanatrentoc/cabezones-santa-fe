// Datos de equipos y jugadores. Colores inspirados en las camisetas reales
// (no se reproduce ningún escudo oficial, solo paleta y franjas).

export const TEAMS = {
  gimnasia: {
    id: 'gimnasia',
    name: 'Gimnasia y Esgrima',
    short: 'GEF',
    attackSide: 'right', // ataca el aro derecho durante todo el partido
    neckStyle: 'round',
    colors: {
      jersey: 0x16213e, // azul marino
      stripe: 0xc9ccd3, // franja gris/plateada
      stripeLine: 0x0f1730,
      trim: 0xffffff, // ribete blanco
      shorts: 0x16213e,
      shortsTrim: 0xffffff,
      number: 0xd31f3c,
    },
    players: [
      {
        id: 'alfonso',
        name: 'Alfonso',
        hair: 0x2b2420,
        hairStyle: 'swept',
        beard: true,
        earring: true,
        scale: 1.0,
      },
      {
        id: 'sabatini',
        name: 'Sabatini',
        hair: 0x4a3222,
        hairStyle: 'short',
        beard: false,
        earring: false,
        scale: 1.0,
      },
    ],
  },
  rivadavia: {
    id: 'rivadavia',
    name: 'Rivadavia',
    short: 'RIV',
    attackSide: 'left', // ataca el aro izquierdo durante todo el partido
    neckStyle: 'v',
    colors: {
      jersey: 0xd31f2f, // rojo
      stripe: null, // camiseta lisa, sin franja
      stripeLine: null,
      trim: 0x141a2e, // ribete azul marino/negro en cuello en V y sisas
      shorts: 0xd31f2f,
      shortsTrim: 0x141a2e,
      number: 0xffffff,
    },
    players: [
      {
        id: 'cabre',
        name: 'Cabré',
        hair: 0x4a3826,
        hairStyle: 'messy',
        beard: true,
        earring: false,
        scale: 1.08,
      },
      {
        id: 'pichiani',
        name: 'Espichiani',
        hair: 0x241c18,
        hairStyle: 'short',
        beard: false,
        earring: false,
        scale: 0.96,
      },
    ],
  },
};

export function getTeam(id) {
  return TEAMS[id];
}

export function getOpponent(id) {
  return id === 'gimnasia' ? TEAMS.rivadavia : TEAMS.gimnasia;
}
