// The Lantern Keeper's Study — the renderer, part 1: the painted room.
// Everything is drawn in code on one canvas: dusk-teal walls, warm wood, the storm
// window, the painting and its hidden niche, the desk, the lamp, the radio, the fire,
// Elias dozing in his chair, and Wren walking the floor. No borrowed images.
import { FURNITURE, HOTSPOTS, PALETTE, ROOM, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, cx, cy, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.closePath();
}

/** The room itself: wall, wainscot, floorboards, rug, and the storm window. */
function drawRoom(ctx, state, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, ROOM.floorY);
  wall.addColorStop(0, PALETTE.wallTop);
  wall.addColorStop(1, PALETTE.wallBottom);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, ROOM.floorY);
  // Wainscot rail and panelling.
  ctx.fillStyle = PALETTE.wainscot;
  ctx.fillRect(0, ROOM.floorY - 14, VIEW.width, 14);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let x = 120; x < VIEW.width; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, ROOM.floorY - 120);
    ctx.lineTo(x, ROOM.floorY - 14);
    ctx.stroke();
  }
  // Wooden floor: planks with grain and a warm gradient.
  const floor = ctx.createLinearGradient(0, ROOM.floorY, 0, VIEW.height);
  floor.addColorStop(0, PALETTE.floorTop);
  floor.addColorStop(1, PALETTE.floorBottom);
  ctx.fillStyle = floor;
  ctx.fillRect(0, ROOM.floorY, VIEW.width, VIEW.height - ROOM.floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = ROOM.floorY + 22; y < VIEW.height; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  for (let x = 90; x < VIEW.width; x += 190) {
    ctx.beginPath();
    ctx.moveTo(x, ROOM.floorY);
    ctx.lineTo(x - 30, VIEW.height);
    ctx.stroke();
  }
  // The rug, deep red with a brass border.
  ctx.fillStyle = PALETTE.rug;
  ellipse(ctx, FURNITURE.rug.cx, FURNITURE.rug.cy, FURNITURE.rug.rx, FURNITURE.rug.ry);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugBorder;
  ctx.lineWidth = 4;
  ellipse(ctx, FURNITURE.rug.cx, FURNITURE.rug.cy, FURNITURE.rug.rx - 10, FURNITURE.rug.ry - 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,163,90,0.5)';
  ctx.lineWidth = 2;
  ellipse(ctx, FURNITURE.rug.cx, FURNITURE.rug.cy, FURNITURE.rug.rx - 34, FURNITURE.rug.ry - 16);
  ctx.stroke();
  drawWindow(ctx, state, t);
  drawShipsWheel(ctx);
}

/** A brass ship's wheel on the wall above the desk, to fill the middle of the room. */
function drawShipsWheel(ctx) {
  const cx = 790;
  const cy = 200;
  ctx.strokeStyle = '#8a6d33';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
    ctx.lineTo(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62);
    ctx.stroke();
  }
  ctx.fillStyle = '#c9a35a';
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d33';
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
}

/** The arched window: a storm sea, rain, and a far lighthouse that wakes with the lamp. */
function drawWindow(ctx, state, t) {
  const w = FURNITURE.window;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + w.arch);
  ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 26, w.x + w.w, w.y + w.arch);
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.closePath();
  ctx.clip();
  // Storm sky and sea.
  const sky = ctx.createLinearGradient(0, w.y, 0, w.y + w.h);
  sky.addColorStop(0, '#4a6b8c');
  sky.addColorStop(0.55, '#5d7d99');
  sky.addColorStop(0.56, '#2c4a63');
  sky.addColorStop(1, '#1c3247');
  ctx.fillStyle = sky;
  ctx.fillRect(w.x, w.y, w.w, w.h);
  // The far lighthouse, dark against the sky; its beam sweeps once the lamp burns.
  ctx.fillStyle = '#1a2a3a';
  ctx.fillRect(w.x + 138, w.y + 96, 16, 66);
  ctx.beginPath();
  ctx.moveTo(w.x + 134, w.y + 96);
  ctx.lineTo(w.x + 146, w.y + 78);
  ctx.lineTo(w.x + 158, w.y + 96);
  ctx.closePath();
  ctx.fill();
  if (state.flags.lampLit) {
    const sweep = Math.sin(t * 0.7) * 0.5 + 0.5;
    ctx.fillStyle = `rgba(255, 220, 130, ${0.16 + sweep * 0.12})`;
    ctx.beginPath();
    ctx.moveTo(w.x + 146, w.y + 86);
    ctx.lineTo(w.x + 196, w.y + 66 + sweep * 22);
    ctx.lineTo(w.x + 196, w.y + 108 + sweep * 22);
    ctx.closePath();
    ctx.fill();
  }
  // Rain, diagonal streaks that never stop.
  ctx.strokeStyle = 'rgba(220, 235, 245, 0.4)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i += 1) {
    const rx = w.x + ((i * 53 + t * 140) % (w.w + 30)) - 15;
    const ry = w.y + ((i * 71 + t * 300) % (w.h + 40)) - 20;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 6, ry + 16);
    ctx.stroke();
  }
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(w.x, w.y + w.h);
  ctx.lineTo(w.x, w.y + w.arch);
  ctx.quadraticCurveTo(w.x + w.w / 2, w.y - 26, w.x + w.w, w.y + w.arch);
  ctx.lineTo(w.x + w.w, w.y + w.h);
  ctx.stroke();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(w.x + w.w / 2, w.y + 6);
  ctx.lineTo(w.x + w.w / 2, w.y + w.h);
  ctx.moveTo(w.x, w.y + w.h * 0.55);
  ctx.lineTo(w.x + w.w, w.y + w.h * 0.55);
  ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(w.x - 8, w.y + w.h - 6, w.w + 16, 14);
}

