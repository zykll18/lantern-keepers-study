// The Lantern Keeper's Study — tuning and layout constants.
// One room, one evening: the keeper's study at dusk, 1280x720.
export const VIEW = { width: 1280, height: 720 };

// The room: wall above the floor line, wooden floor below it.
export const ROOM = {
  floorY: 500,
  wallTop: 0,
  // Dialogue bar and inventory strip along the bottom.
  dialogue: { x: 40, y: 566, w: 1200, h: 82 },
  inventory: { x: 40, y: 652, w: 1200, h: 60 },
  hint: { x: 40, y: 10, w: 1200, h: 30 },
};

// Wren, the apprentice, walks the floor line.
export const WREN = {
  startX: 300,
  floorY: 548,
  height: 112,
  speed: 290, // px per second
  walkRange: { min: 90, max: 1190 },
};

// Hotspots: where a click lands, what the room calls it, where Wren walks to.
export const HOTSPOTS = {
  window: { x: 60, y: 70, w: 200, h: 260, name: 'Storm window', walkX: 160 },
  painting: { x: 330, y: 90, w: 230, h: 170, name: 'Old painting', walkX: 445 },
  bookshelf: { x: 990, y: 80, w: 150, h: 320, name: 'Bookshelf', walkX: 1065 },
  drawer: { x: 660, y: 440, w: 160, h: 80, name: 'Locked drawer', walkX: 740 },
  lamp: { x: 880, y: 318, w: 60, h: 84, name: 'Brass lamp', walkX: 910 },
  radio: { x: 640, y: 348, w: 80, h: 54, name: 'Shortwave radio', walkX: 680 },
  elias: { x: 1000, y: 420, w: 140, h: 140, name: 'Elias, the keeper', walkX: 1000 },
  desk: { x: 620, y: 400, w: 340, h: 160, name: "Elias's desk", walkX: 790 },
};

// The furniture's painted geometry, shared by the world and the renderer.
export const FURNITURE = {
  window: { x: 60, y: 70, w: 200, h: 260, arch: 46 },
  painting: { x: 330, y: 90, w: 230, h: 170 },
  bookshelf: { x: 990, y: 80, w: 150, h: 320 },
  desk: { x: 620, y: 400, w: 340, h: 160 },
  drawer: { x: 660, y: 440, w: 160, h: 80 },
  lamp: { x: 880, y: 318, w: 60, h: 84 },
  radio: { x: 640, y: 348, w: 80, h: 54 },
  fireplace: { x: 1150, y: 320, w: 110, h: 240 },
  armchair: { x: 1000, y: 430, w: 140, h: 130 },
  rug: { cx: 640, cy: 528, rx: 320, ry: 26 },
};

// What the player carries. The strip starts with two objects in it.
export const ITEMS = {
  matches: { id: 'matches', name: 'Matches', blurb: 'A box of matches, half full.' },
  notebook: { id: 'notebook', name: 'Notebook', blurb: 'Your keeper’s notebook. The storm frequency is written inside: 87.5.' },
  key: { id: 'key', name: 'Small brass key', blurb: 'A small brass key, hidden behind the painting.' },
  oil: { id: 'oil', name: 'Oil can', blurb: 'A can of lamp oil, heavy and full.' },
};

// The room's palette: dusk teal against warm wood and lamplight.
export const PALETTE = {
  wallTop: '#33506b',
  wallBottom: '#1d3242',
  wainscot: '#2a2118',
  floorTop: '#6b4a2f',
  floorBottom: '#4a3220',
  rug: '#7d2e35',
  rugBorder: '#c9a35a',
  wood: '#6b4226',
  woodDark: '#54341e',
  brass: '#c9a35a',
  brassDark: '#8a6d33',
  parchment: '#f2e6c9',
  parchmentDark: '#d9c69a',
  ink: '#2b2620',
  dialogueBar: '#efe3c2',
  dialogueEdge: '#8a6d33',
  inventoryBar: '#241a12',
  inventorySlot: '#3a2c1e',
  inventoryEdge: '#6b4a2f',
  glowWarm: 'rgba(255, 190, 90, 0.55)',
  glowCool: 'rgba(120, 170, 220, 0.18)',
  hotspot: 'rgba(255, 215, 130, 0.9)',
};
