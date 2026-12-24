/* Stick Legends — hand-made CHAMPION skins. Each one is a new look for the stickman (a new body, new gear),
   not a colour swap. A design returns the parts of the def it replaces; the moves stay the same.
   Fighters without a design here still get the colour-swap skin from skins.js */
(function () {
  'use strict';
  const SL = window.SL;
  const INK = SL.INK || '#1c1b1f', TAU = Math.PI * 2, U2 = SL.U;
  const D = (SL.Skins.designs = SL.Skins.designs || {});

  // ---------------- helpers ----------------
  /** draw in the head's frame: +x is the way they face, +y is up out of the top of the head (world px) */
  function inHead(ctx, J, fn) {
    ctx.save();
    ctx.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
    fn(J.s);
    ctx.restore();
  }
  /** draw along a limb: origin at a, +x toward b; fn(len, s) */
  function along(ctx, a, b, J, fn) {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    if (len < 0.01) return;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(Math.atan2(dy, dx));
    // keep "sideways" the same side of the limb whichever way they face
    if (J.facing < 0) ctx.scale(1, -1);
    fn(len, J.s);
    ctx.restore();
  }
  const T = (pup) => pup.t || 0;
  function poly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); }
  /** an ink-outlined filled shape */
  function shape(ctx, pts, fill, lw) { poly(ctx, pts); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }

  // =====================================================================
  // FLARIS — MOLTEN: a body of cooled black basalt, lava showing through the cracks, and his head on fire
  // =====================================================================
  const LAVA = '#ffb02e', LAVA_HOT = '#fff1a8';
  function vein(ctx, a, b, J, pup, seed) {
    along(ctx, a, b, J, (len, s) => {
      const fl = 0.75 + 0.25 * Math.sin(T(pup) * 7 + seed * 2.3);
      const off = [0.7, -0.9, 0.8, -0.6, 0.9];
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const path = () => {
        ctx.beginPath(); ctx.moveTo(len * 0.12, 0);
        for (let i = 0; i < 5; i++) ctx.lineTo(len * (0.24 + i * 0.15), off[(i + seed) % 5] * 1.5 * s);
      };
      ctx.globalAlpha *= fl;
      ctx.strokeStyle = LAVA; ctx.lineWidth = 2.1 * s; path(); ctx.stroke();
      ctx.strokeStyle = LAVA_HOT; ctx.lineWidth = 0.9 * s; path(); ctx.stroke();
    });
  }
  function moltenFist(ctx, h, s, pup, k) {
    const r = (3.6 + 0.5 * Math.sin(T(pup) * 9 + k)) * s;
    ctx.fillStyle = 'rgba(255,140,30,0.35)';
    ctx.beginPath(); ctx.arc(h.x, h.y, r * 2, 0, TAU); ctx.fill();
    ctx.fillStyle = LAVA;
    ctx.beginPath(); ctx.arc(h.x, h.y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = LAVA_HOT;
    ctx.beginPath(); ctx.arc(h.x, h.y, r * 0.45, 0, TAU); ctx.fill();
  }
  D.flaris = (def) => ({
    skinName: 'MOLTEN',
      fx: ['70,18,12', '232,60,18', '255,184,70'],
    style: { color: '#3b2c26', colorBack: '#2a1f1b', glowRGB: '255,120,30', width: 6.2, rim: '#ff6a1a', rimW: 1.5 },
    colors: { main: '#f26a1b', light: '#ffd9a8', dark: '#3b2c26' },
    decor: {
      mid(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        vein(ctx, J.sh, J.eB, J, pup, 1); vein(ctx, J.eB, J.hB, J, pup, 2);
        vein(ctx, J.hip, J.kB, J, pup, 3); vein(ctx, J.kB, J.fB, J, pup, 4);
        moltenFist(ctx, J.hB, J.s, pup, 1);
      },
      hair(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        vein(ctx, J.neck, J.hip, J, pup, 0);
        vein(ctx, J.hip, J.kF, J, pup, 2); vein(ctx, J.kF, J.fF, J, pup, 3);
        const t = T(pup);
        inHead(ctx, J, (s) => {
          // a crack across the face, glowing
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.strokeStyle = LAVA; ctx.lineWidth = 1.8 * s;
          ctx.beginPath(); ctx.moveTo(-6 * s, 6 * s); ctx.lineTo(-1 * s, 2 * s); ctx.lineTo(2 * s, 4 * s); ctx.lineTo(8 * s, -1 * s); ctx.stroke();
          ctx.fillStyle = LAVA_HOT;
          ctx.beginPath(); ctx.ellipse(5 * s, 2.5 * s, 2.4 * s, 1.1 * s, 0, 0, TAU); ctx.fill();
          // the hair is fire: three tongues that lick up and back
          const tongue = (bx, h, lean, ph, col) => {
            const w = Math.sin(t * 11 + ph) * 1.6 * s, hh = h * (0.9 + 0.12 * Math.sin(t * 8 + ph * 2));
            ctx.beginPath();
            ctx.moveTo(bx - 4.5 * s, 8 * s);
            ctx.quadraticCurveTo(bx - 4 * s + lean * 0.4, 8 * s + hh * 0.6, bx + lean + w, 8 * s + hh);
            ctx.quadraticCurveTo(bx + 3 * s + lean * 0.5, 8 * s + hh * 0.45, bx + 4.5 * s, 8 * s);
            ctx.closePath();
            ctx.fillStyle = col; ctx.fill();
          };
          ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
          tongue(-6 * s, 15 * s, -9 * s, 0, '#e8430f'); ctx.stroke();
          tongue(-1 * s, 18 * s, -6 * s, 1.7, '#ff7a1a'); ctx.stroke();
          tongue(4 * s, 13 * s, -4 * s, 3.1, '#ffb02e'); ctx.stroke();
          tongue(-1 * s, 10 * s, -4 * s, 1.7, LAVA_HOT);
        });
      },
      front(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        vein(ctx, J.sh, J.eF, J, pup, 4); vein(ctx, J.eF, J.hF, J, pup, 0);
        moltenFist(ctx, J.hF, J.s, pup, 0);
      },
    },
  });

  // =====================================================================
  // CRYONYX — GLACIER: an ice knight. Pale frosted body, a visored ice helm, a pauldron and a frozen cape
  // =====================================================================
  const ICE = '#a9dcf7', ICE_D = '#5aa6d8', ICE_GLOW = '#6ff3ff';
  D.cryonyx = (def) => ({
    skinName: 'GLACIER',
      fx: ['30,130,180', '110,230,255', '235,255,255'],
    style: { color: '#eef8ff', colorBack: '#c3ddf0', glowRGB: '120,220,255', width: 6.4, rim: '#69c2f2', rimW: 1.6 },
    colors: { main: '#2d8ee6', light: '#eef8ff', dark: '#174f87' },
    decor: {
      back(ctx, pup, J, alpha) {
        // the cape hangs from the shoulders down behind him, and stirs
        ctx.globalAlpha = alpha;
        const s = J.s, f = J.facing, t = T(pup), sw = Math.sin(t * 2.2) * 3 * s;
        const bx = J.sh.x - f * 3 * s, by = J.sh.y;
        const hx = J.hip.x - f * 20 * s + sw * -f, hy = J.hip.y + 16 * s;
        const pts = [bx + f * 3 * s, by - 2 * s, bx - f * 6 * s, by];
        // a ragged hem of icicles
        const n = 5;
        for (let i = 0; i <= n; i++) {
          const k = i / n, x = hx - f * (18 * s) * (1 - k) + f * 6 * s * k, y = hy + (i % 2 ? 9 * s : 0) + k * 4 * s;
          pts.push(x, y);
        }
        pts.push(J.hip.x + f * 2 * s, J.hip.y + 4 * s);
        shape(ctx, pts, ICE_D, 2.2 * s);
        ctx.strokeStyle = ICE; ctx.lineWidth = 1.4 * s;
        ctx.beginPath(); ctx.moveTo(bx - f * 2 * s, by + 6 * s); ctx.lineTo(hx - f * 6 * s, hy - 2 * s); ctx.stroke();
      },
      hair(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        inHead(ctx, J, (s) => {
          // the helm: a dome over the top and back of the head, a nose guard, and a glowing visor slit
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, 12.6 * s, -0.35, Math.PI + 0.55);
          ctx.lineTo(-9 * s, -10 * s);
          ctx.lineTo(-4 * s, -6 * s);
          ctx.lineTo(7 * s, -4 * s);
          ctx.lineTo(11.5 * s, -4.5 * s);
          ctx.closePath();
          ctx.fillStyle = ICE; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
          // visor slit
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.moveTo(1 * s, 1.5 * s); ctx.lineTo(12.5 * s, 2.6 * s); ctx.lineTo(12.5 * s, -0.8 * s); ctx.lineTo(1 * s, -0.6 * s); ctx.closePath(); ctx.fill();
          ctx.fillStyle = ICE_GLOW;
          ctx.beginPath(); ctx.moveTo(3 * s, 0.9 * s); ctx.lineTo(11.5 * s, 1.7 * s); ctx.lineTo(11.5 * s, 0.1 * s); ctx.lineTo(3 * s, 0.1 * s); ctx.closePath(); ctx.fill();
          // a swept-back ice fin along the top
          shape(ctx, [3 * s, 11.5 * s, -16 * s, 19 * s, -9 * s, 10 * s], '#e6f6ff', 1.8 * s);
          // frost on the helm
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1 * s; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-6 * s, 7 * s); ctx.lineTo(-2 * s, 9.5 * s); ctx.moveTo(-8 * s, 3 * s); ctx.lineTo(-4.5 * s, 4.5 * s); ctx.stroke();
        });
      },
      weapon: def.decor && def.decor.weapon,
      front(ctx, pup, J, alpha) {
        // an ice pauldron over the front shoulder
        ctx.globalAlpha = alpha;
        along(ctx, J.sh, J.eF, J, (len, s) => {
          shape(ctx, [-5 * s, -6 * s, 9 * s, -7.5 * s, 13 * s, -2 * s, 8 * s, 6.5 * s, -4 * s, 6 * s, -8 * s, 0], ICE, 2 * s);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-2 * s, -3 * s); ctx.lineTo(8 * s, -4 * s); ctx.stroke();
          // two icicle spikes off the top
          shape(ctx, [0, -6.5 * s, 3 * s, -14 * s, 5 * s, -6.8 * s], '#e6f6ff', 1.5 * s);
          shape(ctx, [6 * s, -7.2 * s, 10 * s, -12 * s, 10.5 * s, -5 * s], '#e6f6ff', 1.5 * s);
        });
      },
    },
  });

  // =====================================================================
  // VOLT — LIVE WIRE: a black insulated body with a yellow edge, hazard tape on the forearms and shins,
  // welding goggles, and hair standing straight up with static
  // =====================================================================
  const HAZ = '#ffd21a';
  function hazard(ctx, a, b, J, k0, k1) {
    along(ctx, a, b, J, (len, s) => {
      const x0 = len * k0, x1 = len * k1, h = 3.2 * s;
      ctx.save();
      ctx.beginPath(); ctx.rect(x0, -h, x1 - x0, h * 2); ctx.clip();
      ctx.fillStyle = HAZ; ctx.fillRect(x0, -h, x1 - x0, h * 2);
      ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
      ctx.beginPath();
      for (let x = x0 - h * 2; x < x1 + h * 2; x += 5 * s) { ctx.moveTo(x, h); ctx.lineTo(x + h * 2, -h); }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s;
      ctx.strokeRect(x0, -h, x1 - x0, h * 2);
    });
  }
  function spark(ctx, h, s, pup, k) {
    const t = T(pup), ph = Math.floor(t * 14 + k * 5);
    if (ph % 3) return;
    const a = (ph * 2.39) % TAU, r = 9 * s;
    ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(h.x, h.y);
    ctx.lineTo(h.x + Math.cos(a + 0.5) * r * 0.5, h.y + Math.sin(a + 0.5) * r * 0.5);
    ctx.lineTo(h.x + Math.cos(a - 0.3) * r * 0.75, h.y + Math.sin(a - 0.3) * r * 0.75);
    ctx.lineTo(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r);
    ctx.stroke();
  }
  D.volt = (def) => ({
    skinName: 'LIVE WIRE',
      fx: ['30,80,220', '90,190,255', '235,250,255'],
    style: { color: '#2b2b35', colorBack: '#1f1f27', glowRGB: '255,225,40', width: 6.0, rim: HAZ, rimW: 1.3 },
    colors: { main: '#e8b40f', light: '#fff1b0', dark: '#2b2b35' },
    decor: {
      mid(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        hazard(ctx, J.eB, J.hB, J, 0.2, 0.85);
        hazard(ctx, J.kB, J.fB, J, 0.15, 0.6);
        spark(ctx, J.hB, J.s, pup, 1);
      },
      hair(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        hazard(ctx, J.kF, J.fF, J, 0.15, 0.6);
        const t = T(pup), jit = Math.floor(t * 18);
        inHead(ctx, J, (s) => {
          // static hair: jagged yellow spikes standing straight up and back
          const spikes = [[-9, 7, -16, 17], [-5, 9.5, -9, 22], [0, 10.5, -1, 23], [4.5, 9.6, 6, 19]];
          ctx.lineJoin = 'miter';
          spikes.forEach((p, i) => {
            const wob = ((jit + i * 3) % 4 - 1.5) * 0.7 * s;
            const bx = p[0] * s, by = p[1] * s, tx = p[2] * s + wob, ty = p[3] * s;
            const mx = (bx + tx) / 2, my = (by + ty) / 2;
            const px = -(ty - by) * 0.12, py = (tx - bx) * 0.12;
            shape(ctx, [bx - 2.8 * s, by - 1 * s, mx + px, my + py, mx - 1.8 * s, my - 0.5 * s, tx, ty, mx + 1.6 * s - px, my - py, bx + 2.8 * s, by - 1 * s], i % 2 ? HAZ : '#fff1b0', 1.5 * s);
          });
          // goggles: a strap round the head and two round lenses at the front
          ctx.strokeStyle = INK; ctx.lineWidth = 3 * s; ctx.lineCap = 'butt';
          ctx.beginPath(); ctx.moveTo(-11 * s, 3.5 * s); ctx.lineTo(5 * s, 3 * s); ctx.stroke();
          const lens = (x, y, r) => {
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r + 1.5 * s, 0, TAU); ctx.fill();
            ctx.fillStyle = HAZ; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
            ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.3, r * 0.35, 0, TAU); ctx.fill();
          };
          lens(6.5 * s, 3 * s, 3.4 * s);
          lens(11.2 * s, 2.6 * s, 2.4 * s);
        });
      },
      front(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        hazard(ctx, J.eF, J.hF, J, 0.2, 0.85);
        spark(ctx, J.hF, J.s, pup, 0);
      },
    },
  });

  // =====================================================================
  // GRUDU — GEODE: grey stone outside, amethyst inside. Crystals grow out of his back, his head and his gauntlets,
  // and a purple seam glows down his chest
  // =====================================================================
  const AM = '#9b6ae0', AM_L = '#d8c2ff', AM_D = '#5b3a9e';
  /** a crystal prism standing at (x, y), pointing at angle ang (0 = +x), length l, width w */
  function prism(ctx, x, y, ang, l, w, s) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    shape(ctx, [0, -w, l * 0.72, -w, l, 0, l * 0.72, w, 0, w], AM, 1.7 * s);
    ctx.fillStyle = AM_L;
    poly(ctx, [0, -w, l * 0.72, -w, l, 0, l * 0.5, -w * 0.15, 0, -w * 0.15]); ctx.fill();
    ctx.fillStyle = AM_D;
    poly(ctx, [l * 0.72, w, l, 0, l * 0.8, w * 0.35, 0, w * 0.6, 0, w]); ctx.fill();
    ctx.restore();
  }
  D.grudu = (def) => {
    const mid0 = def.decor && def.decor.mid, front0 = def.decor && def.decor.front;
    return {
      skinName: 'GEODE',
      fx: ['70,30,130', '155,106,224', '228,208,255'],
      style: { color: '#85807a', colorBack: '#6a655f', glowRGB: '170,120,255', width: 6.8 },
      colors: { main: '#7d4fd0', light: '#e6dcf7', dark: '#3d2a66' },
      decor: {
        back(ctx, pup, J, alpha) {
          // a cluster bursting out between the shoulder blades
          ctx.globalAlpha = alpha;
          along(ctx, J.hip, J.neck, J, (len, s) => {
            ctx.scale(1, -1);   // +y: toward his back
            const x = len * 0.72;
            prism(ctx, x - 4 * s, 4 * s, 2.25, 17 * s, 3.4 * s, s);
            prism(ctx, x + 3 * s, 4 * s, 1.75, 22 * s, 4 * s, s);
            prism(ctx, x + 9 * s, 3 * s, 1.2, 14 * s, 3 * s, s);
            prism(ctx, x - 12 * s, 3 * s, 2.6, 11 * s, 2.6 * s, s);
          });
        },
        mid(ctx, pup, J, alpha) {
          if (mid0) mid0(ctx, pup, J, alpha);
          ctx.globalAlpha = alpha;
          along(ctx, J.eB, J.hB, J, (len, s) => { prism(ctx, len * 0.55, -4 * s, -1.9, 9 * s, 2.3 * s, s); prism(ctx, len * 0.8, -4 * s, -1.3, 7 * s, 2 * s, s); });
        },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          // the seam down his chest: stone split open, amethyst glowing inside
          along(ctx, J.neck, J.hip, J, (len, s) => {
            const g = 0.75 + 0.25 * Math.sin(T(pup) * 3);
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const path = () => { ctx.beginPath(); ctx.moveTo(len * 0.12, 0); ctx.lineTo(len * 0.3, 1.6 * s); ctx.lineTo(len * 0.5, -1.2 * s); ctx.lineTo(len * 0.68, 1.3 * s); ctx.lineTo(len * 0.85, -0.4 * s); };
            ctx.strokeStyle = AM_D; ctx.lineWidth = 3 * s; path(); ctx.stroke();
            ctx.globalAlpha *= g; ctx.strokeStyle = AM_L; ctx.lineWidth = 1.3 * s; path(); ctx.stroke();
          });
          ctx.globalAlpha = alpha;
          inHead(ctx, J, (s) => {
            // crystals sprouting from the back of the head, and a glowing eye
            prism(ctx, -8 * s, 5 * s, 2.55, 12 * s, 2.8 * s, s);
            prism(ctx, -4.5 * s, 8.5 * s, 2.25, 8 * s, 2.2 * s, s);
            prism(ctx, -9.8 * s, -1 * s, 2.95, 9 * s, 2.2 * s, s);
            ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(5.5 * s, 2 * s, 2.6 * s, 1.8 * s, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = AM_L; ctx.beginPath(); ctx.ellipse(5.8 * s, 2 * s, 1.5 * s, 1 * s, 0, 0, TAU); ctx.fill();
          });
        },
        front(ctx, pup, J, alpha) {
          if (front0) front0(ctx, pup, J, alpha);
          ctx.globalAlpha = alpha;
          along(ctx, J.eF, J.hF, J, (len, s) => { prism(ctx, len * 0.5, -4.5 * s, -1.95, 11 * s, 2.6 * s, s); prism(ctx, len * 0.78, -4.5 * s, -1.35, 8 * s, 2.2 * s, s); });
        },
      },
    };
  };

  // =====================================================================
  // ECHO — AFTERHOURS: the late-night set. Midnight-purple body with a hot pink edge, glowing cat-ear
  // headphones, a cyan visor, a cable down her back and an equaliser bouncing on her chest
  // =====================================================================
  const CY = '#5ff0ff', PK = '#ff5fb0';
  D.echo = (def) => ({
    skinName: 'AFTERHOURS',
      fx: ['15,110,150', '95,240,255', '220,255,255'],
    style: { color: '#3a2868', colorBack: '#2b1d52', glowRGB: '95,240,255', width: 6.0, rim: PK, rimW: 1.4 },
    colors: { main: '#e8559c', light: '#ffd1ea', dark: '#3a2868' },
    decor: {
      back(ctx, pup, J, alpha) {
        // the headphone cable, looping down behind her to a little plug at the hip
        ctx.globalAlpha = alpha;
        const s = J.s, f = J.facing, t = T(pup);
        const ax = J.head.x - J.fw.x * 5 * s - J.up.x * 6 * s, ay = J.head.y - J.fw.y * 5 * s - J.up.y * 6 * s;
        const bx = J.hip.x - f * 6 * s, by = J.hip.y + 2 * s;
        const cx = (ax + bx) / 2 - f * (16 + Math.sin(t * 2) * 3) * s, cy = (ay + by) / 2;
        const path = () => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(cx, cy, bx, by); };
        ctx.lineCap = 'round';
        ctx.strokeStyle = INK; ctx.lineWidth = 3.2 * s; path(); ctx.stroke();
        ctx.strokeStyle = PK; ctx.lineWidth = 1.4 * s; path(); ctx.stroke();
        ctx.fillStyle = INK; ctx.fillRect(bx - 2.5 * s, by - 2.5 * s, 5 * s, 5 * s);
      },
      hair(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        const t = T(pup);
        // the equaliser on her chest
        along(ctx, J.neck, J.hip, J, (len, s) => {
          for (let i = 0; i < 4; i++) {
            const h = (2 + 3.2 * Math.abs(Math.sin(t * (5 + i * 1.7) + i * 1.3))) * s;
            const x = len * (0.22 + i * 0.1);
            ctx.fillStyle = i % 2 ? CY : PK;
            ctx.fillRect(x - 1.3 * s, -h * 0.5, 2.6 * s, h);
          }
        });
        inHead(ctx, J, (s) => {
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          // a glowing visor across the eyes
          ctx.fillStyle = INK;
          ctx.beginPath(); ctx.moveTo(-1 * s, 4.8 * s); ctx.lineTo(12.4 * s, 4.5 * s); ctx.lineTo(12 * s, -0.8 * s); ctx.lineTo(-1 * s, 0.2 * s); ctx.closePath(); ctx.fill();
          ctx.fillStyle = CY;
          ctx.beginPath(); ctx.moveTo(1 * s, 3.8 * s); ctx.lineTo(11.3 * s, 3.5 * s); ctx.lineTo(11 * s, 0.4 * s); ctx.lineTo(1 * s, 1.1 * s); ctx.closePath(); ctx.fill();
          // cat ears on the band (behind the band's arc)
          const ear = (x, lean) => {
            shape(ctx, [x - 4 * s, 10.5 * s, x + lean, 19.5 * s, x + 4.2 * s, 10.8 * s], '#2b1d52', 1.8 * s);
            ctx.fillStyle = CY; poly(ctx, [x - 1.9 * s, 11.5 * s, x + lean * 0.7, 16.6 * s, x + 2.3 * s, 11.6 * s]); ctx.fill();
          };
          ear(-6.5 * s, -3 * s);
          ear(4 * s, 1 * s);
          // the band over the top
          ctx.strokeStyle = INK; ctx.lineWidth = 3.6 * s;
          ctx.beginPath(); ctx.arc(0, 0, 12.4 * s, 0.25, Math.PI - 0.25); ctx.stroke();
          ctx.strokeStyle = PK; ctx.lineWidth = 1.3 * s;
          ctx.beginPath(); ctx.arc(0, 0, 12.4 * s, 0.35, Math.PI - 0.35); ctx.stroke();
          // the cup over her ear, glowing cyan
          ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(-3.8 * s, 0.5 * s, 4.8 * s, 7 * s, 0, 0, TAU); ctx.fill();
          ctx.strokeStyle = CY; ctx.lineWidth = 1.6 * s;
          ctx.beginPath(); ctx.ellipse(-3.8 * s, 0.5 * s, 3 * s, 5 * s, 0, 0, TAU); ctx.stroke();
          ctx.fillStyle = 'rgba(95,240,255,' + (0.35 + 0.25 * Math.sin(t * 6)).toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(-3.8 * s, 0.5 * s, 2 * s, 3.6 * s, 0, 0, TAU); ctx.fill();
        });
      },
    },
  });

  /** a scarf/coat-tail ribbon trailing from (x, y) behind the fighter: n points, sways with t */
  function ribbon(ctx, x, y, f, t, s, len, w, fill, ph, droop) {
    const top = [], bot = [];
    for (let i = 0; i <= 6; i++) {
      const k = i / 6, wav = Math.sin(t * 6 + ph - k * 4) * 4 * s * k;
      const px = x - f * len * k, py = y + droop * k * k + wav, ww = w * (1 - k * 0.5);
      top.push(px, py - ww / 2); bot.unshift(px, py + ww / 2);
    }
    shape(ctx, top.concat(bot), fill, 1.8 * s);
  }

  // =====================================================================
  // SIKLE — KITSUNE: a white fox mask with red markings, two long red scarf tails and bandaged forearms
  // =====================================================================
  function wraps(ctx, a, b, J) {
    along(ctx, a, b, J, (len, s) => {
      ctx.strokeStyle = '#efe9df'; ctx.lineWidth = 1.7 * s; ctx.lineCap = 'butt';
      ctx.beginPath();
      for (let x = len * 0.3; x < len * 0.95; x += 3.2 * s) { ctx.moveTo(x, -3 * s); ctx.lineTo(x + 1.6 * s, 3 * s); }
      ctx.stroke();
    });
  }
  D.sikle = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'KITSUNE',
      fx: ['30,50,190', '110,160,255', '225,235,255'],
      style: { color: '#2a2130', colorBack: '#1d1722', glowRGB: def.style.glowRGB, width: 6.0, rim: '#b81f33', rimW: 1.2 },
      decor: {
        back(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          const t = T(pup), f = J.facing, s = J.s;
          ribbon(ctx, J.neck.x - f * 2 * s, J.neck.y + 3 * s, f, t, s, 46 * s, 6 * s, '#d6283d', 0, 10 * s);
          ribbon(ctx, J.neck.x - f * 2 * s, J.neck.y + 5 * s, f, t, s, 36 * s, 5 * s, '#a01528', 1.7, 18 * s);
        },
        mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; wraps(ctx, J.eB, J.hB, J); if (o.mid) o.mid(ctx, pup, J, alpha); },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          inHead(ctx, J, (s) => {
            // the mask covers the face side of the head, with two fox ears up top
            shape(ctx, [-1 * s, 9 * s, 2 * s, 17 * s, 6 * s, 9.5 * s], '#f7f3ec', 1.6 * s);
            shape(ctx, [-8 * s, 7 * s, -7 * s, 16 * s, -2 * s, 9.5 * s], '#f7f3ec', 1.6 * s);
            ctx.fillStyle = '#d6283d'; poly(ctx, [0.5 * s, 10 * s, 2 * s, 14 * s, 4 * s, 10.2 * s]); ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-2 * s, 10 * s); ctx.quadraticCurveTo(8 * s, 10 * s, 11 * s, 3 * s);
            ctx.lineTo(16 * s, -1.5 * s); ctx.lineTo(9 * s, -4 * s);
            ctx.quadraticCurveTo(4 * s, -11 * s, -2 * s, -8 * s);
            ctx.closePath();
            ctx.fillStyle = '#f7f3ec'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.7 * s; ctx.stroke();
            // red markings and a slit eye
            ctx.strokeStyle = '#d6283d'; ctx.lineWidth = 1.5 * s; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(1 * s, 7 * s); ctx.quadraticCurveTo(5 * s, 8 * s, 8 * s, 6 * s);
            ctx.moveTo(2 * s, -4 * s); ctx.lineTo(7 * s, -3 * s); ctx.moveTo(1 * s, -6.5 * s); ctx.lineTo(5 * s, -6.5 * s); ctx.stroke();
            ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
            ctx.beginPath(); ctx.moveTo(4 * s, 3.5 * s); ctx.lineTo(9 * s, 2.2 * s); ctx.stroke();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(15.5 * s, -1.4 * s, 1 * s, 0, TAU); ctx.fill();
          });
        },
        front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; wraps(ctx, J.eF, J.hF, J); if (o.front) o.front(ctx, pup, J, alpha); },
      },
    };
  };

  // =====================================================================
  // RUCKET — STARHOPPER: a white space suit, a glass bubble helmet with an antenna, and a jetpack that fires in the air
  // =====================================================================
  D.rucket = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'STARHOPPER',
      fx: ['170,60,0', '255,140,30', '255,232,150'],
      fxFilter: 'hue-rotate(-15deg) saturate(1.2)',
      style: { color: '#eef1f5', colorBack: '#c6cdd8', glowRGB: def.style.glowRGB, width: 6.4, rim: '#18a999', rimW: 1.3 },
      decor: {
        back(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.hip, J.neck, J, (len, s) => {
            ctx.scale(1, -1);
            // the pack, on his back, and its two nozzles
            ctx.save(); ctx.translate(len * 0.62, 7 * s);
            ctx.fillStyle = '#18a999'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
            ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-12 * s, -5 * s, 24 * s, 11 * s, 3 * s) : ctx.rect(-12 * s, -5 * s, 24 * s, 11 * s); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffd21a'; ctx.fillRect(-8 * s, -1.5 * s, 3 * s, 3 * s);
            ctx.fillStyle = '#6b7280'; ctx.fillRect(-16 * s, -3.5 * s, 5 * s, 3 * s); ctx.fillRect(-16 * s, 1.5 * s, 5 * s, 3 * s);
            if (!pup.grounded) {
              const fl = 0.8 + 0.3 * Math.sin(T(pup) * 40);
              for (const yy of [-2, 3]) {
                ctx.fillStyle = '#ff8a1a'; poly(ctx, [-16 * s, (yy - 2) * s, -16 * s - 14 * s * fl, yy * s, -16 * s, (yy + 2) * s]); ctx.fill();
                ctx.fillStyle = '#fff1a8'; poly(ctx, [-16 * s, (yy - 1) * s, -16 * s - 7 * s * fl, yy * s, -16 * s, (yy + 1) * s]); ctx.fill();
              }
            }
            ctx.restore();
          });
        },
        mid: o.mid,
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          // a belt with a buckle, then the helmet
          along(ctx, J.neck, J.hip, J, (len, s) => { ctx.fillStyle = '#18a999'; ctx.fillRect(len * 0.86, -4 * s, 3 * s, 8 * s); });
          inHead(ctx, J, (s) => {
            ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
            ctx.beginPath(); ctx.moveTo(-6 * s, 14 * s); ctx.lineTo(-10 * s, 24 * s); ctx.stroke();
            ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(-10 * s, 24 * s, 2.2 * s, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(200,240,255,0.35)';
            ctx.beginPath(); ctx.arc(0, 0.5 * s, 16 * s, 0, TAU); ctx.fill();
            ctx.lineWidth = 2.2 * s; ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(0, 0.5 * s, 12.5 * s, 0.5, 1.2); ctx.stroke();
            // the collar ring
            ctx.fillStyle = '#18a999'; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
            ctx.beginPath(); ctx.ellipse(0, -15 * s, 9 * s, 3 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
          });
        },
        front: o.front,
      },
    };
  };

  // =====================================================================
  // ORBIT — SATURN: a dusk-dark body edged in gold, a ringed planet for a head, and a little moon orbiting them
  // =====================================================================
  const GOLDR = '#f0c24a';
  function ring(ctx, J, pup, half) {
    inHead(ctx, J, (s) => {
      ctx.save();
      ctx.rotate(-0.35);
      ctx.lineCap = 'butt';
      const a0 = half ? 0 : Math.PI, a1 = half ? Math.PI : TAU;
      ctx.strokeStyle = INK; ctx.lineWidth = 6 * s;
      ctx.beginPath(); ctx.ellipse(0, 0, 21 * s, 5.5 * s, 0, a0, a1); ctx.stroke();
      ctx.strokeStyle = GOLDR; ctx.lineWidth = 3.4 * s;
      ctx.beginPath(); ctx.ellipse(0, 0, 21 * s, 5.5 * s, 0, a0, a1); ctx.stroke();
      ctx.strokeStyle = '#fff1c2'; ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.ellipse(0, 0, 21 * s, 5.5 * s, 0, a0, a1); ctx.stroke();
      ctx.restore();
    });
  }
  function moon(ctx, J, pup, front) {
    const t = T(pup), a = t * 2.2, s = J.s;
    const inFront = Math.sin(a) > 0;
    if (inFront !== front) return;
    const cx = (J.neck.x + J.hip.x) / 2 + Math.cos(a) * 30 * s, cy = (J.neck.y + J.hip.y) / 2 - 6 * s + Math.sin(a) * 6 * s;
    const r = (front ? 4.6 : 3.8) * s;
    ctx.fillStyle = '#e9e4ff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b9aee6'; ctx.beginPath(); ctx.arc(cx + r * 0.3, cy - r * 0.2, r * 0.3, 0, TAU); ctx.fill();
  }
  D.orbit = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'SATURN',
      fx: ['140,95,15', '240,194,74', '255,242,195'],
      style: { color: '#2a2150', colorBack: '#1e1840', glowRGB: '240,194,74', width: 6.0, rim: GOLDR, rimW: 1.3 },
      colors: { main: '#7b52e0', light: '#fff1c2', dark: '#2a2150' },
      decor: {
        back(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; ring(ctx, J, pup, false); moon(ctx, J, pup, false); if (o.back) o.back(ctx, pup, J, alpha); },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          // bands across the planet
          inHead(ctx, J, (s) => {
            ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 10.5 * s, 0, TAU); ctx.clip();
            ctx.rotate(-0.35);
            ctx.fillStyle = '#4a3c86'; ctx.fillRect(-12 * s, 2 * s, 24 * s, 3 * s);
            ctx.fillStyle = '#6c58b8'; ctx.fillRect(-12 * s, -4 * s, 24 * s, 2 * s);
            ctx.restore();
          });
          ring(ctx, J, pup, true);
        },
        weapon: o.weapon,
        front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; moon(ctx, J, pup, true); if (o.front) o.front(ctx, pup, J, alpha); },
      },
    };
  };

  // =====================================================================
  // JUKO — NIGHTWATCH: a long dark coat whose tails stream behind him, a high collar up to his eyes, one eye lit
  // =====================================================================
  const SPB = '#8fb4ff';
  D.juko = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'NIGHTWATCH',
      // SOVEREIGN in black and silver; he keeps his own coat, so no cape
      jkPlain: true,
      jkPal: { skin: '#8d94b8', skinD: '#555a7d', skinL: '#e6e9f7', gold: '#dfe6f2', goldD: '#7d86a0', plate: '#1d1f2b', plateD: '#111219', cloth: '#4a63d8', clothD: '#26337a', eye: '#8fb4ff', off: '#3a3e55', white: '#eef2ff' },
      fx: ['70,55,150', '172,150,255', '242,236,255'],
      style: { color: '#2b2e3a', colorBack: '#1e202a', glowRGB: def.style.glowRGB, width: 6.4, rim: SPB, rimW: 1.1 },
      colors: { main: '#3a4fa0', light: '#cfdcff', dark: '#1e202a' },
      decor: {
        back(ctx, pup, J, alpha) {
          if (o.back) o.back(ctx, pup, J, alpha);
          ctx.globalAlpha = alpha;
          const t = T(pup), f = J.facing, s = J.s;
          ribbon(ctx, J.hip.x - f * 1 * s, J.hip.y - 4 * s, f, t * 0.5, s, 34 * s, 11 * s, '#363a4a', 0, 36 * s);
          ribbon(ctx, J.hip.x + f * 2 * s, J.hip.y - 2 * s, f, t * 0.5, s, 26 * s, 9 * s, '#2b2e3a', 2, 40 * s);
        },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          // coat buttons down the front
          along(ctx, J.neck, J.hip, J, (len, s) => {
            ctx.fillStyle = SPB;
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(len * (0.3 + i * 0.2), 0, 1.3 * s, 0, TAU); ctx.fill(); }
          });
          inHead(ctx, J, (s) => {
            // the collar, standing up round the lower half of his head
            ctx.beginPath();
            ctx.moveTo(-10 * s, -13 * s); ctx.lineTo(-12 * s, -1 * s); ctx.lineTo(-6 * s, -4 * s);
            ctx.lineTo(12.5 * s, -2.5 * s); ctx.lineTo(9 * s, -13 * s); ctx.closePath();
            ctx.fillStyle = '#363a4a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
            ctx.strokeStyle = SPB; ctx.lineWidth = 1 * s;
            ctx.beginPath(); ctx.moveTo(-11 * s, -2 * s); ctx.lineTo(-6 * s, -5 * s); ctx.lineTo(11.5 * s, -3.6 * s); ctx.stroke();
            // swept hair and one lit eye
            shape(ctx, [-11 * s, 5 * s, -14 * s, 9 * s, -6 * s, 12.5 * s, 6 * s, 11.5 * s, 11 * s, 7 * s, 3 * s, 8.5 * s, -3 * s, 9.5 * s], '#14161e', 1.5 * s);
            ctx.fillStyle = SPB; ctx.beginPath(); ctx.ellipse(6.5 * s, 4 * s, 2.4 * s, 1.2 * s, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(143,180,255,0.35)'; ctx.beginPath(); ctx.arc(6.5 * s, 4 * s, 4 * s, 0, TAU); ctx.fill();
          });
        },
        front: o.front,
      },
    };
  };

  // =====================================================================
  // MARROW — X-RAY: a dark body with his own skeleton showing through, bone for bone, and a skull for a face
  // =====================================================================
  const BONEC = '#efe9d6';
  function bone(ctx, a, b, J) {
    along(ctx, a, b, J, (len, s) => {
      const k = 1.7 * s, x0 = len * 0.16, x1 = len * 0.84;
      ctx.fillStyle = BONEC;
      ctx.fillRect(x0, -1.1 * s, x1 - x0, 2.2 * s);
      for (const x of [x0, x1]) { ctx.beginPath(); ctx.arc(x, -k * 0.7, k, 0, TAU); ctx.arc(x, k * 0.7, k, 0, TAU); ctx.fill(); }
    });
  }
  D.marrow = (def) => ({
    skinName: 'X-RAY',
      fx: ['30,70,120', '120,200,240', '230,250,255'],
    style: { color: '#232a3a', colorBack: '#1a2030', glowRGB: def.style.glowRGB, width: 6.6, rim: '#7fb2d8', rimW: 1.1 },
    colors: { main: '#7c7f5a', light: BONEC, dark: '#232a3a' },
    decor: {
      mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; bone(ctx, J.sh, J.eB, J); bone(ctx, J.eB, J.hB, J); bone(ctx, J.hip, J.kB, J); bone(ctx, J.kB, J.fB, J); },
      hair(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        bone(ctx, J.hip, J.kF, J); bone(ctx, J.kF, J.fF, J);
        // spine and ribs
        along(ctx, J.neck, J.hip, J, (len, s) => {
          ctx.fillStyle = BONEC;
          for (let i = 0; i < 6; i++) ctx.fillRect(len * (0.08 + i * 0.15), -1.3 * s, len * 0.1, 2.6 * s);
          ctx.strokeStyle = BONEC; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round';
          ctx.beginPath();
          for (let i = 0; i < 3; i++) { const x = len * (0.18 + i * 0.13); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 4 * s, 3.2 * s, x + 7 * s, 2.4 * s); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + 4 * s, -3.2 * s, x + 7 * s, -2.4 * s); }
          ctx.stroke();
          ctx.beginPath(); ctx.ellipse(len * 0.94, 0, 2.6 * s, 4.4 * s, 0, 0, TAU); ctx.fillStyle = BONEC; ctx.fill();
        });
        inHead(ctx, J, (s) => {
          // the skull
          ctx.fillStyle = BONEC;
          ctx.beginPath(); ctx.arc(0.5 * s, 1.5 * s, 7.6 * s, 0, TAU); ctx.fill();
          ctx.fillRect(1 * s, -7.5 * s, 8 * s, 4 * s);
          ctx.fillStyle = '#232a3a';
          ctx.beginPath(); ctx.ellipse(4.5 * s, 1.6 * s, 2.2 * s, 2.6 * s, 0, 0, TAU); ctx.fill();
          ctx.beginPath(); ctx.ellipse(-1 * s, 1.4 * s, 1.6 * s, 2.3 * s, 0, 0, TAU); ctx.fill();
          poly(ctx, [7 * s, -2 * s, 6 * s, -4.3 * s, 8.2 * s, -4.3 * s]); ctx.fill();
          ctx.strokeStyle = '#232a3a'; ctx.lineWidth = 0.9 * s;
          ctx.beginPath(); for (let x = 2.5; x < 9; x += 1.8) { ctx.moveTo(x * s, -4.5 * s); ctx.lineTo(x * s, -7.5 * s); } ctx.stroke();
        });
      },
      front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; bone(ctx, J.sh, J.eF, J); bone(ctx, J.eF, J.hF, J); },
    },
  });

  // =====================================================================
  // SHIN — TIGER STYLE: an orange body painted with black tiger stripes, a red headband with long tails. Still the black belt
  // =====================================================================
  function stripes(ctx, a, b, J, n) {
    along(ctx, a, b, J, (len, s) => {
      ctx.fillStyle = INK;
      for (let i = 0; i < n; i++) {
        const x = len * (0.2 + i * (0.65 / n)), sd = i % 2 ? 1 : -1;
        poly(ctx, [x, sd * 3.6 * s, x + 2.6 * s, sd * 3.6 * s, x + 4.2 * s, 0]); ctx.fill();
      }
    });
  }
  D.shin = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'TIGER STYLE',
      fx: ['150,50,0', '255,140,30', '255,222,150'],
      style: { color: '#f08a24', colorBack: '#c96a12', glowRGB: '255,170,60', width: 6.2 },
      colors: { main: '#d9700f', light: '#ffe2bf', dark: '#5a2a05' },
      decor: {
        back(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          const f = J.facing, s = J.s, bx = J.head.x - J.fw.x * 9 * s + J.up.x * 3 * s, by = J.head.y - J.fw.y * 9 * s + J.up.y * 3 * s;
          ribbon(ctx, bx, by, f, T(pup), s, 30 * s, 4 * s, '#d6283d', 0, 8 * s);
          ribbon(ctx, bx, by, f, T(pup), s, 24 * s, 3.4 * s, '#a01528', 1.4, 14 * s);
        },
        mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; stripes(ctx, J.sh, J.eB, J, 2); stripes(ctx, J.eB, J.hB, J, 2); stripes(ctx, J.hip, J.kB, J, 3); stripes(ctx, J.kB, J.fB, J, 2); },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          stripes(ctx, J.neck, J.hip, J, 4); stripes(ctx, J.hip, J.kF, J, 3); stripes(ctx, J.kF, J.fF, J, 2);
          inHead(ctx, J, (s) => {
            ctx.fillStyle = INK;
            poly(ctx, [-2 * s, 10.5 * s, 1 * s, 6 * s, 3 * s, 10.3 * s]); ctx.fill();
            poly(ctx, [-9 * s, -4 * s, -4 * s, -2 * s, -9.5 * s, 0]); ctx.fill();
            // the headband
            ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 10.5 * s + 1.5 * s, 0, TAU); ctx.clip();
            ctx.fillStyle = INK; ctx.fillRect(-14 * s, 3 * s, 28 * s, 5.4 * s);
            ctx.fillStyle = '#d6283d'; ctx.fillRect(-14 * s, 3.8 * s, 28 * s, 3.8 * s);
            ctx.restore();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(6 * s, 0.5 * s, 1.6 * s, 1 * s, 0, 0, TAU); ctx.fill();
          });
        },
        front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; stripes(ctx, J.sh, J.eF, J, 2); stripes(ctx, J.eF, J.hF, J, 2); if (o.front) o.front(ctx, pup, J, alpha); },
      },
    };
  };

  // =====================================================================
  // VALKYAN — SERAPH: white and gold armour, great white wings, and a winged helm. Same spear
  // =====================================================================
  const GLD = '#e3b341';
  function wing(ctx, x, y, f, s, t, big, col) {
    const flap = Math.sin(t * 3) * 0.08;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-f, 1);
    ctx.rotate(-0.35 + flap);
    const L = big ? 80 : 60;
    for (let i = 4; i >= 0; i--) {
      const a = -0.55 + i * 0.3, l = (L - i * 8) * s;
      ctx.save(); ctx.rotate(a);
      shape(ctx, [0, -4 * s, l * 0.55, -6 * s, l, 0, l * 0.55, 5 * s, 0, 4 * s], i % 2 ? col : '#ffffff', 1.6 * s);
      ctx.restore();
    }
    ctx.restore();
  }
  D.valkyan = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'SERAPH',
      fx: ['150,100,20', '255,205,80', '255,248,215'],
      style: { color: '#f5f2ea', colorBack: '#d9d3c6', glowRGB: '255,220,120', width: 6.2, rim: GLD, rimW: 1.4 },
      colors: { main: '#c41a32', light: '#fff4cc', dark: '#6b4a10' },
      decor: {
        back(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          const s = J.s, f = J.facing, t = T(pup);
          wing(ctx, J.sh.x - f * 2 * s, J.sh.y + 4 * s, f, s, t + 0.4, false, '#e9e2d0');
          wing(ctx, J.sh.x - f * 4 * s, J.sh.y + 2 * s, f, s, t, true, '#f4ecd6');
        },
        mid(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.eB, J.hB, J, (len, s) => { shape(ctx, [len * 0.3, -3.6 * s, len * 0.9, -3 * s, len * 0.9, 3 * s, len * 0.3, 3.6 * s], GLD, 1.3 * s); });
        },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          // a gold breastplate
          along(ctx, J.neck, J.hip, J, (len, s) => { shape(ctx, [len * 0.08, -4.6 * s, len * 0.55, -4 * s, len * 0.62, 0, len * 0.55, 4 * s, len * 0.08, 4.6 * s], GLD, 1.4 * s); });
          inHead(ctx, J, (s) => {
            // the helm, open at the face, with a little wing at the side
            ctx.beginPath(); ctx.arc(0, 0, 12 * s, 0.15, Math.PI + 0.45); ctx.lineTo(-6 * s, -9 * s); ctx.lineTo(-3 * s, -2 * s); ctx.lineTo(4 * s, 5 * s); ctx.closePath();
            ctx.fillStyle = GLD; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
            for (let i = 0; i < 3; i++) shape(ctx, [-4 * s, 6 * s - i * 2.5 * s, -18 * s + i * 2 * s, 13 * s - i * 4 * s, -15 * s + i * 2 * s, 7 * s - i * 4 * s], '#ffffff', 1.3 * s);
            ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(7 * s, 1 * s, 1.5 * s, 1 * s, 0, 0, TAU); ctx.fill();
          });
        },
        weapon: o.weapon,
        front(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.eF, J.hF, J, (len, s) => { shape(ctx, [len * 0.3, -3.6 * s, len * 0.9, -3 * s, len * 0.9, 3 * s, len * 0.3, 3.6 * s], GLD, 1.3 * s); });
          along(ctx, J.sh, J.eF, J, (len, s) => { shape(ctx, [-4 * s, -5 * s, 9 * s, -6 * s, 11 * s, 0, 6 * s, 5 * s, -4 * s, 4.5 * s], GLD, 1.6 * s); });
        },
      },
    };
  };

  // =====================================================================
  // KENI — NOMAD: a sand-coloured hood and face wrap, dust goggles, and a long cloak snapping in the wind. Still the shin wraps
  // =====================================================================
  D.keni = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'NOMAD',
      fx: ['110,45,20', '205,105,50', '250,208,150'],
      style: { color: '#6a4a2c', colorBack: '#523820', glowRGB: def.style.glowRGB, width: 6.2 },
      colors: { main: '#c99a4e', light: '#f3e2b8', dark: '#3e2a16' },
      decor: {
        back(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          const t = T(pup), f = J.facing, s = J.s;
          ribbon(ctx, J.neck.x, J.neck.y + 2 * s, f, t * 0.8, s, 44 * s, 16 * s, '#d9b879', 0, 34 * s);
          ribbon(ctx, J.neck.x - f * 2 * s, J.neck.y + 4 * s, f, t * 0.8, s, 34 * s, 10 * s, '#c29a55', 2.1, 40 * s);
        },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          inHead(ctx, J, (s) => {
            // the hood, the face wrap and the goggles
            ctx.beginPath();
            ctx.arc(0, 0, 13 * s, -0.2, Math.PI + 0.9);
            ctx.lineTo(-10 * s, -14 * s); ctx.lineTo(4 * s, -12 * s);
            ctx.closePath();
            ctx.fillStyle = '#d9b879'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
            shape(ctx, [-3 * s, -1 * s, 12.5 * s, -1.5 * s, 11 * s, -9 * s, -2 * s, -12 * s], '#c29a55', 1.6 * s);
            ctx.strokeStyle = '#a07a3a'; ctx.lineWidth = 1 * s;
            ctx.beginPath(); ctx.moveTo(0, -4.5 * s); ctx.lineTo(11.5 * s, -5 * s); ctx.moveTo(0, -8 * s); ctx.lineTo(10 * s, -8.5 * s); ctx.stroke();
            ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s;
            ctx.beginPath(); ctx.moveTo(-9 * s, 4 * s); ctx.lineTo(4 * s, 3.4 * s); ctx.stroke();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(8 * s, 3 * s, 4 * s, 0, TAU); ctx.fill();
            ctx.fillStyle = '#5fc2c9'; ctx.beginPath(); ctx.arc(8 * s, 3 * s, 2.7 * s, 0, TAU); ctx.fill();
            ctx.fillStyle = '#e6fbff'; ctx.beginPath(); ctx.arc(8.8 * s, 3.8 * s, 0.9 * s, 0, TAU); ctx.fill();
          });
        },
        front: o.front,
      },
    };
  };

  // =====================================================================
  // SOLIS — DAWN GONG: monk's robes in saffron with a maroon sash, the great bronze gong strapped to his back and its
  // mallet. Still the halo
  // =====================================================================
  D.solis = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'DAWN GONG',
      fx: ['150,30,20', '240,100,40', '255,210,140'],
      style: { color: '#e8772a', colorBack: '#c45e17', glowRGB: def.style.glowRGB, width: 6.4 },
      colors: { main: '#f2b33a', light: '#fff4cc', dark: '#6b2a10' },
      decor: {
        back(ctx, pup, J, alpha) {
          if (o.back) o.back(ctx, pup, J, alpha);
          ctx.globalAlpha = alpha;
          const s = J.s, f = J.facing;
          const cx = U2.lerp(J.neck.x, J.hip.x, 0.45) - f * 12 * s, cy = U2.lerp(J.neck.y, J.hip.y, 0.45);
          ctx.fillStyle = '#b8862e'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s;
          ctx.beginPath(); ctx.arc(cx, cy, 19 * s, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = 1.6 * s;
          ctx.beginPath(); ctx.arc(cx, cy, 13 * s, 0, TAU); ctx.stroke();
          ctx.fillStyle = '#e8c25a'; ctx.beginPath(); ctx.arc(cx, cy, 5 * s, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s; ctx.stroke();
          // the mallet across it
          ctx.strokeStyle = '#6b3a14'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(cx - f * 18 * s, cy + 20 * s); ctx.lineTo(cx + f * 10 * s, cy - 14 * s); ctx.stroke();
          ctx.fillStyle = '#d6283d'; ctx.beginPath(); ctx.arc(cx - f * 18 * s, cy + 20 * s, 4.5 * s, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.stroke();
        },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          // the sash, over one shoulder and down to the hip
          along(ctx, J.neck, J.hip, J, (len, s) => {
            shape(ctx, [0, -5 * s, len * 0.15, -5 * s, len * 0.95, 5 * s, len * 0.8, 5 * s], '#8a1f2b', 1.4 * s);
            ctx.fillStyle = '#e8c25a'; ctx.beginPath(); ctx.arc(len * 0.55, 0.8 * s, 1.8 * s, 0, TAU); ctx.fill();
          });
          inHead(ctx, J, (s) => {
            // prayer beads round the neck and a calm, closed-eye smile
            ctx.fillStyle = '#6b3a14';
            for (let i = 0; i < 7; i++) { const a = -2.2 + i * 0.38; ctx.beginPath(); ctx.arc(Math.cos(a) * 9 * s, -12 * s + Math.sin(a) * 2.5 * s, 1.5 * s, 0, TAU); ctx.fill(); }
            ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(6 * s, 2.5 * s, 1.8 * s, Math.PI * 0.15, Math.PI * 0.85, true); ctx.stroke();
          });
        },
        front: o.front,
      },
    };
  };

  /** a tuft of straw sticking out at a joint */
  function straw(ctx, p, s, dir, t) {
    ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = 1.4 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 5; i++) { const a = dir + (i - 2) * 0.35 + Math.sin(t * 3 + i) * 0.05; ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(a) * 6.5 * s, p.y + Math.sin(a) * 6.5 * s); }
    ctx.stroke();
  }
  const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);

  // =====================================================================
  // KARI — SCARECROW: a burlap body in denim overalls, straw poking out of every cuff, a stitched sack face and a
  // floppy straw hat. Same sickle and chain
  // =====================================================================
  D.kari = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'SCARECROW',
      fx: ['120,80,20', '220,180,80', '255,240,180'],
      style: { color: '#c2a56c', colorBack: '#a08550', glowRGB: def.style.glowRGB, width: 6.4 },
      colors: { main: '#4a6fa5', light: '#f0e2b6', dark: '#2a3646' },
      decor: {
        mid(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha; const t = T(pup);
          straw(ctx, J.hB, J.s, ang(J.eB, J.hB), t); straw(ctx, J.fB, J.s, ang(J.kB, J.fB), t);
          along(ctx, J.hip, J.kB, J, (len, s) => shape(ctx, [-2 * s, -4 * s, len, -3.6 * s, len, 3.6 * s, -2 * s, 4 * s], '#4a6fa5', 1.2 * s));
        },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha; const t = T(pup);
          straw(ctx, J.fF, J.s, ang(J.kF, J.fF), t);
          along(ctx, J.hip, J.kF, J, (len, s) => shape(ctx, [-2 * s, -4 * s, len, -3.6 * s, len, 3.6 * s, -2 * s, 4 * s], '#4a6fa5', 1.2 * s));
          // the overall bib, its straps and a patch
          along(ctx, J.neck, J.hip, J, (len, s) => {
            shape(ctx, [len * 0.4, -4.6 * s, len * 1.02, -4.6 * s, len * 1.02, 4.6 * s, len * 0.4, 4.6 * s], '#4a6fa5', 1.3 * s);
            ctx.fillStyle = '#e3b341'; ctx.beginPath(); ctx.arc(len * 0.45, -2.6 * s, 1.2 * s, 0, TAU); ctx.arc(len * 0.45, 2.6 * s, 1.2 * s, 0, TAU); ctx.fill();
            shape(ctx, [len * 0.66, -2 * s, len * 0.8, -2.3 * s, len * 0.8, 1.6 * s, len * 0.66, 1.9 * s], '#c8283c', 1 * s);
          });
          inHead(ctx, J, (s) => {
            // stitches for a mouth, a button eye, and the hat
            ctx.strokeStyle = INK; ctx.lineWidth = 1 * s; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(1 * s, -4 * s); ctx.lineTo(9 * s, -4.5 * s);
            for (let x = 2; x < 9; x += 1.7) { ctx.moveTo(x * s, -3 * s); ctx.lineTo(x * s, -5.6 * s); }
            ctx.stroke();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(6 * s, 2 * s, 1.9 * s, 0, TAU); ctx.fill();
            ctx.fillStyle = '#c2a56c'; ctx.beginPath(); ctx.arc(5.6 * s, 2.4 * s, 0.5 * s, 0, TAU); ctx.arc(6.5 * s, 1.6 * s, 0.5 * s, 0, TAU); ctx.fill();
            straw(ctx, { x: -9 * s, y: 6 * s }, s, Math.PI + 0.4, T(pup));
            shape(ctx, [-20 * s, 6 * s, -10 * s, 9.5 * s, 10 * s, 9.5 * s, 19 * s, 5 * s, 14 * s, 8 * s], '#e8c96a', 1.6 * s);
            shape(ctx, [-9 * s, 9 * s, -7 * s, 18 * s, 2 * s, 19.5 * s, 8 * s, 16 * s, 9 * s, 9 * s], '#d9b24c', 1.6 * s);
            ctx.fillStyle = '#c8283c'; ctx.fillRect(-8.6 * s, 9.5 * s, 17.4 * s, 2.4 * s);
          });
        },
        weapon: o.weapon,
        front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; straw(ctx, J.hF, J.s, ang(J.eF, J.hF), T(pup)); if (o.front) o.front(ctx, pup, J, alpha); },
      },
    };
  };

  /** buffalo check along a limb */
  function check(ctx, a, b, J) {
    along(ctx, a, b, J, (len, s) => {
      ctx.fillStyle = 'rgba(28,27,31,0.85)';
      const q = 4.6 * s;
      for (let x = q * 0.5, i = 0; x < len - q * 0.3; x += q, i++) {
        if (i % 2) ctx.fillRect(x, -3.4 * s, q, 6.8 * s);
        else { ctx.fillRect(x, -3.4 * s, q, 1.4 * s); ctx.fillRect(x, 2 * s, q, 1.4 * s); }
      }
    });
  }

  // =====================================================================
  // SPINDLE — NUTCRACKER: a toy soldier's red coat with gold buttons and epaulettes, white trousers, black boots and a
  // tall shako with a plume. Same wooden head, jaw and control bar
  // =====================================================================
  D.spindle = (def) => {
    const o = def.decor || {};
    const RC = '#b8202e', WH = '#f2ede2';
    return {
      skinName: 'NUTCRACKER',
      fx: ['120,20,30', '210,50,60', '255,215,120'],
      style: Object.assign({}, def.style, { parts: { armF: RC, armB: '#92182a', legF: WH, legB: '#d6cfbf', torso: RC, head: def.style.color } }),
      decor: {
        mid(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.kB, J.fB, J, (l, s) => { ctx.fillStyle = INK; ctx.fillRect(l * 0.45, -3.6 * s, l * 0.6, 7.2 * s); });
          if (o.mid) o.mid(ctx, pup, J, alpha);
        },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.kF, J.fF, J, (l, s) => { ctx.fillStyle = INK; ctx.fillRect(l * 0.45, -3.6 * s, l * 0.6, 7.2 * s); });
          along(ctx, J.neck, J.hip, J, (l, s) => {
            ctx.fillStyle = '#e3b341';
            for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(l * (0.2 + i * 0.18), 0, 1.4 * s, 0, TAU); ctx.fill(); }
            ctx.fillStyle = INK; ctx.fillRect(l * 0.86, -3.6 * s, l * 0.08, 7.2 * s);
          });
          if (o.hair) o.hair(ctx, pup, J, alpha);
          inHead(ctx, J, (s) => {
            // the shako: a tall black hat with a gold band, a badge and a plume
            shape(ctx, [-10 * s, 6 * s, 10 * s, 6 * s, 9 * s, 24 * s, -9 * s, 24 * s], '#1f1d24', 1.8 * s);
            ctx.fillStyle = '#e3b341'; ctx.fillRect(-9.8 * s, 6.5 * s, 19.6 * s, 3 * s); ctx.fillRect(-9 * s, 21 * s, 18 * s, 2.2 * s);
            shape(ctx, [3 * s, 12 * s, 6 * s, 15 * s, 3 * s, 18 * s, 0, 15 * s], '#e3b341', 1 * s);
            ctx.fillStyle = WH; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s;
            ctx.beginPath(); ctx.ellipse(-2 * s, 28 * s, 3 * s, 5 * s, -0.3, 0, TAU); ctx.fill(); ctx.stroke();
            shape(ctx, [-11 * s, 5 * s, 12 * s, 5 * s, 15 * s, 3 * s, -11 * s, 3 * s], INK, 1 * s);
          });
        },
        weapon: o.weapon,
        front(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.sh, J.eF, J, (l, s) => {
            shape(ctx, [-4 * s, -5 * s, 8 * s, -5 * s, 8 * s, 5 * s, -4 * s, 5 * s], '#e3b341', 1.4 * s);
            ctx.strokeStyle = '#a8801c'; ctx.lineWidth = 1 * s; ctx.beginPath(); for (let x = -3; x < 8; x += 2.2) { ctx.moveTo(x * s, 5 * s); ctx.lineTo(x * s, 8 * s); } ctx.stroke();
          });
          if (o.front) o.front(ctx, pup, J, alpha);
        },
      },
    };
  };

  // =====================================================================
  // MAREN — DEEP DIVER: a canvas diving suit, heavy lead boots, a brass helmet with a round window and bolts, and the
  // air hose running to a tank on her back. Same tide bands
  // =====================================================================
  const BRASS = '#c99a3c';
  D.maren = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'DEEP DIVER',
      fx: ['10,60,60', '40,160,140', '200,255,235'],
      style: { color: '#7a8470', colorBack: '#5e6756', glowRGB: def.style.glowRGB, width: 6.8 },
      colors: { main: def.colors.main, light: '#e9dfc6', dark: '#2e3428' },
      decor: {
        back(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.hip, J.neck, J, (l, s) => {
            ctx.scale(1, -1);
            ctx.fillStyle = BRASS; ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s;
            ctx.beginPath(); ctx.ellipse(l * 0.55, 8 * s, l * 0.38, 4.8 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(l * 0.3, 8 * s); ctx.lineTo(l * 0.8, 8 * s); ctx.stroke();
          });
          const s = J.s, f = J.facing;
          ctx.strokeStyle = INK; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
          const hx = J.head.x - J.fw.x * 10 * s, hy = J.head.y - J.fw.y * 10 * s, tx = J.neck.x - f * 9 * s, ty = U2.lerp(J.neck.y, J.hip.y, 0.25);
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx - f * 14 * s, hy + 4 * s, tx, ty); ctx.stroke();
          ctx.strokeStyle = '#4b4f46'; ctx.lineWidth = 1.8 * s; ctx.stroke();
        },
        mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; along(ctx, J.kB, J.fB, J, (l, s) => shape(ctx, [l * 0.6, -4.8 * s, l * 1.08, -4.8 * s, l * 1.08, 4.8 * s, l * 0.6, 4.8 * s], '#3d3f45', 1.4 * s)); },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.kF, J.fF, J, (l, s) => shape(ctx, [l * 0.6, -4.8 * s, l * 1.08, -4.8 * s, l * 1.08, 4.8 * s, l * 0.6, 4.8 * s], '#3d3f45', 1.4 * s));
          inHead(ctx, J, (s) => {
            // the brass helmet, its collar, the round window and its bolts
            shape(ctx, [-13 * s, -12 * s, 13 * s, -12 * s, 14 * s, -8 * s, -14 * s, -8 * s], BRASS, 1.8 * s);
            ctx.fillStyle = BRASS; ctx.strokeStyle = INK; ctx.lineWidth = 2 * s;
            ctx.beginPath(); ctx.arc(0, 0.5 * s, 14 * s, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#8a6420'; ctx.beginPath(); ctx.arc(-3 * s, 3 * s, 5 * s, 0, TAU); ctx.fill();
            ctx.fillStyle = '#3d3f45'; ctx.beginPath(); ctx.arc(6 * s, 1 * s, 6.5 * s, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#9fe3f0'; ctx.beginPath(); ctx.arc(6 * s, 1 * s, 4.6 * s, 0, TAU); ctx.fill();
            ctx.strokeStyle = '#3d3f45'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(1.4 * s, 1 * s); ctx.lineTo(10.6 * s, 1 * s); ctx.moveTo(6 * s, -3.6 * s); ctx.lineTo(6 * s, 5.6 * s); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(7.6 * s, 3 * s, 1 * s, 0, TAU); ctx.fill();
            ctx.fillStyle = '#6b4c16';
            for (const [x, y] of [[-10, -6], [-4, -6.5], [2, -6.5], [8, -6]]) { ctx.beginPath(); ctx.arc(x * s, y * s, 1.1 * s, 0, TAU); ctx.fill(); }
          });
        },
        front: o.front,
      },
    };
  };

  // =====================================================================
  // NULL — MISSING TEXTURE: what's left when the game can't find him. A hole in the shape of a stickman with the magenta and
  // black squares showing through it (they stay where they are; he's the one that moves), a default cube for a head, a cloak
  // nobody painted, an ERROR in solid letters going round him, and wherever he stands the floor stops loading too
  // =====================================================================
  const MT = { mg: '#ff1fd6', bk: '#17101a', hi: '#ff9df0', dk: '#9c0f83', dkb: '#0c070e', lt: '#ff7be6', ltb: '#33233a' };
  const mrnd = SL.Doodle.rnd;
  const mtPats = {};
  /** the squares, nailed to the world: q = how big one is there */
  function mtPat(ctx, a, b, q) {
    const key = a + b; let p = mtPats[key];
    if (!p) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = b; g.fillRect(0, 0, 64, 64); g.fillStyle = a; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); p = mtPats[key] = ctx.createPattern(c, 'repeat'); }
    p.setTransform(new DOMMatrix([q / 32, 0, 0, q / 32, 0, 0])); return p;
  }
  /** lay the squares over a limb that's already been drawn */
  function mtLimb(ctx, pup, J, pts, back) { ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = pup.style.width * J.s; ctx.strokeStyle = back ? mtPat(ctx, MT.dk, MT.dkb, 6.4 * J.s) : mtPat(ctx, MT.mg, MT.bk, 6.4 * J.s); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke(); }
  /** what he's doing, smoothed out: how fast he's going, and how worked up he is */
  function mtState(pup, J) {
    const t = T(pup), N = J.neck; let Z = pup._mt;
    if (!Z || t < Z.t || t - Z.t > 0.5 || Math.hypot(N.x - Z.x, N.y - Z.y) > 260 * J.s) Z = pup._mt = { t, x: N.x, y: N.y, vx: 0, vy: 0, a: Z ? Z.a : 0, hot: 0, yaw: Z ? Z.yaw : 0.55 };
    const dt = t - Z.t;
    if (dt > 0.012) {
      const v = (a, b) => U2.clamp((a - b) / dt / J.s, -1100, 1100); Z.vx = U2.lerp(Z.vx, v(N.x, Z.x), 0.28); Z.vy = U2.lerp(Z.vy, v(N.y, Z.y), 0.28); Z.x = N.x; Z.y = N.y; Z.t = t;
      Z.hot = U2.damp(Z.hot, pup.fx.glitch > 0.3 ? 1 : 0, 8, dt); Z.a = (Z.a + dt * (0.9 + 3.4 * Z.hot + Math.abs(Z.vx) / 500)) % TAU; Z.yaw = 0.58 + 0.2 * Math.sin(t * 1.1) + U2.clamp(Z.vx * J.facing / 2600, -0.3, 0.3);
    }
    return Z;
  }
  /** the floor under him hasn't loaded either: squares that come up one at a time and go again */
  function mtFloor(ctx, pup, J) {
    if (!pup.grounded) return; const s = J.s, q = 15 * s, t = T(pup), c0 = Math.floor(pup.x / q), y0 = pup.y + 1.5 * s;
    for (let r = 0; r < 3; r++) for (let i = -8; i <= 8; i++) {
      const c = c0 + i, d = Math.abs((c + 0.5) * q - pup.x) / (98 * s) + r * 0.16, n = Math.abs(mrnd(c * 3 + r, Math.floor(t * 2.5 + Math.abs(mrnd(c, r)) * 9))); if (d + n * 0.55 > 1) continue;
      const h = (3.2 + r * 1.5) * s, y = y0 + (r === 0 ? 0 : r === 1 ? 3.2 : 7.9) * s, k = 1 + r * 0.06; ctx.fillStyle = (c + r) % 2 ? MT.mg : '#000000'; ctx.fillRect(pup.x + (c * q - pup.x) * k, y, q * k + 0.4, h + 0.3);
    }
  }
  /** a cloak that nobody painted: a sheet of squares, hung off his shoulders, with the bottom edge coming apart */
  function mtCloak(ctx, pup, J, Z) {
    const s = J.s, f = J.facing, t = T(pup), R = 8, C = 5, run = U2.clamp(Z.vx * f / 620, -0.5, 1), fall = U2.clamp(Z.vy / 800, -0.6, 1), P = [], fl = pup.flash > 0, X = J.neck.x, Y = J.neck.y + 1 * s;
    for (let r = 0; r <= R; r++) {
      const v = r / R, a = 0.3 + 0.95 * Math.max(0, run) * (0.5 + 0.5 * v) - 0.35 * Math.min(0, run) * -1 + 0.85 * Math.max(0, fall) * v + 0.12 * Math.sin(t * 2.2 - v * 3), L = 74 * v, w = (7 + 25 * v) * (1 - 0.25 * Math.abs(run)), row = [];
      const cx = X - f * (3 + Math.sin(a) * L) * s, cy = Y + Math.cos(a) * L * s - Math.sin(t * 3.1 - v * 4) * 2.4 * v * (1 + 2 * Math.abs(run)) * s;
      for (let c = 0; c <= C; c++) { const u = c / C - 0.42, wave = Math.sin(t * 3.4 - v * 4.4 + c * 1.35) * 4.2 * v * (0.6 + Math.abs(run)); row.push([cx + (-f * u * w * Math.cos(a) * 1.5 + f * wave * 0.35) * s, cy + (-u * w * Math.sin(a) * 1.3 + wave * 0.8) * s, wave]); }
      P.push(row);
    }
    // the ones at the bottom are on their way out
    const Q = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const p = [P[r][c], P[r][c + 1], P[r + 1][c + 1], P[r + 1][c]], z = Math.max(0, (r - R + 3) / 3) * (0.35 + 0.65 * Math.abs(mrnd(r * 7 + c, 3))), g = z > 0.3 ? ((t * 0.55 + Math.abs(mrnd(c, r)) * 3) % 1) * z : 0; Q.push({ p, g, r, c, sh: p[2][2] - p[0][2] }); }
    const quad = (q, m) => { const { p, g } = q, mx = (p[0][0] + p[2][0]) / 2, my = (p[0][1] + p[2][1]) / 2, k = 1 - g * 0.62, dx = -f * g * (16 + 26 * Math.max(0, run)) * s, dy = -g * 11 * s; ctx.beginPath(); p.forEach((e, i) => { const x = mx + (e[0] - mx) * k, y = my + (e[1] - my) * k, l = Math.hypot(e[0] - mx, e[1] - my) || 1; ctx[i ? 'lineTo' : 'moveTo'](x + dx + (e[0] - mx) / l * m, y + dy + (e[1] - my) / l * m); }); ctx.closePath(); };
    ctx.lineJoin = 'round'; ctx.fillStyle = INK; for (const q of Q) { quad(q, 3 * s); ctx.fill(); }
    for (const q of Q) { quad(q, 0.35 * s); const on = (q.r + q.c) % 2; ctx.fillStyle = fl ? '#ffffff' : on ? (q.sh > 1 ? MT.lt : q.sh < -1 ? MT.dk : MT.mg) : (q.sh > 1 ? MT.ltb : MT.bk); ctx.fill(); }
    // its collar
    ctx.strokeStyle = INK; ctx.lineWidth = 8 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(P[0][0][0], P[0][0][1]); ctx.lineTo(P[0][C][0], P[0][C][1]); ctx.stroke(); ctx.strokeStyle = fl ? '#ffffff' : MT.hi; ctx.lineWidth = 4 * s; ctx.stroke();
  }
  /** the default cube. Three faces of it, whichever way it's turned, and a couple of its squares that won't stay on */
  function mtCube(ctx, pup, J, Z) {
    const fl = pup.flash > 0, t = T(pup), n = 4;
    inHead(ctx, J, (s) => {
      const A = 11.8 * s, yw = Z.yaw, pt = 0.36 + 0.06 * Math.sin(t * 1.7), cy = Math.cos(yw), sy = Math.sin(yw), cp = Math.cos(pt), sp = Math.sin(pt);
      // (x forward, y up, z toward us)
      const pr = (x, y, z) => { const D = z * cy - x * sy; return [(x * cy + z * sy) * A, (y * cp - D * sp) * A]; };
      const face = [['r', (u, v, o) => pr(-1 - o, v, u), MT.dk, MT.dkb], ['t', (u, v, o) => pr(u, 1 + o, -v), MT.lt, MT.ltb], ['f', (u, v, o) => pr(u, v, 1 + o), MT.mg, MT.bk]];
      const path = (F, u0, v0, u1, v1, o) => { ctx.beginPath(); [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].forEach(([u, v], i) => { const q = F(u, v, o || 0); ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1]); }); ctx.closePath(); };
      ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 5.6 * s; for (const [, F] of face) { path(F, -1, -1, 1, 1); ctx.stroke(); } ctx.strokeStyle = fl ? '#ffffff' : MT.hi; ctx.lineWidth = 2.6 * s; for (const [, F] of face) { path(F, -1, -1, 1, 1); ctx.stroke(); }
      const w = 2 / n, off = [];
      face.forEach(([id, F, a, b], k) => { path(F, -1, -1, 1, 1); ctx.fillStyle = fl ? '#ffffff' : b; ctx.fill(); if (fl) return; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const sd = i * 5 + j * 13 + k * 31, ph = (t * 0.34 + Math.abs(mrnd(sd, 2))) % 1, out = id !== 'f' && Math.abs(mrnd(sd, 8)) > 0.62 && ph < 0.4 ? Math.sin(ph / 0.4 * Math.PI) : 0, col = (i + j) % 2 ? a : b; if (out > 0.02) { off.push([F, i, j, out * (0.5 + 0.5 * Z.hot + 0.25), col]); path(F, -1 + i * w, -1 + j * w, -1 + (i + 1) * w, -1 + (j + 1) * w); ctx.fillStyle = '#ffffff'; ctx.fill(); } else if ((i + j) % 2) { path(F, -1 + i * w, -1 + j * w, -1 + (i + 1) * w, -1 + (j + 1) * w); ctx.fillStyle = a; ctx.fill(); } } });
      for (const [F, i, j, o, col] of off) { path(F, -1 + i * w, -1 + j * w, -1 + (i + 1) * w, -1 + (j + 1) * w, o); ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); }
      // the eyes are the only thing on him that did load
      const F = face[2][1], bl = (t % 3.7) < 0.1, hurt = fl, eye = (u) => { const y0 = bl ? -0.08 : -0.42, y1 = bl ? 0.1 : 0.48; path(F, u - 0.1, y0 - 0.12, u + 0.42, y1 + 0.12, 0.02); ctx.fillStyle = INK; ctx.fill(); path(F, u, y0, u + 0.32, y1, 0.02); ctx.fillStyle = hurt ? INK : '#ffffff'; ctx.fill(); }; eye(-0.12); eye(0.5);
    });
  }
  const MTL = { E: ['1111', '1000', '1110', '1000', '1111'], R: ['1110', '1001', '1110', '1010', '1001'], O: ['0110', '1001', '1001', '1001', '0110'], 4: ['1001', '1001', '1111', '0001', '0001'], 0: ['0110', '1001', '1001', '1001', '0110'] };
  /** the letters going round him. front: the half of them that's on our side */
  function mtRing(ctx, pup, J, Z, front) {
    const s = J.s, t = T(pup), cx = U2.lerp(J.neck.x, J.hip.x, 0.62), cy = U2.lerp(J.neck.y, J.hip.y, 0.62), Rx = (43 + 13 * Z.hot) * s, Ry = 10 * s, L = [];
    [['ERROR', 0], ['404', Math.PI + 0.35]].forEach(([w, a0]) => { for (let i = 0; i < w.length; i++) { const a = Z.a + a0 - i * 0.4; L.push([w[i], Math.cos(a), Math.sin(a), i]); } });
    L.filter((q) => (q[2] > 0) === front && Math.abs(q[2]) > 0.16).sort((a, b) => a[2] - b[2]).forEach(([c, x, z, i]) => {
      const k = 0.8 + 0.3 * z, u = 2.75 * s * k, G = MTL[c], sq = Math.max(0.35, Math.abs(z) * 0.75 + 0.25), X = cx + x * Rx, Y = cy + z * Ry + Math.sin(t * 3 + i) * 1.4 * s, cells = []; G.forEach((row, j) => { for (let m = 0; m < 4; m++) if (row[m] === '1') cells.push([X + (m - 2) * u * sq, Y + (j - 2.5) * u, j + m]); });
      const dep = -x * 3.4 * s * k, W = u * sq + 0.35; ctx.fillStyle = INK; for (const [a, b] of cells) ctx.fillRect(Math.min(a, a + dep) - 1.5 * s, b - 1.5 * s, W + Math.abs(dep) + 3 * s, u + 4.6 * s);
      ctx.fillStyle = pup.flash > 0 ? '#ffffff' : front ? MT.dk : '#4a0a3f'; for (const [a, b] of cells) ctx.fillRect(Math.min(a, a + dep), b + 1.4 * s, W + Math.abs(dep), u + 0.35);
      for (const [a, b] of cells) { ctx.fillStyle = pup.flash > 0 || front ? '#ffffff' : MT.dk; ctx.fillRect(a, b, W, u + 0.35); }
    });
  }
  D.null = () => ({
    skinName: 'MISSING TEXTURE',
    fx: ['90,0,80', '255,31,214', '255,190,245'], fxFilter: null,
    style: { color: MT.mg, colorBack: MT.dk, glowRGB: '255,31,214', width: 7.6, rim: MT.hi, rimW: 2, outline: 1.8 },
    colors: { main: '#c4149f', light: '#ffd1f6', dark: '#1c1b1f' },
    // everything he puts on the screen is missing too (tex: null-art.js draws it in squares)
    NK: Object.assign({}, SL.NullArt.PAL, { tex: (ctx, q, k) => (k === 1 ? mtPat(ctx, '#6d0a5c', MT.dkb, q) : k === 2 ? mtPat(ctx, MT.mg, '#ffe0f8', q) : mtPat(ctx, MT.mg, MT.bk, q)), cy: '255,31,214', mg: '28,16,26', lit: '#ffd1f6', body: MT.mg, shade: MT.dk, hole: '#17101a', dash: '#ffb8f2', win: '#ffe6fa', bar: '#17101a', bar2: '#9c0f83', btn: '#ff9df0', x: MT.mg, warn: '#ffffff', desk: MT.mg, desk2: MT.bk, line: 'rgba(255,255,255,0.35)', task: '#ffb8f2' }),
    decor: {
      back(ctx, pup, J, alpha) { const Z = mtState(pup, J); ctx.globalAlpha = alpha; mtFloor(ctx, pup, J); mtRing(ctx, pup, J, Z, false); mtCloak(ctx, pup, J, Z); },
      mid(ctx, pup, J, alpha) { if (pup.flash > 0) return; ctx.globalAlpha = alpha; mtLimb(ctx, pup, J, [J.sh, J.eB, J.hB], true); mtLimb(ctx, pup, J, [J.hip, J.kB, J.fB], true); },
      hair(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; if (!(pup.flash > 0)) mtLimb(ctx, pup, J, [J.neck, J.hip, J.kF, J.fF]); mtCube(ctx, pup, J, mtState(pup, J)); },
      front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; if (!(pup.flash > 0)) mtLimb(ctx, pup, J, [J.sh, J.eF, J.hF]); mtRing(ctx, pup, J, mtState(pup, J), true); },
    },
  });

  // =====================================================================
  // ZEPHRA — SKYKITE: dressed like one of her own kites, red and yellow, with a diamond kite strapped to her back, its
  // tail of bows streaming behind, and a leather flying cap. Same goggles, scarf and fans
  // =====================================================================
  D.zephra = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'SKYKITE',
      fx: ['150,30,20', '240,80,50', '255,220,110'],
      style: { color: '#e8463a', colorBack: '#bf3227', glowRGB: def.style.glowRGB, width: 6.0, parts: { armF: '#f2c230', armB: '#d6a51c', legF: '#e8463a', legB: '#bf3227', torso: '#e8463a', head: '#e8463a' } },
      colors: { main: '#e8463a', light: '#fff1c2', dark: '#5a1a12' },
      decor: {
        back(ctx, pup, J, alpha) {
          if (o.back) o.back(ctx, pup, J, alpha);
          ctx.globalAlpha = alpha;
          const s = J.s, f = J.facing, t = T(pup);
          const cx = U2.lerp(J.neck.x, J.hip.x, 0.35) - f * 10 * s, cy = U2.lerp(J.neck.y, J.hip.y, 0.35) - 6 * s;
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(-f * 0.25);
          shape(ctx, [0, -26 * s, 15 * s, -4 * s, 0, 24 * s, -15 * s, -4 * s], '#f2c230', 2 * s);
          ctx.fillStyle = '#e8463a'; poly(ctx, [0, -26 * s, 15 * s, -4 * s, 0, -4 * s]); ctx.fill(); poly(ctx, [0, 24 * s, -15 * s, -4 * s, 0, -4 * s]); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(0, -26 * s); ctx.lineTo(0, 24 * s); ctx.moveTo(-15 * s, -4 * s); ctx.lineTo(15 * s, -4 * s); ctx.stroke();
          ctx.restore();
          // the tail and its bows
          let px = cx - f * 2 * s, py = cy + 24 * s;
          ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s;
          ctx.beginPath(); ctx.moveTo(px, py);
          const pts = [];
          for (let i = 1; i <= 5; i++) { const x = px - f * i * 9 * s, y = py + i * 3 * s + Math.sin(t * 5 - i) * 4 * s; ctx.lineTo(x, y); pts.push([x, y]); }
          ctx.stroke();
          pts.forEach(([x, y], i) => { ctx.fillStyle = i % 2 ? '#f2c230' : '#3a7fd6'; poly(ctx, [x - 3 * s, y - 2.4 * s, x + 3 * s, y + 2.4 * s, x + 3 * s, y - 2.4 * s, x - 3 * s, y + 2.4 * s]); ctx.fill(); ctx.stroke(); });
        },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          inHead(ctx, J, (s) => {
            // the flying cap and its ear flap
            ctx.beginPath(); ctx.arc(0, 0.5 * s, 12 * s, -0.1, Math.PI + 0.5); ctx.lineTo(-6 * s, -6 * s); ctx.lineTo(-2 * s, -1 * s); ctx.closePath();
            ctx.fillStyle = '#7a4f2a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
            shape(ctx, [-6 * s, 1 * s, -1 * s, 1 * s, -2 * s, -9 * s, -6 * s, -9 * s], '#8f6238', 1.4 * s);
            ctx.strokeStyle = '#d9b879'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.arc(0, 0.5 * s, 9.5 * s, 0.5, 2.4); ctx.stroke();
          });
          if (o.hair) o.hair(ctx, pup, J, alpha);
        },
        weapon: o.weapon,
        front: o.front,
      },
    };
  };

  // =====================================================================
  // SUMI — SCHOLAR: a white calligrapher's robe spattered with ink, a black sash, and a tall black scholar's hat with
  // wings at the back. Same brush
  // =====================================================================
  function splats(ctx, a, b, J, seed) {
    along(ctx, a, b, J, (len, s) => {
      ctx.fillStyle = INK;
      for (let i = 0; i < 3; i++) {
        const k = ((seed * 37 + i * 53) % 100) / 100, x = len * (0.15 + k * 0.7), y = (((seed + i) * 29) % 7 - 3) * 0.8 * s, r = (1 + ((seed + i * 3) % 3) * 0.5) * s;
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
    });
  }
  D.sumi = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'SCHOLAR',
      fx: ['30,28,36', '120,110,130', '245,240,230'],
      fxFilter: 'grayscale(1) contrast(1.2)',
      style: { color: '#f4f0e6', colorBack: '#d9d3c4', glowRGB: def.style.glowRGB, width: 6.4 },
      colors: { main: def.colors.main, light: '#ffffff', dark: '#22202c' },
      decor: {
        mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; splats(ctx, J.sh, J.eB, J, 1); splats(ctx, J.eB, J.hB, J, 2); splats(ctx, J.kB, J.fB, J, 3); },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          splats(ctx, J.hip, J.kF, J, 4); splats(ctx, J.kF, J.fF, J, 5);
          along(ctx, J.neck, J.hip, J, (l, s) => {
            ctx.fillStyle = INK; ctx.fillRect(l * 0.7, -3.6 * s, l * 0.12, 7.2 * s);
            ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s; ctx.beginPath(); ctx.moveTo(0, -3 * s); ctx.lineTo(l * 0.6, 3 * s); ctx.stroke();
          });
          splats(ctx, J.neck, J.hip, J, 6);
          inHead(ctx, J, (s) => {
            shape(ctx, [-9 * s, 6 * s, 9 * s, 6 * s, 8 * s, 19 * s, -8 * s, 19 * s], '#1f1d24', 1.6 * s);
            shape(ctx, [-8 * s, 13 * s, -21 * s, 16 * s, -21 * s, 12 * s, -8 * s, 10 * s], '#1f1d24', 1.4 * s);
            ctx.fillStyle = '#3a3742'; ctx.fillRect(-9 * s, 6 * s, 18 * s, 3 * s);
            ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(6 * s, 1.5 * s, 1.5 * s, 0.9 * s, 0, 0, TAU); ctx.fill();
          });
        },
        weapon: o.weapon,
        front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; splats(ctx, J.sh, J.eF, J, 7); splats(ctx, J.eF, J.hF, J, 8); if (o.front) o.front(ctx, pup, J, alpha); },
      },
    };
  };

  const skin = (o) => o;

  // ---------------- props for the later skins ----------------
  /** n things circling the body like ORBIT's moon: draw(x, y, i, a, s) for the half (front or back) asked for */
  function circling(ctx, J, pup, front, n, spd, rx, ry, dy, draw) {
    const t = T(pup), s = J.s;
    const cx = (J.neck.x + J.hip.x) / 2, cy = (J.neck.y + J.hip.y) / 2 + (dy || 0) * s;
    for (let i = 0; i < n; i++) {
      const a = t * spd + i * TAU / n;
      if ((Math.sin(a) > 0) !== front) continue;
      draw(cx + Math.cos(a) * rx * s, cy + Math.sin(a) * ry * s, i, a, s);
    }
  }
  /** a cape from the shoulders, streaming out behind them */
  function cape(ctx, pup, J, fill, lining, len, w) {
    const f = J.facing || 1, s = J.s, t = T(pup), sw = Math.sin(t * 2.4) * 4 * s, L = (len || 58) * s, W = (w || 24) * s;
    const nx = J.neck.x, ny = J.neck.y;
    ctx.save(); ctx.lineJoin = 'round';
    const outline = (k) => {
      ctx.beginPath();
      ctx.moveTo(nx + f * 3 * s, ny - 1 * s);
      ctx.quadraticCurveTo(nx - f * (W * 0.6 * k), ny + L * 0.45, nx - f * (W * k + sw), ny + L * k);
      ctx.lineTo(nx - f * (W * 0.45 * k + sw * 0.5), ny + L * k - 6 * s);
      ctx.lineTo(nx - f * 2 * s, ny + L * 0.9 * k);
      ctx.quadraticCurveTo(nx - f * 3 * s, ny + L * 0.4, nx - f * 5 * s, ny);
      ctx.closePath();
    };
    outline(1); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2 * s; ctx.stroke();
    if (lining) { outline(0.82); ctx.fillStyle = lining; ctx.fill(); }
    ctx.restore();
  }
  function star(ctx, x, y, r, fill, rot) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = (rot || 0) - Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function gemAt(ctx, x, y, r, fill, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    shape(ctx, [0, -r, r * 0.8, 0, 0, r, -r * 0.8, 0], fill, Math.max(0.8, r * 0.25));
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.moveTo(0, -r * 0.7); ctx.lineTo(r * 0.35, -r * 0.1); ctx.lineTo(0, -r * 0.2); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function card(ctx, x, y, s, rot, face) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#f4f4f8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s;
    ctx.fillRect(-3.6 * s, -5 * s, 7.2 * s, 10 * s); ctx.strokeRect(-3.6 * s, -5 * s, 7.2 * s, 10 * s);
    ctx.fillStyle = '#1a1920'; ctx.beginPath(); ctx.moveTo(0, -3 * s); ctx.bezierCurveTo(3.5 * s, 0, 2 * s, 2.2 * s, 0, 1 * s); ctx.bezierCurveTo(-2 * s, 2.2 * s, -3.5 * s, 0, 0, -3 * s); ctx.fill();
    ctx.fillRect(-0.5 * s, 0.5 * s, 1 * s, 2.4 * s);
    ctx.restore();
  }

  // CHROMA — DAPPER: drawn as a live pixel-art sprite. The body is painted small on an offscreen canvas,
  // snapped to a fixed palette, outlined in black with an olive drop-shadow, and blown back up with hard edges
  const PIX = (() => {
    const PAL = [[0, 0, 0], [255, 255, 255], [254, 229, 2], [255, 240, 111], [115, 106, 60], [111, 166, 38], [223, 115, 50], [113, 88, 68], [86, 66, 50]];
    const HEX = PAL.map((c) => 'rgb(' + c + ')');
    const [BLK, WHT, HAIR, SKIN, OLIVE, GREEN, ORANGE, BROWN, BROWN2] = HEX;
    // the head, drawn by hand in sprite pixels (c across, r down; the face is centred on c 11, r 15):
    // a tall quiff sweeping up and back into a flicked tip, a spike off the back, a side lock at the front,
    // a round face with closed eyes, olive brows, a dot of a nose and a small smile
    const HAIR_P = [[3, -0.3], [5.6, 1.5], [5.5, 2], [9.8, 2], [13.6, 2.8], [14.6, 3.8], [15.6, 4.8], [16.6, 5.8], [16.6, 8.6], [17.6, 9.4], [17.6, 12.6], [16.6, 13.2], [15.2, 12.8], [14, 10.6], [12.6, 9.8], [7, 9.8], [6, 10.6], [5, 11.4], [4.6, 12.6], [3.4, 11.6], [2.6, 10.2], [1.4, 9.2], [1.1, 6.5], [0.7, 4], [2.4, 5.4], [3.7, 5.8], [4.1, 3.4], [4.3, 2.2]];
    const FACE_P = [[5, 10], [7, 9], [15, 9], [17, 11], [17, 15], [16, 18], [14, 20.2], [8, 20.6], [6, 19], [5, 16]];
    // [c0, r0, c1, r1, palette index, inside the hair?]
    const MARKS = [[6, 9.6, 12, 9.6, 4, 1], [12.6, 7, 13.4, 8.6, 4, 1], [2.2, 7, 2.2, 8.6, 4, 1], [10.5, 3.4, 13.5, 4.2, 4, 1], [5.4, 4.5, 6, 6.5, 4, 1],
      [5.6, 11, 5.6, 19, 4, 0], [14.6, 14, 15, 17.5, 4, 0], [7.5, 20, 11, 20, 4, 0], [6.6, 11.6, 8.4, 11.6, 4, 0], [10.6, 11.6, 12.4, 11.6, 4, 0],
      [7, 13.5, 8.6, 13.5, 0, 0], [10, 13.5, 11.6, 13.5, 0, 0], [12.5, 14.6, 12.5, 14.6, 0, 0], [11.6, 18.4, 11.6, 18.4, 0, 0], [8.4, 19.4, 10.8, 19.4, 0, 0]];
    function inPoly(P, x, y) { let o = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) o = !o; } return o; }
    function segD(x, y, m) { const dx = m[2] - m[0], dy = m[3] - m[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((x - m[0]) * dx + (y - m[1]) * dy) / L2)) : 0; return Math.hypot(x - m[0] - dx * t, y - m[1] - dy * t); }
    /** which palette colour the head has at sprite point (c, r), or -1 */
    function headAt(c, r) {
      const hair = inPoly(HAIR_P, c, r), face = inPoly(FACE_P, c, r);
      if (!hair && !face) return -1;
      for (const m of MARKS) if ((m[5] ? hair : face && !hair) && segD(c, r, m) < 0.55) return m[4];
      return hair ? 2 : 3;
    }
    let cv = null, cx2 = null;
    function paint(g, J, P) {
      const s = J.s;
      const line = (pts, w, col) => {
        g.lineCap = 'round'; g.lineJoin = 'round';
        g.strokeStyle = BLK; g.lineWidth = w + P * 2; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); g.stroke();
        g.strokeStyle = col; g.lineWidth = w; g.stroke();
      };
      const poly = (pts, col) => { g.fillStyle = col; g.strokeStyle = BLK; g.lineWidth = P * 1.1; g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); g.stroke(); };
      const shoe = (k, kn) => { const f = J.facing; g.fillStyle = BLK; g.beginPath(); g.ellipse(J[k].x + f * 3.5 * s, J[k].y - 2 * s, 7.5 * s, 3.8 * s, 0, 0, TAU); g.fill(); };
      // back leg and arm
      line([J.hip, J.kB, J.fB], 7.5 * s, BROWN2); shoe('fB');
      line([J.sh, J.eB, J.hB], 6.5 * s, WHT);
      g.fillStyle = SKIN; g.beginPath(); g.arc(J.hB.x, J.hB.y, 3.4 * s, 0, TAU); g.fill();
      // front leg, then the torso: white shirt, orange waistcoat panel, green tie with a gold pin
      line([J.hip, J.kF, J.fF], 7.5 * s, BROWN); shoe('fF');
      line([J.neck, J.hip], 12 * s, WHT);
      const ux = J.hip.x - J.neck.x, uy = J.hip.y - J.neck.y, L = Math.hypot(ux, uy) || 1, nx = -uy / L, ny = ux / L;
      const fs = (nx * J.fw.x + ny * J.fw.y) > 0 ? 1 : -1;
      const at = (k, w) => [J.neck.x + ux * k + nx * w * s * fs, J.neck.y + uy * k + ny * w * s * fs];
      poly([at(0.15, 0.5), at(0.15, 6.5), at(1.02, 6.5), at(1.02, 0.5)], ORANGE);
      poly([at(0.04, -0.8), at(0.04, -4.2), at(0.62, -4.8), at(0.72, -2.5), at(0.62, -0.2)], GREEN);
      g.fillStyle = HAIR; const pin = at(0.38, -2.6); g.fillRect(pin[0] - 1.6 * s, pin[1] - 1.6 * s, 3.2 * s, 3.2 * s);
      line([J.neck, { x: J.neck.x + J.up.x * 5 * s, y: J.neck.y + J.up.y * 5 * s }], 5 * s, SKIN);
      // head, painted in the head's frame (u = one sprite pixel, mirrored so the quiff flicks forward), then
      // snapped to the palette with the rest of him
      g.save(); g.transform(J.fw.x, J.fw.y, J.up.x, J.up.y, J.head.x, J.head.y);
      const u = 1.75 * s, X = (c) => (11 - c) * u, Y = (r) => (15 - r) * u;
      const shp = (pts, col) => { g.fillStyle = col; g.strokeStyle = BLK; g.lineWidth = P * 1.1; g.lineJoin = 'miter'; g.beginPath(); pts.forEach(([c, r], i) => (i ? g.lineTo(X(c), Y(r)) : g.moveTo(X(c), Y(r)))); g.closePath(); g.fill(); g.stroke(); };
      const ln = (m, w) => { g.strokeStyle = HEX[m[4]]; g.lineWidth = (w || 1) * u; g.lineCap = 'square'; g.beginPath(); g.moveTo(X(m[0]), Y(m[1])); g.lineTo(X(m[2]), Y(m[3])); g.stroke(); };
      shp(FACE_P, SKIN);
      for (const m of MARKS) if (!m[5]) ln(m);
      shp(HAIR_P, HAIR);
      for (const m of MARKS) if (m[5]) ln(m);
      g.restore();
      // the front arm last: white sleeve, yellow hand
      line([J.sh, J.eF, J.hF], 6.5 * s, WHT);
      g.fillStyle = SKIN; g.beginPath(); g.arc(J.hF.x, J.hF.y, 3.4 * s, 0, TAU); g.fill();
    }
    function sprite(ctx, pup, J, alpha) {
      const s = J.s, P = 1.6 * s, f = J.facing;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const k of ['head', 'neck', 'hip', 'sh', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB']) { const q = J[k]; x0 = Math.min(x0, q.x); y0 = Math.min(y0, q.y); x1 = Math.max(x1, q.x); y1 = Math.max(y1, q.y); }
      x0 -= 44 * s; y0 -= 44 * s; x1 += 44 * s; y1 += 14 * s;
      x0 = Math.floor(x0 / P) * P; y0 = Math.floor(y0 / P) * P;
      const W = Math.ceil((x1 - x0) / P), Hh = Math.ceil((y1 - y0) / P);
      if (W <= 0 || Hh <= 0 || W > 400 || Hh > 400) return;
      if (!cv) { cv = document.createElement('canvas'); cx2 = cv.getContext('2d', { willReadFrequently: true }); }
      if (cv.width < W + 2 || cv.height < Hh + 2) { cv.width = Math.max(cv.width, W + 2); cv.height = Math.max(cv.height, Hh + 2); }
      const g = cx2;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(1 / P, 0, 0, 1 / P, -x0 / P, -y0 / P);
      paint(g, J, P);
      // snap every pixel to the palette, then add the black outline and the olive shadow
      const img = g.getImageData(0, 0, W, Hh), d = img.data, n = W * Hh, A = new Uint8Array(n), C = new Uint8Array(n);
      const white = pup.flash > 0;
      for (let i = 0; i < n; i++) {
        if (d[i * 4 + 3] < 110) continue;
        A[i] = 1;
        let best = 0, bd = 1e9;
        const r = d[i * 4], gg = d[i * 4 + 1], b = d[i * 4 + 2];
        for (let k = 0; k < PAL.length; k++) { const c = PAL[k], dd = (c[0] - r) ** 2 + (c[1] - gg) ** 2 + (c[2] - b) ** 2 + (k === 5 || k === 6 ? 5000 : 0); if (dd < bd) { bd = dd; best = k; } }
        C[i] = best;
      }
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        if (A[i]) { const c = white && C[i] !== 0 ? PAL[1] : PAL[C[i]]; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; continue; }
        const nb = (xx, yy) => xx >= 0 && yy >= 0 && xx < W && yy < Hh && A[yy * W + xx];
        let c = null;
        if (nb(x - 1, y) || nb(x + 1, y) || nb(x, y - 1) || nb(x, y + 1)) c = PAL[0];
        else if (nb(x - 1 * f, y - 1) || nb(x - 2 * f, y - 1)) c = PAL[4];
        if (c) { d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; } else d[o + 3] = 0;
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.putImageData(img, 0, 0);
      ctx.save(); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cv, 0, 0, W, Hh, x0, y0, W * P, Hh * P);
      ctx.restore();
    }
    return { sprite };
  })();
  D.chroma = (def) => {
    const CK = SL.ChromaKit, base = def.decor;
    return skin({
      skinName: 'DAPPER',
      style: Object.assign({}, def.style, { color: '#ffffff', colorBack: '#d9d4c8', glowRGB: '255,227,26', rim: null, bodyless: true }),
      colors: { main: '#e4782c', light: '#fff6d6', dark: '#3a2a18' },
      decor: {
        back(ctx, pup, J, alpha) { if (base.back) base.back(ctx, pup, J, alpha); pup.style.rim = null; },
        weapon(ctx, pup, J, alpha) { PIX.sprite(ctx, pup, J, alpha); if (base.weapon) base.weapon(ctx, pup, J, alpha); },
        // the spectrum ring still floats over him, clear of the hair
        front(ctx, pup, J, alpha) {
          const s = J.s, t = pup.t || 0, fx = pup.fx, lit = fx.spec === undefined ? 7 : fx.spec, full = fx.full || 0;
          const hx = J.head.x + J.up.x * 30 * s, hy = J.head.y + J.up.y * 30 * s, spin = t * (1.2 + full * 5);
          ctx.save(); ctx.globalAlpha = alpha;
          for (let i = 0; i < 7; i++) {
            const a = spin + i / 7 * TAU, x = hx + Math.cos(a) * 12 * s, y = hy + Math.sin(a) * 3.6 * s, on = i < lit;
            ctx.fillStyle = on ? CK.RAIN_HEX[i] : 'rgba(200,200,215,0.55)'; ctx.strokeStyle = 'rgba(28,27,31,0.7)'; ctx.lineWidth = 1 * s;
            ctx.beginPath(); ctx.arc(x, y, (on ? 2.4 : 1.6) * s * (1 + full * 0.25), 0, TAU); ctx.fill(); if (on) ctx.stroke();
          }
          ctx.restore();
        },
      },
    });
  };

  // =====================================================================
  // GLYPH — FULL RENDER: the other half of ASCII art. Not lines any more but a solid body, lit from one side and shaded
  // with the characters themselves, from the thinnest (.) to the fullest (@), with a doughnut turning over their head
  // =====================================================================
  const RAMP = ' .,:;=+*o#%@', RN = RAMP.length;
  /** the colour of each step of the ramp, from the shadow side to the light */
  const LIT = ['#33206e', '#4a2796', '#6a2fb4', '#9336c0', '#c03fbb', '#e24fa6', '#f5698c', '#ff8a72', '#ffab62', '#ffcc66', '#ffe898', '#fffbe2'];
  const LITR = ['#0b2a4a', '#0d3d68', '#105a8c', '#127bb0', '#169ccb', '#22bde0', '#41d8ec', '#70eaf2', '#9ff5f3', '#c6fbf3', '#e4fff8', '#ffffff'];
  const CELL_W = 3.7, CELL_H = 5.1, TILE = 32, TALL = Math.round(TILE * CELL_H / CELL_W);
  /** what's behind each character: the same colour, a few steps further into the shade */
  const under = (cols, i) => cols[Math.max(0, Math.round(i * 0.8 - 1.2))];
  /** every character of the ramp in every colour, drawn once and stamped from then on */
  const SHEETS = new Map();
  function sheet(cols, key) {
    let c = SHEETS.get(key);
    if (c) return c;
    c = document.createElement('canvas'); c.width = TILE * RN; c.height = TALL;
    const x = c.getContext('2d'); x.font = '900 46px "Courier New", Consolas, "Liberation Mono", "DejaVu Sans Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 2.4;
    for (let i = 0; i < RN; i++) {
      x.save(); x.beginPath(); x.rect(i * TILE, 0, TILE, TALL); x.clip();
      x.fillStyle = under(cols, i); x.fillRect(i * TILE, 0, TILE, TALL);
      x.fillStyle = x.strokeStyle = cols[Math.min(RN - 1, i + 2)]; const y = TALL * (RAMP[i] === '*' ? 0.62 : 0.5);
      x.fillText(RAMP[i], TILE * (i + 0.5), y); x.strokeText(RAMP[i], TILE * (i + 0.5), y); x.restore();
    }
    SHEETS.set(key, c);
    return c;
  }
  function solid(ctx, pup, J, alpha, fx) {
    const s = J.s, cw = CELL_W * s, ch = CELL_H * s, t = T(pup), hot = pup.flash > 0, cols = fx.root ? LITR : LIT, sh = sheet(hot ? LIT.map(() => '#ffffff') : cols, hot ? 'w' : fx.root ? 'r' : 'n');
    // the lamp goes slowly round them, always from above
    const la = Math.sin(t * 0.8) * 1.15, lx = Math.sin(la) * 0.72, ly = -0.55, lz = Math.sqrt(Math.max(0.05, 1 - lx * lx - ly * ly));
    const P = (n, a, b, r1, r2, dim) => ({ a: J[a], b: J[b], r1: r1 * s, r2: r2 * s, dim });
    const parts = [
      P(0, 'sh', 'eB', 4.6, 4.2, 0.62), P(0, 'eB', 'hB', 4.2, 5.2, 0.62), P(0, 'hip', 'kB', 5.4, 4.8, 0.62), P(0, 'kB', 'fB', 4.8, 5.4, 0.62),
      P(0, 'neck', 'hip', 6.6, 5.6, 1), P(0, 'hip', 'kF', 5.6, 5, 1), P(0, 'kF', 'fF', 5, 5.6, 1), P(0, 'sh', 'eF', 4.8, 4.4, 1), P(0, 'eF', 'hF', 4.4, 5.8, 1),
      { a: J.head, b: J.head, r1: 13 * s, r2: 13 * s, dim: 1, head: 1 },
    ];
    let lo = Infinity, hi = -Infinity;
    for (const p of parts) { lo = Math.min(lo, p.a.y - p.r1, p.b.y - p.r2); hi = Math.max(hi, p.a.y + p.r1, p.b.y + p.r2); }
    ctx.save();
    ctx.globalAlpha = alpha;
    // booting up: they're printed from the top
    if (fx.reveal !== undefined && fx.reveal < 1) { ctx.beginPath(); ctx.rect(J.hip.x - 300 * s, lo - 60 * s, 600 * s, 60 * s + (hi - lo) * fx.reveal); ctx.clip(); }
    // the shape they fill, dark, with an ink edge: the characters sit on this
    const hull = (p, e, c) => { ctx.strokeStyle = ctx.fillStyle = c; ctx.lineCap = 'round'; ctx.beginPath(); if (p.head) { ctx.arc(p.a.x, p.a.y, p.r1 + e, 0, TAU); ctx.fill(); } else { ctx.lineWidth = (p.r1 + p.r2) + e * 2; ctx.moveTo(p.a.x, p.a.y); ctx.lineTo(p.b.x, p.b.y); ctx.stroke(); } };
    const night = hot ? '#ffd9ef' : cols[1];
    scarf(ctx, pup, J, s, cols, night, t);
    const grid = new Map(), put = (i, j, l) => grid.set(i * 8192 + j, l);
    for (const group of [parts.slice(0, 4), parts.slice(4, 7), parts.slice(7, 9), parts.slice(9)]) {
      for (const p of group) hull(p, 2.2 * s, INK);
      for (const p of group) hull(p, 0, night);
      for (const p of group) {
        const dx = p.b.x - p.a.x, dy = p.b.y - p.a.y, L2 = dx * dx + dy * dy, R = Math.max(p.r1, p.r2);
        for (let i = Math.floor((Math.min(p.a.x, p.b.x) - R) / cw); i <= (Math.max(p.a.x, p.b.x) + R) / cw; i++) for (let j = Math.floor((Math.min(p.a.y, p.b.y) - R) / ch); j <= (Math.max(p.a.y, p.b.y) + R) / ch; j++) {
          const x = (i + 0.5) * cw, y = (j + 0.5) * ch, k = L2 ? Math.max(0, Math.min(1, ((x - p.a.x) * dx + (y - p.a.y) * dy) / L2)) : 0, r = p.r1 + (p.r2 - p.r1) * k;
          const nx = (x - p.a.x - dx * k) / r, ny = (y - p.a.y - dy * k) / r, d = nx * nx + ny * ny;
          if (d > 1) continue;
          const nz = Math.sqrt(1 - d), lam = Math.max(0, nx * lx + ny * ly + nz * lz);
          put(i, j, (0.1 + 0.68 * lam + 0.32 * Math.pow(lam, 9)) * p.dim);
        }
      }
    }
    const tick = Math.floor(t * 9), gl = fx.glitch || 0;
    const stamp = (i, j, l) => {
      let n = Math.max(1, Math.min(RN - 1, Math.floor(l * RN)));
      if (gl && Math.abs(Math.sin(i * 127.1 + j * 311.7 + tick * 74.7) * 43758.5453) % 1 < gl) n = RN - 1 - n || 1;
      ctx.drawImage(sh, n * TILE + 0.5, 0.5, TILE - 1, TALL - 1, i * cw, j * ch, cw * 1.04, ch * 1.04);
    };
    for (const [k, l] of grid) { const j = ((k % 8192) + 8192 + 4096) % 8192 - 4096; stamp((k - j) / 8192, j, l); }
    // the face: two cursors for eyes, wide, shut or crossed out like the emoticon would have them
    const f = fx.face || 'o_o', dir = J.facing || 1, hx = J.head.x + dir * 3.4 * s, hy = J.head.y + 0.5 * s;
    ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 ' + (13 * s).toFixed(1) + 'px "Courier New", Consolas, "Liberation Mono", monospace';
    for (const e of [-1, 1]) {
      const c = f[e < 0 ? 0 : 2], x = hx + e * 4.6 * s;
      if (c === 'o' || c === '0' || c === 'O' || c === '.') { const h = c === '.' ? 4 : c === 'O' ? 10 : 8; ctx.fillStyle = INK; ctx.fillRect(x - 3.1 * s, hy - (h / 2 + 1.3) * s, 6.2 * s, (h + 2.6) * s); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1.8 * s, hy - h / 2 * s, 3.6 * s, h * s); }
      else { ctx.strokeStyle = INK; ctx.lineWidth = 4 * s; ctx.strokeText(c, x, hy); ctx.fillStyle = '#ffffff'; ctx.fillText(c, x, hy); }
    }
    donut(ctx, J.head.x - dir * 1.5 * s, J.head.y - 27 * s + Math.sin(t * 2.2) * 1.6 * s, s, t, sh, night);
    ctx.restore();
  }
  /** the doughnut every ASCII renderer starts with, turning over their head like a crown */
  function donut(ctx, x0, y0, s, t, sh, night) {
    const cw = CELL_W * 0.62 * s, ch = CELL_H * 0.62 * s, A = 0.45 + Math.sin(t * 1.1) * 0.4, B = t * 1.5, cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B), Z = new Map();
    for (let v = 0; v < 56; v++) {
      const cv = Math.cos(v / 56 * TAU), sv = Math.sin(v / 56 * TAU);
      for (let u = 0; u < 14; u++) {
        const cu = Math.cos(u / 14 * TAU), su = Math.sin(u / 14 * TAU), q = 11 + 3.9 * cu;
        // round the ring, tipped forward by A, then rolled by B
        const X = q * cv, Y = q * sv * cA - 3.9 * su * sA, D = q * sv * sA + 3.9 * su * cA, px = X * Math.cos(sB * 0.5) - Y * Math.sin(sB * 0.5), py = X * Math.sin(sB * 0.5) + Y * Math.cos(sB * 0.5);
        const ny = cu * sv * cA - su * sA, nz = cu * sv * sA + su * cA, nx = cu * cv, l = Math.max(0, nx * 0.45 * cB - ny * 0.6 + nz * 0.6);
        const i = Math.round(px * s / cw), j = Math.round(py * s / ch), k = i * 64 + j, w = Z.get(k);
        if (!w || w.D < D) Z.set(k, { i, j, D, l });
      }
    }
    for (const [e, c] of [[1.9 * s, INK], [0, night]]) { ctx.fillStyle = c; for (const w of Z.values()) ctx.fillRect(x0 + (w.i - 0.5) * cw - e, y0 + (w.j - 0.5) * ch - e, cw + e * 2 + 0.3, ch + e * 2 + 0.3); }
    for (const w of Z.values()) { const n = Math.max(2, Math.min(RN - 1, Math.floor((0.16 + 0.86 * w.l) * RN))); ctx.drawImage(sh, n * TILE + 0.5, 0.5, TILE - 1, TALL - 1, x0 + (w.i - 0.5) * cw, y0 + (w.j - 0.5) * ch, cw * 1.04, ch * 1.04); }
  }
  /** a scarf with a line of text running down it */
  const YARN = 'hello world! ';
  function scarf(ctx, pup, J, s, cols, night, t) {
    const dir = J.facing || 1, G = pup.fx, dt = Math.min(0.1, Math.max(0, t - (G.scT || 0))); G.scT = t;
    if (G.scX === undefined || Math.abs(J.neck.x - G.scX) > 220 * s) { G.scX = J.neck.x; G.scY = J.neck.y; }
    G.scX += (J.neck.x - G.scX) * Math.min(1, dt * 7); G.scY += (J.neck.y - G.scY) * Math.min(1, dt * 7);
    const vx = Math.max(-46, Math.min(46, (G.scX - J.neck.x) / s)), vy = Math.max(-34, Math.min(34, (G.scY - J.neck.y) / s)), N = 11, pts = [];
    for (let i = 0; i <= N; i++) { const k = i / N; pts.push([J.neck.x + (-dir * (4 + 34 * k) + vx * k) * s, J.neck.y + (1 + 15 * k * k + vy * k + Math.sin(t * 5 - i * 0.75) * 4.2 * k) * s]); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, c] of [[13.4, INK], [9.4, cols[3]]]) { ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); }
    ctx.font = '900 ' + (9 * s).toFixed(1) + 'px "Courier New", Consolas, "Liberation Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // the text reads left to right whichever way it's blowing
    const off = Math.floor(t * 6), flip = pts[N][0] < pts[0][0];
    for (let i = 1; i <= N; i++) { const q = flip ? N - i : i, a = pts[i]; ctx.fillStyle = cols[8 + Math.round((1 - i / N) * 3)]; ctx.fillText(YARN[(q + off) % YARN.length], a[0], a[1]); }
  }
  D.glyph = (def) => skin({
    skinName: 'FULL RENDER',
    style: Object.assign({}, def.style, {
      color: '#e24fa6', colorBack: '#6a2fb4', glowRGB: '255,138,114',
      glyph: { col: '#ff8fb0', dim: '#9336c0', rgb: '255,122,150', root: '#70eaf2', rootD: '#127bb0', rootRGB: '112,234,242', solid },
    }),
    colors: { main: '#b0359c', light: '#ffe3ee', dark: '#1a1040' },
    fx: ['74,39,150', '255,122,150', '255,204,102'],
    fxFilter: null,
  });

  // =====================================================================
  // TECHMASTER — LEGACY (earned by winning a HARD tournament as him): the old him, before the remote and the
  // vaporwave. A body of pure neon purple light, a hollow ring of a head with a dark visor and one white eye,
  // an antenna, a hologram screen of notes floating behind him, a little floating square, and an orb of light
  // in his hand where the remote would be
  // =====================================================================
  const LG = { body: '#bd4dff', back: '#a93fee', core: '#de96ff', glow: '190,70,255', dark: '#22102f' };
  /** the stick lines of a part of the body (world space) */
  function lgPath(ctx, J, which) {
    ctx.beginPath();
    if (which === 'back') {
      ctx.moveTo(J.sh.x, J.sh.y); ctx.lineTo(J.eB.x, J.eB.y); ctx.lineTo(J.hB.x, J.hB.y);
      ctx.moveTo(J.hip.x, J.hip.y); ctx.lineTo(J.kB.x, J.kB.y); ctx.lineTo(J.fB.x, J.fB.y);
    } else if (which === 'mid') {
      ctx.moveTo(J.neck.x, J.neck.y); ctx.lineTo(J.hip.x, J.hip.y); ctx.lineTo(J.kF.x, J.kF.y); ctx.lineTo(J.fF.x, J.fF.y);
    } else if (which === 'arm') {
      ctx.moveTo(J.sh.x, J.sh.y); ctx.lineTo(J.eF.x, J.eF.y); ctx.lineTo(J.hF.x, J.hF.y);
    } else {
      lgPath(ctx, J, 'back'); ctx.moveTo(J.neck.x, J.neck.y); ctx.lineTo(J.hip.x, J.hip.y); ctx.lineTo(J.kF.x, J.kF.y); ctx.lineTo(J.fF.x, J.fF.y);
      ctx.moveTo(J.sh.x, J.sh.y); ctx.lineTo(J.eF.x, J.eF.y); ctx.lineTo(J.hF.x, J.hF.y);
    }
  }
  /** a neon outline: soft wide glow, then the line, then a hot core */
  function lgNeon(ctx, draw, w, a, s) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [ww, al] of [[w + 13 * s, 0.07], [w + 8 * s, 0.12], [w + 4 * s, 0.2]]) { ctx.globalAlpha = a * al; ctx.strokeStyle = 'rgb(' + LG.glow + ')'; ctx.lineWidth = ww; draw(); ctx.stroke(); }
    ctx.globalAlpha = a; ctx.strokeStyle = LG.body; ctx.lineWidth = w; draw(); ctx.stroke();
    ctx.strokeStyle = LG.core; ctx.lineWidth = Math.max(1, w * 0.36); draw(); ctx.stroke();
  }
  /** the hot core down the middle of the body's own lines */
  function lgCore(ctx, pup, J, alpha, which) {
    if (pup.flash > 0) return;
    ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = LG.core; ctx.lineWidth = pup.style.width * J.s * 0.26;
    lgPath(ctx, J, which); ctx.stroke();
    if (which === 'mid') {
      // the head ring's core, and the little white light on his chest
      const R = SL.SK.head * J.s - pup.style.hollow * J.s / 2;
      ctx.lineWidth = Math.max(1, pup.style.hollow * J.s * 0.3);
      ctx.beginPath(); ctx.arc(J.head.x, J.head.y, R, 0, TAU); ctx.stroke();
      const x = J.neck.x + (J.hip.x - J.neck.x) * 0.62, y = J.neck.y + (J.hip.y - J.neck.y) * 0.62;
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x, y, 3.4 * J.s, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 1.9 * J.s, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
  /** a hologram screen of notes, floating behind his head */
  function lgPanel(ctx, pup, J, alpha) {
    const s = J.s, R = SL.SK.head * s, f = J.facing, t = T(pup), bob = Math.sin(t * 1.6) * 1.6 * s;
    const cx = J.head.x - f * R * 2.75, cy = J.head.y + R * 1.05 + bob, w = R * 1.75, h = R * 2.5;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = alpha * 0.16; ctx.fillStyle = 'rgb(' + LG.glow + ')'; ctx.fillRect(-w / 2, -h / 2, w, h);
    lgNeon(ctx, () => { ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); }, 1.6 * s, alpha * 0.95, s * 0.5);
    // lines of text, typing themselves out
    const rows = 4;
    for (let i = 0; i < rows; i++) {
      const y = -h / 2 + h * (0.2 + i * 0.2), full = i === 3 ? 0.62 : 0.42, k = U2.clamp(((t * 0.7 + i * 0.13) % 1.6) * 2 - i * 0.12, 0.15, 1);
      const x0 = -w / 2 + w * 0.17, x1 = x0 + w * full * k;
      lgNeon(ctx, () => { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); }, 1.5 * s, alpha * 0.9, s * 0.35);
    }
    ctx.restore();
  }
  /** a little square floating out in front of him, turning slowly */
  function lgSquare(ctx, pup, J, alpha) {
    const s = J.s, R = SL.SK.head * s, f = J.facing, t = T(pup);
    const cx = J.head.x + f * R * 2.85, cy = J.head.y + Math.sin(t * 2.1 + 1) * 2.4 * s, a = 0.12 * f + Math.sin(t * 0.9) * 0.18, h = R * 0.36;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(a);
    ctx.globalAlpha = alpha * 0.14; ctx.fillStyle = 'rgb(' + LG.glow + ')'; ctx.fillRect(-h, -h, h * 2, h * 2);
    lgNeon(ctx, () => { ctx.beginPath(); ctx.rect(-h, -h, h * 2, h * 2); }, 1.6 * s, alpha, s * 0.45);
    ctx.restore();
  }
  /** an orb of light in his front hand (it flares when a move goes off) */
  function lgOrb(ctx, pup, J, alpha) {
    const s = J.s, h = J.hF, lit = Math.min(1, (pup.fx.lit || 0) + (pup.fx.glitch || 0) * 0.5), t = T(pup);
    const r = (5.2 + 0.6 * Math.sin(t * 6) + lit * 3) * s;
    ctx.save(); ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, r * 2.6);
    g.addColorStop(0, 'rgba(255,240,255,0.95)'); g.addColorStop(0.25, 'rgba(236,140,255,0.8)'); g.addColorStop(0.6, 'rgba(' + LG.glow + ',0.28)'); g.addColorStop(1, 'rgba(' + LG.glow + ',0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h.x, h.y, r * 2.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(h.x, h.y, r * 0.48, 0, TAU); ctx.fill();
    ctx.restore();
  }
  /** the visor (dark glass, a neon rim, one white eye) and the antenna */
  function lgHead(ctx, pup, J, alpha) {
    const flash = pup.flash > 0, eg = pup.eyeGlow || 1;
    ctx.save(); ctx.globalAlpha = alpha;
    inHead(ctx, J, (s) => {
      const R = SL.SK.head * s;
      // the antenna, up and back off the top of the ring, a ball of light on the end
      const a0 = Math.PI / 2 + 0.62, bx = Math.cos(a0) * R, by = Math.sin(a0) * R, tx = Math.cos(a0 - 0.12) * R * 1.95, ty = Math.sin(a0 - 0.12) * R * 1.95;
      lgNeon(ctx, () => { ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); }, 1.9 * s, alpha, s * 0.5);
      ctx.globalAlpha = alpha * 0.25; ctx.fillStyle = 'rgb(' + LG.glow + ')'; ctx.beginPath(); ctx.arc(tx, ty, R * 0.5, 0, TAU); ctx.fill();
      ctx.globalAlpha = alpha; ctx.fillStyle = flash ? '#ffffff' : LG.body; ctx.beginPath(); ctx.arc(tx, ty, R * 0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = LG.core; ctx.beginPath(); ctx.arc(tx, ty, R * 0.14, 0, TAU); ctx.fill();
      // the visor: a dark rounded bar across the front of the ring
      const x0 = -R * 0.1, x1 = R * 1.12, y0 = -R * 0.4, y1 = R * 0.3, rr = (y1 - y0) / 2;
      const bar = () => { ctx.beginPath(); ctx.moveTo(x0 + rr, y0); ctx.lineTo(x1 - rr, y0); ctx.arc(x1 - rr, (y0 + y1) / 2, rr, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x0 + rr, y1); ctx.arc(x0 + rr, (y0 + y1) / 2, rr, Math.PI / 2, Math.PI * 1.5); ctx.closePath(); };
      ctx.fillStyle = LG.dark; bar(); ctx.fill();
      ctx.strokeStyle = LG.body; ctx.lineWidth = 1.2 * s; bar(); ctx.stroke();
      ctx.globalAlpha = alpha * 0.2; ctx.strokeStyle = 'rgb(' + LG.glow + ')'; ctx.lineWidth = 3.6 * s; bar(); ctx.stroke();
      // one eye: a short white dash, brighter when the ultimate is ready
      ctx.globalAlpha = alpha;
      const ey = (y0 + y1) / 2, ex0 = R * 0.38, ex1 = R * (eg > 1 ? 0.86 : 0.76);
      ctx.lineCap = 'round';
      if (eg > 1) { ctx.globalAlpha = alpha * 0.4; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.6 * s; ctx.beginPath(); ctx.moveTo(ex0, ey); ctx.lineTo(ex1, ey); ctx.stroke(); ctx.globalAlpha = alpha; }
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.1 * s; ctx.beginPath(); ctx.moveTo(ex0, ey); ctx.lineTo(ex1, ey); ctx.stroke();
    });
    ctx.restore();
  }
  SL.Skins.extra.techmaster = [{
    key: 'legacy', name: 'LEGACY', hard: true,
    design: (def) => {
      const TK = SL.TechKit;
      return {
        skinName: 'LEGACY',
        fx: ['70,14,110', '196,92,255', '246,214,255'],
        style: Object.assign({}, def.style, { color: LG.body, colorBack: LG.back, glowRGB: LG.glow, width: 6.4, hollow: 3.9, outline: 0, rim: null }),
        colors: { main: '#b34cf5', light: '#f2dcff', dark: '#2a0f45' },
        decor: {
          back(ctx, pup, J, alpha) {
            if (TK && TK.aberr) { ctx.save(); TK.aberr(ctx, pup, J, alpha); ctx.restore(); }
            ctx.save();
            lgPanel(ctx, pup, J, alpha);
            // the glow the whole body throws off, under the lines
            const s = J.s, w = pup.style.width * s;
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            for (const [ww, al] of [[w + 18 * s, 0.07], [w + 11 * s, 0.12], [w + 5 * s, 0.22]]) {
              ctx.globalAlpha = alpha * al; ctx.strokeStyle = 'rgb(' + LG.glow + ')'; ctx.lineWidth = ww;
              lgPath(ctx, J, 'all'); ctx.stroke();
              ctx.beginPath(); ctx.arc(J.head.x, J.head.y, SL.SK.head * s - 1.6 * s, 0, TAU); ctx.stroke();
            }
            ctx.restore();
          },
          mid(ctx, pup, J, alpha) { lgCore(ctx, pup, J, alpha, 'back'); },
          hair(ctx, pup, J, alpha) { lgCore(ctx, pup, J, alpha, 'mid'); lgHead(ctx, pup, J, alpha); },
          front(ctx, pup, J, alpha) { lgCore(ctx, pup, J, alpha, 'arm'); lgOrb(ctx, pup, J, alpha); lgSquare(ctx, pup, J, alpha); },
        },
      };
    },
  }];

  // MIXUP — DOUBLE FEATURE: the man in the projection booth. A wine-red tailcoat, white gloves, and for a head
  // an old film projector: its two reels, side by side with the film crossed between them, are his ∞. The lens
  // throws a beam wherever he looks, a tail of film runs out behind him, and everything of his that was black and
  // white (static, bars, drawings, noise) comes up red velvet, brass and lamplight (all read from def.MXC)
  {
    const BRASS = '#d9a441', LAMP = '#ffe9b0', WINE = '#6b1830', WINED = '#431020', CREAM = '#f8ecd0';
    /** a strip of film laid along a chain of points */
    const film = (ctx, L, w, s, off) => {
      ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
      const go = () => { ctx.beginPath(); L.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); };
      go(); ctx.strokeStyle = INK; ctx.lineWidth = (w + 3) * s; ctx.stroke(); ctx.strokeStyle = '#2b1712'; ctx.lineWidth = w * s; ctx.stroke();
      ctx.strokeStyle = LAMP; ctx.lineWidth = (w - 5) * s; ctx.setLineDash([7 * s, 2.2 * s]); ctx.lineDashOffset = off; ctx.stroke(); ctx.setLineDash([]);
    };
    const reel = (ctx, x, y, r, a, s) => {
      ctx.save(); ctx.translate(x, y); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r + 1.3 * s, 0, TAU); ctx.fill();
      ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.fillStyle = '#2b1712'; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0, TAU); ctx.fill();
      ctx.rotate(a); ctx.strokeStyle = BRASS; ctx.lineWidth = 2 * s; ctx.beginPath(); for (let i = 0; i < 3; i++) { const q = i / 3 * TAU; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(q) * r * 0.86, Math.sin(q) * r * 0.86); } ctx.stroke();
      ctx.fillStyle = LAMP; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, TAU); ctx.fill(); ctx.restore();
    };
    D.mixup = (def) => skin({
      skinName: 'DOUBLE FEATURE',
      style: Object.assign({}, def.style, { color: WINE, colorBack: WINED, rim: BRASS, rimW: 1.2, parts: { armF: WINE, armB: WINED, legF: '#241a20', legB: '#171015', torso: WINE, head: '#3a2320' } }),
      colors: { main: '#7a1c34', light: '#ffe2a0', dark: '#2a0f18' },
      MXC: { face: LAMP, glow: '#ffdf9a', glowRGB: '255,223,154', haze: '#3a1020', fill: '#ffc94d', ink: '#2a0f18', bar: '#5e1228', curtain: '#8a2440', paper: '#f6e7c4', pix: ['#ffdf9a', '#6b1830', '#2a0f18', '#fff6de'], noise: ['58,22,20', '255,232,186'], lift: 53 },
      scarf: { n: 11, seg: 7.5, w: 8, c1: '#2b1712', c2: '#2b1712', lift: 0.75 },
      fx: ['90,24,36', '255,206,120', '255,246,220'],
      fxFilter: null,
      decor: {
        back(ctx, pup, J, alpha) {
          const s = J.s, t = T(pup), f = J.facing;
          def.decor.back(ctx, pup, J, alpha);
          ctx.save(); ctx.globalAlpha = alpha;
          // the beam out of the lens
          inHead(ctx, J, () => {
            const L = 120 * s, g = ctx.createLinearGradient(16 * s, 0, L, 0), fl = 0.34 + 0.05 * Math.sin(t * 31); g.addColorStop(0, 'rgba(255,226,150,' + fl + ')'); g.addColorStop(1, 'rgba(255,226,150,0)');
            ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(16 * s, 3 * s); ctx.lineTo(L, 34 * s); ctx.lineTo(L, -34 * s); ctx.lineTo(16 * s, -3 * s); ctx.closePath(); ctx.fill();
          });
          ctx.globalAlpha = alpha;
          if (pup.scarf && pup.scarf.pts.length > 2) film(ctx, pup.scarf.pts, 11, s, t * 24);
          // coat tails
          for (const k of [0, 1]) {
            const sw = Math.sin(t * 4 + k) * 3 * s, x = J.hip.x, y = J.hip.y, b = -f;
            shape(ctx, [x + b * -2 * s, y - 7 * s, x + b * 5 * s, y - 7 * s, x + b * (17 + k * 5) * s + sw, y + (27 - k * 4) * s, x + b * (11 + k * 3) * s + sw, y + (21 - k * 2) * s, x + b * (4 + k * 3) * s + sw * 0.6, y + 25 * s], k ? WINE : WINED, 1.8 * s);
          }
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s;
          ctx.restore();
        },
        hair(ctx, pup, J, alpha) {
          const t = T(pup), hot = pup.flash > 0;
          ctx.globalAlpha = alpha;
          // the glove on his far hand
          ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * J.s; ctx.beginPath(); ctx.arc(J.hB.x, J.hB.y, 5 * J.s, 0, TAU); ctx.fill(); ctx.stroke();
          inHead(ctx, J, (s) => {
            // two reels, and the film crossed between them
            const y = 21 * s, x = 10 * s, spin = t * 3.2;
            shape(ctx, [-3 * s, 8 * s, 3 * s, 8 * s, 2 * s, 22 * s, -2 * s, 22 * s], BRASS, 1.4 * s);
            reel(ctx, -x, y, 9 * s, spin, s); reel(ctx, x, y, 9 * s, -spin, s);
            ctx.save(); ctx.translate(0, y); ctx.lineCap = 'round'; SL.MixKit.infPath(ctx, 21.5 * s, 0, TAU, 1.42); ctx.strokeStyle = INK; ctx.lineWidth = 4.4 * s; ctx.stroke(); ctx.strokeStyle = hot ? '#fff' : LAMP; ctx.lineWidth = 2.3 * s; ctx.stroke(); ctx.strokeStyle = '#2b1712'; ctx.lineWidth = 0.9 * s; ctx.setLineDash([2 * s, 3 * s]); ctx.lineDashOffset = -t * 30 * s; ctx.stroke(); ctx.restore();
            // the lens
            shape(ctx, [9 * s, 4.6 * s, 14 * s, 4.6 * s, 14 * s, 6 * s, 18 * s, 6 * s, 18 * s, -6 * s, 14 * s, -6 * s, 14 * s, -4.6 * s, 9 * s, -4.6 * s], BRASS, 1.6 * s);
            ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.ellipse(18.4 * s, 0, 2.6 * s, 5.2 * s, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s; ctx.stroke();
            // the housing, with his face lit up in the side of it
            const bx = (x0, y0, w, h, r) => { ctx.beginPath(); ctx.moveTo(x0 + r, y0); ctx.arcTo(x0 + w, y0, x0 + w, y0 + h, r); ctx.arcTo(x0 + w, y0 + h, x0, y0 + h, r); ctx.arcTo(x0, y0 + h, x0, y0, r); ctx.arcTo(x0, y0, x0 + w, y0, r); ctx.closePath(); };
            bx(-13 * s, -11.5 * s, 24 * s, 23 * s, 4 * s); ctx.fillStyle = hot ? '#fff' : WINE; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * s; ctx.stroke();
            bx(-11.2 * s, -8.2 * s, 20.4 * s, 16.4 * s, 3 * s); ctx.fillStyle = hot ? '#fff' : '#1c0d10'; ctx.fill(); ctx.strokeStyle = BRASS; ctx.lineWidth = 1.5 * s; ctx.stroke();
            if (!hot) {
              ctx.save(); ctx.translate(-1 * s, 0); ctx.lineCap = 'round'; const I = SL.MixKit, w = 8 * s; ctx.strokeStyle = LAMP; ctx.globalAlpha = alpha * 0.3; ctx.lineWidth = 5 * s; I.infPath(ctx, w, 0, TAU, 1.2); ctx.stroke(); ctx.globalAlpha = alpha; ctx.lineWidth = 2.1 * s; ctx.stroke();
              const a = -t * 3.4; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(I.LX(a, w), I.LY(a, w) * 1.2, 1.8 * s, 0, TAU); ctx.fill(); ctx.restore();
            }
            // vents, and a crank
            ctx.strokeStyle = BRASS; ctx.lineWidth = 1.3 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-13 * s, -2 * s); ctx.lineTo(-17 * s, -2 * s); ctx.lineTo(-17 * s + Math.cos(spin) * 4 * s, -2 * s + Math.sin(spin) * 4 * s); ctx.stroke();
          });
        },
        weapon(ctx, pup, J, alpha) {
          // shirt front, buttons, bow tie
          const s = J.s, a = J.neck, b = J.hip, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = J.facing * uy, py = -J.facing * ux, at = (u, v) => [a.x + ux * u * s + px * v * s, a.y + uy * u * s + py * v * s];
          ctx.globalAlpha = alpha;
          shape(ctx, [...at(2, -1.5), ...at(2, 5.4), ...at(20, 3.6), ...at(24, 1)], CREAM, 1.4 * s);
          ctx.fillStyle = INK; for (const u of [10, 15]) { const q = at(u, 2.6); ctx.beginPath(); ctx.arc(q[0], q[1], 1 * s, 0, TAU); ctx.fill(); }
          shape(ctx, [...at(0.6, -4), ...at(6.4, -4), ...at(3.5, 0.6), ...at(6.4, 7), ...at(0.6, 7), ...at(3.5, 1.4)], '#1c0d10', 1.2 * s);
        },
        front(ctx, pup, J, alpha) {
          const s = J.s, k = 0.72, cx = U2.lerp(J.eF.x, J.hF.x, k), cy = U2.lerp(J.eF.y, J.hF.y, k);
          ctx.globalAlpha = alpha; ctx.lineCap = 'butt'; ctx.strokeStyle = BRASS; ctx.lineWidth = 7 * s; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(U2.lerp(cx, J.hF.x, 0.35), U2.lerp(cy, J.hF.y, 0.35)); ctx.stroke();
          ctx.fillStyle = CREAM; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.arc(J.hF.x, J.hF.y, 5.4 * s, 0, TAU); ctx.fill(); ctx.stroke();
        },
      },
    });
  }
  // ...and his first skin, still his: NEGATIVE, the photograph the other way out
  SL.Skins.extra.mixup = [{
    key: 'negative', name: 'NEGATIVE',
    design: (def) => skin({
      skinName: 'NEGATIVE',
      style: Object.assign({}, def.style, { color: '#ededf1', colorBack: '#c9c9d1', glowRGB: '20,20,26', rim: '#0e0e12', rimW: 1.6 }),
      colors: { main: '#e4e4ea', light: '#ffffff', dark: '#0e0e12' },
      MXC: { face: '#0e0e12', glow: '#101014', glowRGB: '20,20,26', haze: '#ffffff', fill: '#0e0e12', ink: '#ffffff', bar: '#f4f4f7', paper: '#33333b', pix: ['#111114', '#ffffff'], noise: null },
      ghostColor: 'rgb(16,16,20)',
      fxFilter: null,
    }),
  }];

  // what the rest of the designs (skin-remakes.js) draw with
  SL.SkinKit = { inHead, along, T, poly, shape, circling, cape, star, gemAt, card, check, vein };
})();