/** The painting of the old lighthouse — and the niche it hides when swung open. */
function drawPainting(ctx, state, t) {
  const p = FURNITURE.painting;
  const open = state.flags.paintingOpen;
  // The dark niche behind the frame.
  ctx.fillStyle = '#120c06';
  ctx.fillRect(p.x + 14, p.y + 14, p.w - 28, p.h - 28);
  if (open && !state.flags.hasKey) {
    // The small brass key glints in the niche.
    const glint = 0.6 + Math.sin(t * 4) * 0.4;
    ctx.fillStyle = `rgba(255, 220, 130, ${glint})`;
    ctx.beginPath();
    ctx.arc(p.x + p.w / 2, p.y + p.h / 2 - 6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a35a';
    ctx.fillRect(p.x + p.w / 2 - 2, p.y + p.h / 2 - 2, 4, 26);
    ctx.fillRect(p.x + p.w / 2 - 2, p.y + p.h / 2 + 18, 12, 4);
    ctx.fillRect(p.x + p.w / 2 - 2, p.y + p.h / 2 + 26, 9, 4);
  }
  // The canvas, hinged on its left edge: closed flat, open swung out.
  ctx.save();
  ctx.translate(p.x, p.y + p.h / 2);
  ctx.transform(1, 0, open ? -0.42 : 0.02, 1, 0, 0);
  ctx.fillStyle = '#8a6d33';
  ctx.fillRect(-6, -p.h / 2 - 6, p.w + 12, p.h + 12);
  ctx.fillStyle = '#c9a35a';
  ctx.fillRect(0, -p.h / 2, p.w, p.h);
  // A little seascape: sky, sea, and the old lighthouse of 1911.
  const sky = ctx.createLinearGradient(0, -p.h / 2, 0, 0);
  sky.addColorStop(0, '#7d9bb5');
  sky.addColorStop(1, '#c8b48a');
  ctx.fillStyle = sky;
  ctx.fillRect(8, -p.h / 2 + 8, p.w - 16, p.h / 2 - 8);
  ctx.fillStyle = '#3d5a74';
  ctx.fillRect(8, 0, p.w - 16, p.h / 2 - 8);
  ctx.fillStyle = '#e8e0cc';
  ctx.fillRect(p.w / 2 - 8, -p.h / 2 + 26, 16, 66);
  ctx.fillStyle = '#8a2f2f';
  ctx.fillRect(p.w / 2 - 8, -p.h / 2 + 40, 16, 10);
  ctx.fillRect(p.w / 2 - 8, -p.h / 2 + 62, 16, 10);
  ctx.fillStyle = '#2b2620';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('The Old Light, 1911', 16, p.h / 2 - 14);
  ctx.restore();
}

/** The bookshelf: three shelves of logbooks, tide tables, and one broken-spined novel. */
function drawBookshelf(ctx) {
  const b = FURNITURE.bookshelf;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  const tones = ['#7d2e35', '#2f4f3a', '#33506b', '#8a6d33', '#5a3a5e', '#a35a2a', '#3a5a74'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const sy = b.y + 14 + shelf * 100;
    for (let i = 0; i < 9; i += 1) {
      const bw = 12 + ((i * 7 + shelf * 3) % 5);
      const bh = 62 + ((i * 11 + shelf * 5) % 18);
      ctx.fillStyle = tones[(i + shelf * 2) % tones.length];
      ctx.fillRect(b.x + 10 + i * 15, sy + 84 - bh, bw, bh);
    }
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(b.x + 6, sy + 84, b.w - 12, 8);
  }
}

/** The desk, its drawer (locked, then open with the oil inside), lamp, and radio. */
function drawDesk(ctx, state, t) {
  const d = FURNITURE.desk;
  const dr = FURNITURE.drawer;
  // Desktop and body.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(d.x - 10, d.y - 12, d.w + 20, 18);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(d.x, d.y + 6, d.w, d.h - 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(d.x + 170, d.y + 6);
  ctx.lineTo(d.x + 170, d.y + d.h);
  ctx.stroke();
  // The drawer front: keyhole while locked, slid open with the oil can inside.
  const open = state.flags.drawerOpen;
  const slide = open ? 26 : 0;
  ctx.fillStyle = '#7a4e2e';
  ctx.fillRect(dr.x, dr.y + slide, dr.w, dr.h - 6);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.strokeRect(dr.x, dr.y + slide, dr.w, dr.h - 6);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(dr.x + dr.w / 2 - 26, dr.y + slide + 12, 52, 7);
  if (!open) {
    ctx.fillStyle = '#241a12';
    ctx.beginPath();
    ctx.arc(dr.x + dr.w / 2, dr.y + 48, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(dr.x + dr.w / 2 - 2, dr.y + 48, 4, 12);
  } else if (!state.flags.hasOil) {
    // The oil can, wrapped in cloth, waiting in the open drawer.
    ctx.fillStyle = '#c9a35a';
    ctx.fillRect(dr.x + 52, dr.y + slide + 34, 56, 36);
    ctx.fillStyle = '#8a6d33';
    ctx.fillRect(dr.x + 100, dr.y + slide + 22, 10, 14);
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(dr.x + 44, dr.y + slide + 58, 72, 8);
  }
  drawRadio(ctx, state, t);
  drawLamp(ctx, state, t);
}

/** The shortwave radio: brass dial, speaker grille, and a green light when tuned. */
function drawRadio(ctx, state) {
  const r = FURNITURE.radio;
  ctx.fillStyle = '#2b2620';
  rr(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  rr(ctx, r.x + 8, r.y + 8, 34, 16, 3);
  ctx.fill();
  ctx.strokeStyle = '#8a2f2f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x + 10, r.y + 16);
  ctx.lineTo(r.x + 36, r.y + 16);
  ctx.stroke();
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.arc(r.x + 32, r.y + 16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a4038';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(r.x + 48 + i * 7, r.y + 10, 4, 34);
  ctx.fillStyle = state.flags.radioTuned ? '#7dc96b' : '#5a3a2e';
  ctx.beginPath();
  ctx.arc(r.x + 70, r.y + 44, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a35a';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('87.5', r.x + 12, r.y + 48);
}

/** The brass lamp on the desk: dry, oiled, or burning with a flickering flame. */
function drawLamp(ctx, state, t) {
  const l = FURNITURE.lamp;
  const lit = state.flags.lampLit;
  // Glass chimney and brass base.
  ctx.fillStyle = 'rgba(232, 224, 204, 0.75)';
  ctx.beginPath();
  ctx.moveTo(l.x + 14, l.y + 46);
  ctx.lineTo(l.x + 20, l.y + 6);
  ctx.lineTo(l.x + 40, l.y + 6);
  ctx.lineTo(l.x + 46, l.y + 46);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.ellipse(l.x + 30, l.y + 52, 26, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(l.x + 24, l.y + 58, 12, 24);
  ctx.beginPath();
  ctx.ellipse(l.x + 30, l.y + 82, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    const flick = Math.sin(t * 13) * 0.5 + Math.sin(t * 29) * 0.5;
    const fh = 26 + flick * 3;
    const glow = ctx.createRadialGradient(l.x + 30, l.y + 22, 4, l.x + 30, l.y + 22, 90);
    glow.addColorStop(0, 'rgba(255, 210, 110, 0.75)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(l.x + 30, l.y + 22, 90, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(l.x + 30, l.y + 38 - fh);
    ctx.quadraticCurveTo(l.x + 40, l.y + 26, l.x + 30, l.y + 14);
    ctx.quadraticCurveTo(l.x + 20, l.y + 26, l.x + 30, l.y + 38 - fh);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(l.x + 30, l.y + 34 - fh * 0.55);
    ctx.quadraticCurveTo(l.x + 36, l.y + 26, l.x + 30, l.y + 18);
    ctx.quadraticCurveTo(l.x + 24, l.y + 26, l.x + 30, l.y + 34 - fh * 0.55);
    ctx.fill();
  }
}

/** The fireplace: brick, mantel, and a fire that never goes out. */
function drawFireplace(ctx, state, t) {
  const f = FURNITURE.fireplace;
  ctx.fillStyle = '#7a4a3a';
  ctx.fillRect(f.x, f.y, f.w, f.h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 8; row += 1) {
    ctx.beginPath();
    ctx.moveTo(f.x, f.y + row * 30);
    ctx.lineTo(f.x + f.w, f.y + row * 30);
    ctx.stroke();
    for (let col = 0; col < 3; col += 1) {
      ctx.beginPath();
      ctx.moveTo(f.x + ((row % 2) * 18 + col * 36), f.y + row * 30);
      ctx.lineTo(f.x + ((row % 2) * 18 + col * 36), f.y + (row + 1) * 30);
      ctx.stroke();
    }
  }
  ctx.fillStyle = '#1a120c';
  ctx.fillRect(f.x + 14, f.y + 110, f.w - 28, 110);
  // The fire: three tongues that sway with the clock.
  for (let i = 0; i < 3; i += 1) {
    const sway = Math.sin(t * 6 + i * 2.1) * 5;
    const fh = 44 - i * 9 + Math.sin(t * 11 + i * 3) * 4;
    ctx.fillStyle = i === 0 ? '#ff8c2a' : i === 1 ? '#ffb347' : '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(f.x + 28 + i * 24 + sway, f.y + 214);
    ctx.quadraticCurveTo(f.x + 40 + i * 24 + sway, f.y + 214 - fh, f.x + 34 + i * 24 + sway, f.y + 214 - fh - 8);
    ctx.quadraticCurveTo(f.x + 28 + i * 24 + sway, f.y + 214 - fh, f.x + 20 + i * 24 + sway, f.y + 214);
    ctx.fill();
  }
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(f.x - 8, f.y - 12, f.w + 16, 16);
  ctx.fillStyle = '#c9a35a';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('EST. 1911', f.x + 28, f.y - 22);
  // The fire's glow on the wall.
  const glow = ctx.createRadialGradient(f.x + f.w / 2, f.y + 170, 10, f.x + f.w / 2, f.y + 170, 150);
  glow.addColorStop(0, 'rgba(255, 150, 60, 0.22)');
  glow.addColorStop(1, 'rgba(255, 150, 60, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(f.x - 120, f.y - 60, f.w + 240, f.h + 120);
}

// ---- characters ----

/** Elias, dozing in his armchair by the fire — awake and smiling once the lamp burns. */
function drawElias(ctx, state, t) {
  const a = FURNITURE.armchair;
  const awake = state.flags.lampLit || state.flags.ending;
  // The armchair: deep green, worn arms.
  ctx.fillStyle = '#2f4f3a';
  rr(ctx, a.x, a.y + 30, a.w, a.h - 30, 14);
  ctx.fill();
  ctx.fillStyle = '#243d2d';
  rr(ctx, a.x - 8, a.y + 44, 22, a.h - 44, 10);
  ctx.fill();
  rr(ctx, a.x + a.w - 14, a.y + 44, 22, a.h - 44, 10);
  ctx.fill();
  ctx.fillStyle = '#2f4f3a';
  rr(ctx, a.x + 8, a.y, a.w - 16, 56, 12);
  ctx.fill();
  // Elias himself: shawl, beard, cap — dozing with closed eyes, awake with open ones.
  const cx = a.x + a.w / 2;
  const bob = awake ? Math.sin(t * 2) * 1.5 : Math.sin(t * 0.9) * 2.5;
  ctx.fillStyle = '#4a3a2a';
  rr(ctx, cx - 34, a.y + 52 + bob, 68, 62, 16);
  ctx.fill();
  ctx.fillStyle = '#7d2e35';
  ctx.fillRect(cx - 34, a.y + 52 + bob, 68, 12);
  // Beard.
  ctx.fillStyle = '#d9d9d9';
  ctx.beginPath();
  ctx.moveTo(cx - 20, a.y + 66 + bob);
  ctx.lineTo(cx + 20, a.y + 66 + bob);
  ctx.lineTo(cx, a.y + 108 + bob);
  ctx.closePath();
  ctx.fill();
  // Face and cap.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(cx, a.y + 46 + bob, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f4f3a';
  ctx.beginPath();
  ctx.arc(cx, a.y + 40 + bob, 25, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 26, a.y + 38 + bob, 52, 6);
  // Eyes: closed lines while dozing, open dots once awake.
  ctx.strokeStyle = '#2b2620';
  ctx.lineWidth = 2;
  if (awake) {
    ctx.fillStyle = '#2b2620';
    ctx.beginPath();
    ctx.arc(cx - 9, a.y + 46 + bob, 2.5, 0, Math.PI * 2);
    ctx.arc(cx + 9, a.y + 46 + bob, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // A small smile.
    ctx.beginPath();
    ctx.arc(cx, a.y + 54 + bob, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 13, a.y + 46 + bob);
    ctx.lineTo(cx - 5, a.y + 46 + bob);
    ctx.moveTo(cx + 5, a.y + 46 + bob);
    ctx.lineTo(cx + 13, a.y + 46 + bob);
    ctx.stroke();
  }
  // Folded hands on the shawl.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(cx - 8, a.y + 96 + bob, 7, 0, Math.PI * 2);
  ctx.arc(cx + 8, a.y + 96 + bob, 7, 0, Math.PI * 2);
  ctx.fill();
}

/** Wren, the apprentice: navy coat, brown hair, a satchel — walking with a small bob. */
function drawWren(ctx, state, t) {
  const w = state.wren;
  const x = w.x;
  const floorY = 548;
  const bob = w.walking ? Math.abs(Math.sin(w.bob)) * 4 : Math.sin(t * 2) * 1;
  const dir = w.facing;
  const top = floorY - 112 + bob;
  // Boots and legs.
  ctx.fillStyle = '#2b2620';
  const step = w.walking ? Math.sin(w.bob) * 7 : 0;
  ctx.fillRect(x - 12 + step * dir, floorY - 12, 10, 12);
  ctx.fillRect(x + 2 - step * dir, floorY - 12, 10, 12);
  // Coat: a long navy trapezoid with a belt and collar.
  ctx.fillStyle = '#2c3e5e';
  ctx.beginPath();
  ctx.moveTo(x - 18, floorY - 12);
  ctx.lineTo(x - 13, top + 34);
  ctx.lineTo(x + 13, top + 34);
  ctx.lineTo(x + 18, floorY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6d33';
  ctx.fillRect(x - 15, top + 66, 30, 5);
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.moveTo(x - 12, top + 34);
  ctx.lineTo(x, top + 46);
  ctx.lineTo(x + 12, top + 34);
  ctx.closePath();
  ctx.fill();
  // Arms: one swinging with the walk, one holding the satchel strap.
  ctx.strokeStyle = '#2c3e5e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 12, top + 40);
  ctx.lineTo(x - 20 - step * dir, top + 72);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 12, top + 40);
  ctx.lineTo(x + 18, top + 70);
  ctx.stroke();
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(x + 14, top + 62, 14, 18);
  // Head and hair.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, top + 20, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath();
  ctx.arc(x, top + 16, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 16, top + 12, 8, 22);
  ctx.fillRect(x + 8, top + 12, 8, 22);
  // An eye in the direction she faces.
  ctx.fillStyle = '#2b2620';
  ctx.beginPath();
  ctx.arc(x + 5 * dir, top + 20, 2, 0, Math.PI * 2);
  ctx.fill();
}

// ---- light ----

/** The lamp's warm light over the room — or the cool dusk that comes without it. */
function drawLighting(ctx, state) {
  if (state.flags.lampLit) {
    const glow = ctx.createRadialGradient(910, 360, 30, 910, 360, 720);
    glow.addColorStop(0, 'rgba(255, 200, 110, 0.28)');
    glow.addColorStop(0.5, 'rgba(255, 190, 90, 0.12)');
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW.width, ROOM.floorY + 60);
  } else {
    ctx.fillStyle = 'rgba(30, 50, 70, 0.14)';
    ctx.fillRect(0, 0, VIEW.width, ROOM.floorY + 60);
  }
}

// ---- HUD ----

/** Wrap a line of dialogue to the bar's width, at most three lines. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [''];
  for (const word of words) {
    const trial = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && lines[lines.length - 1]) lines.push(word);
    else lines[lines.length - 1] = trial;
  }
  return lines.slice(0, 3);
}

/** The dialogue bar: speaker, wrapped text, and the objective when no one speaks. */
function drawDialogue(ctx, state) {
  const d = ROOM.dialogue;
  ctx.fillStyle = PALETTE.dialogueBar;
  rr(ctx, d.x, d.y, d.w, d.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueEdge;
  ctx.lineWidth = 2;
  rr(ctx, d.x, d.y, d.w, d.h, 10);
  ctx.stroke();
  const line = state.dialogue.length > 0 ? state.dialogue[0] : null;
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'left';
  if (line) {
    if (line.speaker) {
      ctx.font = 'bold 17px Georgia, serif';
      ctx.fillText(line.speaker, d.x + 18, d.y + 24);
    }
    ctx.font = '19px Georgia, serif';
    const lines = wrapText(ctx, line.text, d.w - 36);
    lines.forEach((ln, i) => ctx.fillText(ln, d.x + 18, d.y + 50 + i * 22));
    if (state.dialogue.length > 1) {
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = '#8a6d33';
      ctx.textAlign = 'right';
      ctx.fillText('click to continue ▸', d.x + d.w - 14, d.y + d.h - 10);
      ctx.textAlign = 'left';
    }
  } else {
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = '#5a4a33';
    ctx.fillText(state.objective, d.x + 18, d.y + 34);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#8a6d33';
    ctx.fillText('Click a hotspot to walk there · click an object, then a hotspot, to use it', d.x + 18, d.y + 62);
  }
}

/** One inventory icon, drawn small: key, oil can, matches, notebook. */
function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 48;
  ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = '#c9a35a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(16, 16, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 22);
    ctx.lineTo(38, 38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 32);
    ctx.lineTo(38, 26);
    ctx.moveTo(36, 36);
    ctx.lineTo(42, 30);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#c9a35a';
    ctx.fillRect(10, 18, 24, 22);
    ctx.fillStyle = '#8a6d33';
    ctx.fillRect(30, 10, 8, 10);
    ctx.beginPath();
    ctx.moveTo(34, 10);
    ctx.lineTo(42, 18);
    ctx.lineTo(38, 18);
    ctx.lineTo(34, 12);
    ctx.closePath();
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#8a2f2f';
    ctx.fillRect(8, 14, 32, 22);
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(8, 14, 32, 7);
    ctx.strokeStyle = '#e8c39a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, 26);
    ctx.lineTo(20, 34);
    ctx.moveTo(24, 26);
    ctx.lineTo(28, 34);
    ctx.moveTo(32, 26);
    ctx.lineTo(36, 34);
    ctx.stroke();
  } else {
    // notebook
    ctx.fillStyle = '#33506b';
    ctx.fillRect(12, 8, 26, 34);
    ctx.fillStyle = '#e8e0cc';
    ctx.fillRect(15, 11, 20, 28);
    ctx.strokeStyle = '#33506b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(18, 18);
    ctx.lineTo(32, 18);
    ctx.moveTo(18, 24);
    ctx.lineTo(32, 24);
    ctx.moveTo(18, 30);
    ctx.lineTo(28, 30);
    ctx.stroke();
  }
  ctx.restore();
}

/** The inventory strip: slots, icons, names, and the selected item lifted in gold. */
function drawInventory(ctx, state) {
  const inv = ROOM.inventory;
  ctx.fillStyle = PALETTE.inventoryBar;
  rr(ctx, inv.x, inv.y, inv.w, inv.h, 10);
  ctx.fill();
  ctx.fillStyle = '#c9a35a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SATchel'.toUpperCase(), inv.x + 14, inv.y + 36);
  state.inventory.forEach((id, i) => {
    const sx = inv.x + 110 + i * 118;
    const sy = inv.y + 6;
    const selected = state.selected === id;
    ctx.fillStyle = selected ? '#5a4a22' : PALETTE.inventorySlot;
    rr(ctx, sx, sy, 106, 48, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd782' : PALETTE.inventoryEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, sx, sy, 106, 48, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, sx + 6, sy + 2, 44);
    ctx.fillStyle = selected ? '#ffd782' : '#e8e0cc';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(id === 'key' ? 'Brass key' : id === 'oil' ? 'Oil can' : id === 'matches' ? 'Matches' : 'Notebook', sx + 52, sy + 30);
  });
  // The strip's hint, right-aligned.
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.selected ? 'Click a hotspot to use it · Esc to put it away' : 'Click an object to pick it up', inv.x + inv.w - 14, inv.y + 36);
  ctx.textAlign = 'left';
}

/** The top hint bar: the evening's task, and the sound state. */
function drawHint(ctx, state) {
  const h = ROOM.hint;
  ctx.fillStyle = 'rgba(20, 28, 38, 0.55)';
  rr(ctx, h.x, h.y, h.w, h.h, 8);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('The Lantern Keeper’s Study — ' + state.objective, h.x + 14, h.y + 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8a7a5a';
  ctx.fillText(state.muted ? 'M: sound off' : 'M: sound on', h.x + h.w - 14, h.y + 20);
  ctx.textAlign = 'left';
}

/** The hover ring around a hotspot and the verb the cursor speaks. */
function drawHover(ctx, state) {
  if (!state.hover) return;
  const h = HOTSPOTS[state.hover];
  ctx.strokeStyle = PALETTE.hotspot;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  rr(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 10);
  ctx.stroke();
  ctx.setLineDash([]);
}

/** The custom cursor: a gold ring, a dot, and the verb it speaks, near the mouse. */
function drawCursor(ctx, state, mouse) {
  if (!mouse) return;
  const label = state.hover ? state.label : null;
  if (label) {
    ctx.font = '14px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    const lx = Math.max(8, Math.min(VIEW.width - w - 8, mouse.x + 16));
    const ly = Math.max(8, mouse.y - 34);
    ctx.fillStyle = 'rgba(20, 28, 38, 0.85)';
    rr(ctx, lx, ly, w, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd782';
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 10, ly + 17);
  }
  ctx.strokeStyle = state.selected ? '#ffd782' : '#e8e0cc';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, state.selected ? 12 : 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = state.selected ? '#ffd782' : '#e8e0cc';
  ctx.beginPath();
  ctx.arc(mouse.x, mouse.y, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

// ---- cards ----

/** The title card over the dimmed room. */
function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(10, 16, 24, 0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 340, 190, 600, 300, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, 340, 190, 600, 300, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('The Lantern Keeper’s Study', 640, 268);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#5a4a33';
  ctx.fillText('A point-and-click adventure in one room, one evening.', 640, 306);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('The great lamp is dark. A storm is coming.', 640, 348);
  ctx.fillText('Talk to Elias. Find the oil. Light the lamp.', 640, 376);
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = '#8a2f2f';
  ctx.fillText('Click to begin', 640, 436);
  ctx.textAlign = 'left';
}

/** The ending card: the light is lit, and the ships will find their way home. */
function drawEnding(ctx) {
  ctx.fillStyle = 'rgba(10, 16, 24, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = PALETTE.parchment;
  rr(ctx, 340, 210, 600, 260, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  rr(ctx, 340, 210, 600, 260, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('The light is lit.', 640, 286);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#5a4a33';
  ctx.fillText('The beam sweeps the rain, out over the black water.', 640, 326);
  ctx.fillText('The ships will find their way home.', 640, 354);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText('— The End —', 640, 402);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#8a6d33';
  ctx.fillText('Press R to play again', 640, 438);
  ctx.textAlign = 'left';
}

// ---- main entry ----

/** Paint the whole frame: room, furniture, people, light, HUD, cursor, and any card. */
export function draw(ctx, state, screen, mouse) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  const t = state.time;
  drawRoom(ctx, state, t);
  drawPainting(ctx, state, t);
  drawBookshelf(ctx);
  drawDesk(ctx, state, t);
  drawFireplace(ctx, state, t);
  drawElias(ctx, state, t);
  drawWren(ctx, state, t);
  drawLighting(ctx, state);
  drawHint(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawHover(ctx, state);
  if (screen === SCREEN_TITLE) drawTitle(ctx);
  else if (screen === SCREEN_ENDING) drawEnding(ctx);
  else drawCursor(ctx, state, mouse);
}

// ---- renderer handle ----

/** Size the canvas to the fixed 1280x720 view and hand back the draw function. */
export function createRenderer(canvas) {
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen, mouse) {
      draw(ctx, state, screen, mouse);
    },
  };
}
