// Sunpatch Garden — the renderer. Everything is drawn with canvas shapes in
// flat colours: soil beds with crops at four growth stages, the gardener
// with the held tool in hand, the season calendar, and the seed and harvest
// inventories the rules ask to see on screen.

import { CROPS, DAY_SECONDS, FIELD, FONT, GARDENER, PALETTE, SEASON_DAYS, TOOLS } from './config.js';
import { bedRect } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const TOOL_LABEL = { plant: 'Plant', water: 'Water', harvest: 'Harvest' };

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let view = { scale: 1, ox: 0, oy: 0 };

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const scale = Math.min(w / FIELD.width, h / FIELD.height);
    view = { scale, ox: (w - FIELD.width * scale) / 2, oy: (h - FIELD.height * scale) / 2 };
  }

  function toField(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - view.ox) / view.scale,
      y: (clientY - rect.top - view.oy) / view.scale,
    };
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function circle(x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function text(str, x, y, size, fill, align = 'left', weight = 600) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawCrop(bed, rect) {
    const crop = CROPS[bed.crop];
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2 + 8;
    if (bed.stage === 0) {
      // Seeds: three pale dots in the furrow.
      ctx.fillStyle = '#e8dcc0';
      for (const dx of [-26, 0, 26]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + 10, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    if (bed.stage === 1) {
      // Sprout: a short stem and two first leaves.
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 16);
      ctx.lineTo(cx, cy - 2);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(cx + s * 10, cy - 6, 11, 5, s * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    if (bed.stage === 2) {
      // Growing: a leafy plant, taller for corn, spreading for melon.
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 18);
      ctx.lineTo(cx, cy - 22);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy, r] of [[-16, -8, 12], [16, -12, 12], [0, -26, 13], [-8, -18, 10], [10, -2, 10]]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, r, r * 0.55, dx * 0.03, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }
    // Mature: the plant at full size with its fruit showing.
    if (bed.crop === 0) {
      // Ember Radish: green tops over red bulbs pushing out of the soil.
      ctx.fillStyle = crop.leaf;
      for (const dx of [-24, 0, 24]) {
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(cx + dx + s * 7, cy - 12, 12, 6, s * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
        circle(cx + dx, cy + 8, 13, crop.fruit);
        circle(cx + dx - 4, cy + 4, 4, '#ff8a80');
      }
    } else if (bed.crop === 1) {
      // Sun Corn: a tall stalk with two golden cobs.
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 20);
      ctx.lineTo(cx, cy - 44);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy] of [[-18, -18], [18, -28], [-14, -36], [14, -8]]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 16, 6, dx * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const dx of [-11, 11]) {
        ctx.save();
        ctx.translate(cx + dx, cy - 16);
        ctx.rotate(dx * 0.03);
        ctx.fillStyle = crop.fruit;
        rr(-6, -14, 12, 28, 6);
        ctx.fill();
        ctx.restore();
      }
    } else {
      // Moon Melon: a vine mat with one big striped melon.
      ctx.fillStyle = crop.leaf;
      for (const [dx, dy, r] of [[-30, 6, 13], [28, 10, 12], [-8, -8, 12], [16, -4, 11], [0, 14, 12]]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, r, r * 0.6, dx * 0.02, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, 27, 19, 0, 0, Math.PI * 2);
      ctx.fillStyle = crop.fruit;
      ctx.fill();
      ctx.strokeStyle = '#4e9a3f';
      ctx.lineWidth = 3;
      for (const dx of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + 6, 6, 17, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  function drawBed(state, index) {
    const bed = state.beds[index];
    const rect = bedRect(index);
    // Wooden frame, then soil (dark when wet).
    rr(rect.x - 5, rect.y - 5, rect.w + 10, rect.h + 10, 10);
    ctx.fillStyle = PALETTE.soilEdge;
    ctx.fill();
    rr(rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fillStyle = bed.wet ? PALETTE.soilWet : PALETTE.soil;
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.13)';
    ctx.lineWidth = 3;
    for (const fy of [0.32, 0.55, 0.78]) {
      ctx.beginPath();
      ctx.moveTo(rect.x + 10, rect.y + rect.h * fy);
      ctx.lineTo(rect.x + rect.w - 10, rect.y + rect.h * fy);
      ctx.stroke();
    }
    if (bed.weed) {
      // A spiky grey-green tuft.
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2 + 12;
      ctx.strokeStyle = '#7a8b5a';
      ctx.lineWidth = 4;
      for (const dx of [-18, -9, 0, 9, 18]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx, cy + 10);
        ctx.lineTo(cx + dx * 1.5, cy - 12 - Math.abs(dx) * -0.3);
        ctx.stroke();
      }
    } else if (bed.crop >= 0) {
      drawCrop(bed, rect);
      if (bed.stage < 3) {
        // Growth bar under the bed.
        const need = CROPS[bed.crop].stages[bed.stage];
        const frac = Math.min(1, bed.growth / need);
        rr(rect.x + 8, rect.y + rect.h - 12, rect.w - 16, 5, 2);
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fill();
        rr(rect.x + 8, rect.y + rect.h - 12, (rect.w - 16) * frac, 5, 2);
        ctx.fillStyle = '#9be15d';
        ctx.fill();
      } else {
        text('RIPE', rect.x + rect.w / 2, rect.y + 13, 12, '#ffe082', 'center', 800);
      }
    }
    if (bed.wet) {
      // A droplet marks a watered bed.
      const dx = rect.x + rect.w - 16;
      const dy = rect.y + 15;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 8);
      ctx.quadraticCurveTo(dx + 6, dy + 2, dx + 6, dy + 5);
      ctx.arc(dx, dy + 5, 6, 0, Math.PI);
      ctx.quadraticCurveTo(dx - 6, dy + 2, dx, dy - 8);
      ctx.fillStyle = PALETTE.water;
      ctx.fill();
    }
    if (index === state.tended) {
      rr(rect.x - 9, rect.y - 9, rect.w + 18, rect.h + 18, 12);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawGardener(state) {
    const g = state.gardener;
    const x = g.x;
    const y = g.y;
    // Shadow, legs, body (overalls), head and a straw hat.
    ctx.beginPath();
    ctx.ellipse(x, y + GARDENER.radius + 6, 20, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fill();
    ctx.fillStyle = '#5b7fa6';
    rr(x - 13, y + 2, 26, 22, 8);
    ctx.fill();
    ctx.fillStyle = '#e2703a';
    rr(x - 15, y - 14, 30, 18, 8);
    ctx.fill();
    circle(x, y - 24, 13, '#f2c79b');
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 21, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#e8c95a';
    ctx.fill();
    rr(x - 10, y - 40, 20, 9, 4);
    ctx.fillStyle = '#dcb84a';
    ctx.fill();
    // The held tool, in front on the facing side.
    const hx = x + (g.faceX !== 0 ? g.faceX * 20 : 16);
    const hy = y - 2;
    const tool = TOOLS[g.tool];
    if (tool === 'water') {
      // The watering can: body, spout and a few drops when over a dry bed.
      ctx.save();
      ctx.translate(hx, hy);
      if (g.faceX < 0) ctx.scale(-1, 1);
      ctx.fillStyle = '#7f9db9';
      rr(-4, -8, 24, 17, 4);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(18, -4);
      ctx.lineTo(30, 4);
      ctx.lineTo(19, 6);
      ctx.closePath();
      ctx.fill();
      circle(30, 5, 4, '#7f9db9');
      ctx.strokeStyle = '#5f7d99';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(6, -10, 8, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = PALETTE.water;
      for (const [dx, dy] of [[32, 14], [27, 19], [36, 20]]) circle(dx, dy, 2.2, PALETTE.water);
      ctx.restore();
    } else if (tool === 'plant') {
      // A seed pouch and the selected seed packet.
      ctx.fillStyle = '#a4713a';
      rr(hx - 6, hy - 4, 20, 16, 5);
      ctx.fill();
      const sel = CROPS[g.seedSel];
      ctx.fillStyle = sel.fruit;
      rr(hx - 2, hy - 12, 12, 10, 2);
      ctx.fill();
    } else {
      // The harvest basket.
      ctx.fillStyle = '#b98246';
      ctx.beginPath();
      ctx.moveTo(hx - 12, hy - 2);
      ctx.lineTo(hx + 14, hy - 2);
      ctx.lineTo(hx + 10, hy + 13);
      ctx.lineTo(hx - 8, hy + 13);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a5a28';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hx + 1, hy - 3, 11, Math.PI, 0);
      ctx.stroke();
    }
  }

  function drawCalendar(state) {
    // Ten pips for the season's days, under the top bar.
    const x0 = 468;
    const y = 118;
    text('SPRING', x0 - 14, y + 9, 15, PALETTE.ink, 'right', 800);
    for (let d = 0; d < SEASON_DAYS; d += 1) {
      const x = x0 + d * 36;
      rr(x, y, 28, 18, 5);
      ctx.fillStyle = d + 1 < state.day ? '#b98a4a' : d + 1 === state.day ? '#ffffff' : 'rgba(255,255,255,0.45)';
      ctx.fill();
      if (d + 1 === state.day) {
        ctx.strokeStyle = PALETTE.ink;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      text(String(d + 1), x + 14, y + 10, 11, PALETTE.ink, 'center', 700);
    }
    if (state.raining) text('RAIN TODAY', x0 + SEASON_DAYS * 36 + 16, y + 9, 14, '#2b6cb0', 'left', 800);
  }

  function drawHud(state, best) {
    // Top bar: day and coins.
    rr(24, 20, FIELD.width - 48, 74, 14);
    ctx.fillStyle = PALETTE.panel;
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    text(`Day ${Math.min(state.day, SEASON_DAYS)} of ${SEASON_DAYS}`, 48, 48, 27, PALETTE.ink, 'left', 800);
    const frac = Math.min(1, state.dayTime / DAY_SECONDS);
    rr(48, 72, 300, 8, 4);
    ctx.fillStyle = 'rgba(61,44,23,0.15)';
    ctx.fill();
    rr(48, 72, 300 * frac, 8, 4);
    ctx.fillStyle = '#e8a91c';
    ctx.fill();
    text('SUNPATCH GARDEN', FIELD.width / 2, 48, 26, PALETTE.ink, 'center', 800);
    text(`Best season: ${best}`, FIELD.width / 2, 76, 14, PALETTE.muted, 'center', 600);
    circle(FIELD.width - 178, 57, 13, PALETTE.coin);
    text('C', FIELD.width - 178, 58, 14, '#7a5200', 'center', 800);
    text(String(state.coins), FIELD.width - 156, 58, 27, PALETTE.ink, 'left', 800);

    drawCalendar(state);

    // Seed pouch, bottom left: what can still be planted.
    rr(24, 560, 300, 140, 14);
    ctx.fillStyle = PALETTE.panel;
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    text('SEED POUCH  (keys 1-3)', 42, 584, 15, PALETTE.ink, 'left', 800);
    CROPS.forEach((crop, i) => {
      const y = 616 + i * 28;
      if (i === state.gardener.seedSel) {
        rr(34, y - 13, 280, 25, 7);
        ctx.fillStyle = 'rgba(232,169,28,0.25)';
        ctx.fill();
      }
      circle(52, y, 7, crop.fruit);
      text(crop.name, 68, y + 1, 16, PALETTE.ink, 'left', 600);
      text(`x ${state.seeds[i]}`, 300, y + 1, 16, PALETTE.ink, 'right', 800);
    });

    // Harvest basket, bottom right: what the season has gathered.
    rr(FIELD.width - 324, 560, 300, 140, 14);
    ctx.fillStyle = PALETTE.panel;
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.stroke();
    text('HARVEST BASKET', FIELD.width - 306, 584, 15, PALETTE.ink, 'left', 800);
    CROPS.forEach((crop, i) => {
      const y = 616 + i * 28;
      circle(FIELD.width - 288, y, 7, crop.fruit);
      text(crop.name, FIELD.width - 272, y + 1, 16, PALETTE.ink, 'left', 600);
      text(`x ${state.basket[i]}`, FIELD.width - 40, y + 1, 16, PALETTE.ink, 'right', 800);
    });

    // Tool bar, bottom centre: the held tool is the bright chip.
    const labels = TOOLS.map((tool) => TOOL_LABEL[tool]);
    labels.forEach((label, i) => {
      const x = 470 + i * 118;
      rr(x, 648, 106, 40, 10);
      ctx.fillStyle = i === state.gardener.tool ? '#e8a91c' : 'rgba(255,246,227,0.85)';
      ctx.fill();
      text(label, x + 53, 669, 16, PALETTE.ink, 'center', 800);
    });
    text('Q swaps tool - Space uses it - arrows walk', FIELD.width / 2, 630, 14, PALETTE.white, 'center', 600);

    if (state.note && state.noteTime > 0) {
      rr(FIELD.width / 2 - 330, 148, 660, 34, 10);
      ctx.fillStyle = 'rgba(61,44,23,0.85)';
      ctx.fill();
      text(state.note, FIELD.width / 2, 166, 17, '#fff6e3', 'center', 600);
    }
  }

  function drawScene(state) {
    // Sky, sun, then the grass with mow stripes and the dirt path.
    const sky = ctx.createLinearGradient(0, 0, 0, 150);
    sky.addColorStop(0, PALETTE.sky);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, 150);
    circle(1160, 62, 34, '#ffdf5e');
    circle(1160, 62, 44, 'rgba(255,223,94,0.25)');
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 150, FIELD.width, FIELD.height - 150);
    ctx.fillStyle = PALETTE.grassDark;
    for (let i = 0; i < 6; i += 1) ctx.fillRect(i * 220, 150, 110, FIELD.height - 150);
    ctx.fillStyle = PALETTE.path;
    ctx.fillRect(0, 618, FIELD.width, 102);
    for (let index = 0; index < state.beds.length; index += 1) drawBed(state, index);
    drawGardener(state);
  }

  function overlay(alpha) {
    ctx.fillStyle = `rgba(43,32,16,${alpha})`;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function draw(state, screen, best) {
    resize();
    ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
    ctx.fillStyle = PALETTE.grassDark;
    ctx.fillRect(-view.ox / view.scale, -view.oy / view.scale, canvas.width / view.scale, canvas.height / view.scale);
    drawScene(state);
    drawHud(state, best);
    if (screen === SCREEN_TITLE) {
      overlay(0.45);
      rr(340, 190, 600, 330, 20);
      ctx.fillStyle = PALETTE.panel;
      ctx.fill();
      text('SUNPATCH GARDEN', FIELD.width / 2, 258, 44, PALETTE.ink, 'center', 800);
      text('Plant. Water. Harvest. Ten days of spring.', FIELD.width / 2, 306, 20, PALETTE.muted, 'center', 600);
      text('Walk with the arrow keys or WASD. Stand at a bed and', FIELD.width / 2, 356, 18, PALETTE.ink, 'center', 600);
      text('press Space to use the tool in hand; Q swaps the tool,', FIELD.width / 2, 384, 18, PALETTE.ink, 'center', 600);
      text('1-3 pick the seed. Crops grow only in watered beds,', FIELD.width / 2, 412, 18, PALETTE.ink, 'center', 600);
      text('and a ripe crop left too long is still just a crop.', FIELD.width / 2, 440, 18, PALETTE.ink, 'center', 600);
      text('Press Enter or click to start the season', FIELD.width / 2, 486, 19, '#b97a16', 'center', 800);
    } else if (screen === SCREEN_PAUSED) {
      overlay(0.4);
      text('PAUSED', FIELD.width / 2, 340, 44, PALETTE.white, 'center', 800);
      text('Press P or Space to keep gardening', FIELD.width / 2, 386, 18, PALETTE.white, 'center', 600);
    } else if (screen === SCREEN_OVER) {
      overlay(0.5);
      rr(340, 170, 600, 380, 20);
      ctx.fillStyle = PALETTE.panel;
      ctx.fill();
      text("SEASON'S END", FIELD.width / 2, 226, 40, PALETTE.ink, 'center', 800);
      text(`The village cart paid ${state.coins} coins for the harvest.`, FIELD.width / 2, 276, 19, PALETTE.ink, 'center', 600);
      CROPS.forEach((crop, i) => {
        text(`${crop.name} gathered: ${state.basket[i]}`, FIELD.width / 2, 322 + i * 30, 18, PALETTE.ink, 'center', 600);
      });
      text(`Crops harvested in all: ${state.harvested}`, FIELD.width / 2, 428, 18, PALETTE.ink, 'center', 700);
      text(`Best season so far: ${Math.max(best, state.coins)} coins`, FIELD.width / 2, 460, 18, PALETTE.muted, 'center', 600);
      text('Press Enter or click for another season', FIELD.width / 2, 512, 19, '#b97a16', 'center', 800);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw, toField };
}
