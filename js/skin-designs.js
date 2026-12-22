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
  // DIMMI — HIGH ROLLER: a white suit with gold trim, black lapels and a red bow tie, shades and a top hat
  // =====================================================================
  D.dimmi = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'HIGH ROLLER',
      fx: ['10,90,50', '40,190,110', '205,255,215'],
      fxFilter: 'hue-rotate(75deg) saturate(1.1)',
      style: { color: '#f3efe6', colorBack: '#d4cec2', glowRGB: def.style.glowRGB, width: 6.2, rim: '#d6a640', rimW: 1.3 },
      colors: { main: '#d8323c', light: '#ffd254', dark: '#5a1218' },
      decor: {
        back: o.back,
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          // lapels and the bow tie
          along(ctx, J.neck, J.hip, J, (len, s) => {
            ctx.fillStyle = INK;
            poly(ctx, [0, -3.4 * s, len * 0.45, 0, 0, 3.4 * s]); ctx.fill();
            ctx.fillStyle = '#d6a640'; ctx.beginPath(); ctx.arc(len * 0.6, 0, 1.3 * s, 0, TAU); ctx.arc(len * 0.75, 0, 1.3 * s, 0, TAU); ctx.fill();
            shape(ctx, [1 * s, 0, 4 * s, -5 * s, 6 * s, 0, 4 * s, 5 * s], '#d8323c', 1.3 * s);
            shape(ctx, [1 * s, 0, -2 * s, -5 * s, -4 * s, 0, -2 * s, 5 * s], '#d8323c', 1.3 * s);
          });
          inHead(ctx, J, (s) => {
            // shades
            ctx.fillStyle = INK;
            ctx.beginPath(); ctx.moveTo(-3 * s, 4 * s); ctx.lineTo(12.5 * s, 3.8 * s); ctx.lineTo(11.5 * s, -0.5 * s); ctx.lineTo(4 * s, -1.2 * s); ctx.lineTo(1 * s, 1.5 * s); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#d6a640'; ctx.lineWidth = 0.9 * s; ctx.beginPath(); ctx.moveTo(5 * s, 2.8 * s); ctx.lineTo(10.5 * s, 2.7 * s); ctx.stroke();
            // the top hat, tipped back a touch
            ctx.save(); ctx.rotate(0.12);
            shape(ctx, [-15 * s, 8 * s, 14 * s, 8 * s, 14 * s, 10.5 * s, -15 * s, 10.5 * s], INK, 1.2 * s);
            shape(ctx, [-9 * s, 10 * s, -8.5 * s, 27 * s, 8.5 * s, 27 * s, 9 * s, 10 * s], '#26232b', 1.8 * s);
            ctx.fillStyle = '#d6a640'; ctx.fillRect(-9 * s, 11 * s, 18 * s, 3.2 * s);
            ctx.fillStyle = '#d8323c'; ctx.fillRect(4 * s, 11 * s, 2.2 * s, 3.2 * s);
            ctx.restore();
          });
        },
        front: o.front,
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

  // =====================================================================
  // REVA — FLANNEL: red-and-black buffalo check from head to foot, a knit beanie with a bobble, ponytail out the back.
  // Same saw
  // =====================================================================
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
  D.reva = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'FLANNEL',
      fx: ['110,15,25', '222,52,62', '255,192,192'],
      style: { color: '#c8283c', colorBack: '#9c1c2d', glowRGB: def.style.glowRGB, width: 6.4 },
      colors: { main: '#c8283c', light: '#ffd0d6', dark: '#3b0d14' },
      decor: {
        mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; check(ctx, J.sh, J.eB, J); check(ctx, J.eB, J.hB, J); along(ctx, J.hip, J.kB, J, (l, s) => { ctx.fillStyle = '#3a4c6e'; ctx.fillRect(0, -3.4 * s, l * 1.05, 6.8 * s); }); along(ctx, J.kB, J.fB, J, (l, s) => { ctx.fillStyle = '#3a4c6e'; ctx.fillRect(0, -3.4 * s, l * 0.7, 6.8 * s); ctx.fillStyle = '#6b4a2a'; ctx.fillRect(l * 0.7, -3.6 * s, l * 0.35, 7.2 * s); }); },
        hair(ctx, pup, J, alpha) {
          if (o.hair) o.hair(ctx, pup, J, alpha);
          ctx.globalAlpha = alpha;
          check(ctx, J.neck, J.hip, J);
          along(ctx, J.hip, J.kF, J, (l, s) => { ctx.fillStyle = '#3a4c6e'; ctx.fillRect(0, -3.4 * s, l * 1.05, 6.8 * s); });
          along(ctx, J.kF, J.fF, J, (l, s) => { ctx.fillStyle = '#3a4c6e'; ctx.fillRect(0, -3.4 * s, l * 0.7, 6.8 * s); ctx.fillStyle = '#6b4a2a'; ctx.fillRect(l * 0.7, -3.6 * s, l * 0.35, 7.2 * s); });
          inHead(ctx, J, (s) => {
            // the beanie, its ribbed cuff and the bobble
            ctx.beginPath(); ctx.arc(0, 1 * s, 12 * s, -0.05, Math.PI + 0.05); ctx.closePath();
            ctx.fillStyle = '#2f5d3a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
            shape(ctx, [-12.8 * s, -0.5 * s, 12.8 * s, -0.5 * s, 12.6 * s, 4 * s, -12.6 * s, 4 * s], '#3f7a4c', 1.6 * s);
            ctx.strokeStyle = '#2f5d3a'; ctx.lineWidth = 1 * s;
            ctx.beginPath(); for (let x = -11; x < 12; x += 2.5) { ctx.moveTo(x * s, 0.2 * s); ctx.lineTo(x * s, 3.3 * s); } ctx.stroke();
            ctx.fillStyle = '#efe9df'; ctx.beginPath(); ctx.arc(-1 * s, 14.5 * s, 3.6 * s, 0, TAU); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.stroke();
          });
        },
        front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; check(ctx, J.sh, J.eF, J); if (o.front) o.front(ctx, pup, J, alpha); },
      },
    };
  };

  // =====================================================================
  // ROBYN — GREENWOOD: a green tunic with a brown belt, a feathered cap with a long red plume, leather bracers.
  // Same blindfold, quiver and bow
  // =====================================================================
  D.robyn = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'GREENWOOD',
      fx: ['30,80,25', '90,170,60', '215,245,190'],
      fxFilter: null,   // her arrows stay wood
      style: { color: '#3f7d3a', colorBack: '#2f6229', glowRGB: def.style.glowRGB, width: 6.0 },
      colors: { main: '#3f7d3a', light: '#d9efc9', dark: '#1f3f1b' },
      decor: {
        back: o.back,
        mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; along(ctx, J.eB, J.hB, J, (l, s) => shape(ctx, [l * 0.3, -3.8 * s, l * 0.95, -3.2 * s, l * 0.95, 3.2 * s, l * 0.3, 3.8 * s], '#7a4f2a', 1.2 * s)); },
        hair(ctx, pup, J, alpha) {
          if (o.hair) o.hair(ctx, pup, J, alpha);
          ctx.globalAlpha = alpha;
          along(ctx, J.neck, J.hip, J, (l, s) => { shape(ctx, [l * 0.8, -4.6 * s, l * 0.9, -4.6 * s, l * 0.9, 4.6 * s, l * 0.8, 4.6 * s], '#7a4f2a', 1.2 * s); ctx.fillStyle = '#e3b341'; ctx.fillRect(l * 0.81, -1.4 * s, l * 0.08, 2.8 * s); });
          inHead(ctx, J, (s) => {
            // the cap: a peaked felt hat pulled down at the front, and its plume streaming back
            ctx.save(); ctx.rotate(0.15);
            ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s;
            ctx.beginPath(); ctx.moveTo(-6 * s, 10 * s); ctx.quadraticCurveTo(-18 * s, 22 * s, -28 * s, 17 * s); ctx.quadraticCurveTo(-18 * s, 17 * s, -8 * s, 8 * s); ctx.closePath();
            ctx.fillStyle = '#d6283d'; ctx.fill(); ctx.stroke();
            shape(ctx, [-13 * s, 5 * s, 14 * s, 6.5 * s, 6 * s, 9 * s, -2 * s, 18 * s, -10 * s, 10 * s], '#2f6229', 1.8 * s);
            ctx.restore();
          });
        },
        front(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.eF, J.hF, J, (l, s) => shape(ctx, [l * 0.3, -3.8 * s, l * 0.95, -3.2 * s, l * 0.95, 3.2 * s, l * 0.3, 3.8 * s], '#7a4f2a', 1.2 * s));
          if (o.front) o.front(ctx, pup, J, alpha);
        },
      },
    };
  };

  // =====================================================================
  // RINGO — MIME: a black body with a black-and-white striped top, white gloves, white face paint and a beret.
  // Same rings
  // =====================================================================
  function glove(ctx, h, s) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.5 * s; ctx.beginPath(); ctx.arc(h.x, h.y, 4.2 * s, 0, TAU); ctx.fill(); ctx.stroke(); }
  function sleeves(ctx, a, b, J) { along(ctx, a, b, J, (l, s) => { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) ctx.fillRect(l * (0.15 + i * 0.27), -3.3 * s, l * 0.12, 6.6 * s); }); }
  D.ringo = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'MIME',
      fx: ['40,40,46', '150,150,160', '250,250,255'],
      fxFilter: 'grayscale(1) contrast(1.15)',
      style: { color: '#232228', colorBack: '#17161b', glowRGB: def.style.glowRGB, width: 6.0, parts: { armF: '#232228', armB: '#17161b', legF: '#232228', legB: '#17161b', torso: '#232228', head: '#fbf8f2' } },
      colors: { main: '#7d8b23', light: '#ffffff', dark: '#232228' },
      decor: {
        mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; sleeves(ctx, J.sh, J.eB, J); glove(ctx, J.hB, J.s); if (o.mid) o.mid(ctx, pup, J, alpha); },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          along(ctx, J.neck, J.hip, J, (l, s) => { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) ctx.fillRect(l * (0.1 + i * 0.2), -3.3 * s, l * 0.09, 6.6 * s); });
          inHead(ctx, J, (s) => {
            // painted face: black brows and eyes, a tear, red lips
            ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(3 * s, 5.5 * s); ctx.quadraticCurveTo(6 * s, 7.5 * s, 9 * s, 5.5 * s); ctx.stroke();
            ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(6 * s, 2.5 * s, 1.3 * s, 1.8 * s, 0, 0, TAU); ctx.fill();
            poly(ctx, [6 * s, -0.5 * s, 5.2 * s, -2.6 * s, 6.8 * s, -2.6 * s]); ctx.fill();
            ctx.fillStyle = '#d6283d'; ctx.beginPath(); ctx.ellipse(8 * s, -5 * s, 2.2 * s, 1.1 * s, 0, 0, TAU); ctx.fill();
            // beret
            ctx.save(); ctx.rotate(-0.25);
            ctx.beginPath(); ctx.ellipse(-1 * s, 9.5 * s, 12 * s, 4.2 * s, 0, 0, TAU);
            ctx.fillStyle = INK; ctx.fill();
            ctx.strokeStyle = '#3a3940'; ctx.lineWidth = 1 * s; ctx.stroke();
            ctx.fillStyle = INK; ctx.fillRect(-1.6 * s, 12.5 * s, 1.6 * s, 3 * s);
            ctx.restore();
          });
        },
        front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; sleeves(ctx, J.sh, J.eF, J); glove(ctx, J.hF, J.s); if (o.front) o.front(ctx, pup, J, alpha); },
      },
    };
  };

  // =====================================================================
  // GIZ — JESTER: red and gold motley, a three-pointed cap with bells, a ruff, and diamonds down his chest. Same nose,
  // props and glove
  // =====================================================================
  D.giz = (def) => {
    const o = def.decor || {};
    const RD = '#c8283c', YL = '#e3b341';
    return {
      skinName: 'JESTER',
      fx: ['130,20,30', '225,60,60', '255,215,90'],
      fxFilter: 'sepia(0.55) saturate(1.6) hue-rotate(-15deg)',
      style: Object.assign({}, def.style, { parts: { armF: RD, armB: YL, legF: YL, legB: RD, torso: '#2a1f3a', head: def.style.parts ? def.style.parts.head : '#fbf3e6' } }),
      decor: {
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          const t = T(pup);
          along(ctx, J.neck, J.hip, J, (l, s) => {
            for (let i = 0; i < 4; i++) { const x = l * (0.2 + i * 0.2); ctx.fillStyle = i % 2 ? RD : YL; poly(ctx, [x - 3 * s, 0, x, -2.8 * s, x + 3 * s, 0, x, 2.8 * s]); ctx.fill(); }
          });
          inHead(ctx, J, (s) => {
            // the ruff
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.3 * s;
            for (let i = 0; i < 7; i++) { const x = -12 * s + i * 4 * s; ctx.beginPath(); ctx.arc(x, -12.5 * s, 2.8 * s, 0, TAU); ctx.fill(); ctx.stroke(); }
            // the cap and its three points, each with a bell
            const pt = (ex, ey, col, k) => {
              const w = Math.sin(t * 4 + k) * 1.5 * s;
              ctx.beginPath(); ctx.moveTo(-8 * s, 7 * s); ctx.quadraticCurveTo(ex * 0.4, ey * 1.1, ex + w, ey); ctx.quadraticCurveTo(ex * 0.3, ey * 0.7, 8 * s, 7 * s); ctx.closePath();
              ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.stroke();
              ctx.fillStyle = YL; ctx.beginPath(); ctx.arc(ex + w, ey, 2.6 * s, 0, TAU); ctx.fill(); ctx.stroke();
            };
            pt(-19 * s, 13 * s, RD, 0);
            pt(16 * s, 15 * s, YL === '#e3b341' ? '#7b3fb8' : YL, 2);
            pt(-2 * s, 23 * s, YL, 1);
            shape(ctx, [-11 * s, 5 * s, 11 * s, 5 * s, 10.5 * s, 8.5 * s, -10.5 * s, 8.5 * s], '#2a1f3a', 1.4 * s);
          });
          if (o.hair) o.hair(ctx, pup, J, alpha);
        },
        weapon: o.weapon,
        front: o.front,
      },
    };
  };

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
  // NULL — MISSING TEXTURE: what the game draws when it can't find what's meant to be there: magenta and black squares
  // all over, and an ERROR tag where his face should be
  // =====================================================================
  const MAG = '#ff1fd6';
  function checker(ctx, a, b, J, ph) {
    along(ctx, a, b, J, (len, s) => {
      ctx.fillStyle = INK;
      const q = 3.6 * s;
      for (let x = q * 0.4, i = ph; x < len - q * 0.3; x += q, i++) ctx.fillRect(x, i % 2 ? -q : 0, q, q);
    });
  }
  D.null = (def) => {
    const o = def.decor || {};
    return {
      skinName: 'MISSING TEXTURE',
      fx: ['90,0,80', '255,31,214', '255,190,245'],
      style: { color: MAG, colorBack: '#c4149f', glowRGB: '255,31,214', width: 7.2 },
      colors: { main: '#c4149f', light: '#ffd1f6', dark: '#1c1b1f' },
      decor: {
        back: o.back,
        mid(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; checker(ctx, J.sh, J.eB, J, 0); checker(ctx, J.eB, J.hB, J, 1); checker(ctx, J.hip, J.kB, J, 1); checker(ctx, J.kB, J.fB, J, 0); },
        hair(ctx, pup, J, alpha) {
          ctx.globalAlpha = alpha;
          checker(ctx, J.neck, J.hip, J, 0); checker(ctx, J.hip, J.kF, J, 0); checker(ctx, J.kF, J.fF, J, 1);
          inHead(ctx, J, (s) => {
            ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 10.5 * s, 0, TAU); ctx.clip();
            ctx.fillStyle = INK; const q = 5.25 * s;
            ctx.fillRect(-2 * q, 0, q, q); ctx.fillRect(0, 0, q, q); ctx.fillRect(-q, -q, q, q); ctx.fillRect(q, -q, q, q);
            ctx.fillRect(-q, q, q, q); ctx.fillRect(q, q, q, q); ctx.fillRect(-2 * q, -2 * q, q, q); ctx.fillRect(0, -2 * q, q, q);
            ctx.restore();
            // the tag
            const fl = Math.floor(T(pup) * 3) % 4 === 0;
            ctx.save(); ctx.scale(J.facing, -1);
            ctx.fillStyle = fl ? MAG : '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.4 * s;
            ctx.fillRect(-11 * s, -24 * s, 22 * s, 8 * s); ctx.strokeRect(-11 * s, -24 * s, 22 * s, 8 * s);
            ctx.fillStyle = INK; ctx.font = '700 ' + (6.4 * s).toFixed(1) + 'px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('ERROR', 0, -19.8 * s);
            ctx.restore();
          });
        },
        front(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; checker(ctx, J.sh, J.eF, J, 1); checker(ctx, J.eF, J.hF, J, 0); if (o.front) o.front(ctx, pup, J, alpha); },
      },
    };
  };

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

  // ---------------- the rest of the cast: a new body, their own gear redrawn in the skin's colours, and a new piece ----------------
  /** every decor function of o, drawn through a canvas filter (their own gear, recoloured) */
  function tinted(o, filter, extra) {
    const out = {};
    for (const k of ['back', 'mid', 'hair', 'weapon', 'front']) {
      const fn = o && o[k], ex = extra && extra[k];
      if (!fn && !ex) continue;
      out[k] = function (ctx, pup, J, alpha) {
        if (ex && ex.under) ex.under(ctx, pup, J, alpha);
        if (fn) {
          if (filter) { ctx.save(); ctx.filter = filter; fn(ctx, pup, J, alpha); ctx.restore(); } else fn(ctx, pup, J, alpha);
        }
        if (ex) { ctx.globalAlpha = alpha; (ex.over || ex)(ctx, pup, J, alpha); }
      };
    }
    return out;
  }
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
  /** a crown on the head: points, a band, a gem */
  function crown(ctx, J, fill, gem, h) {
    inHead(ctx, J, (s) => {
      const H = (h || 9) * s;
      shape(ctx, [-9.5 * s, 7.5 * s, 9.5 * s, 7.5 * s, 10.5 * s, 8 * s + H, 5 * s, 11 * s + H * 0.3, 0, 9 * s + H * 1.15, -5 * s, 11 * s + H * 0.3, -10.5 * s, 8 * s + H], fill, 1.4 * s);
      ctx.fillStyle = gem; ctx.strokeStyle = INK; ctx.lineWidth = 1 * s;
      ctx.beginPath(); ctx.arc(0, 10.5 * s, 2 * s, 0, TAU); ctx.fill(); ctx.stroke();
      for (const x of [-10.5, 0, 10.5]) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x * s, (x ? 8 : 9) * s + H * (x ? 1 : 1.15), 1.2 * s, 0, TAU); ctx.fill(); }
    });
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

  // SOMNI — TEDDY: a bear onesie. Brown and fuzzy, round ears on the hood, a patch on the tummy
  D.somni = (def) => skin({
    skinName: 'TEDDY', fx: ['120,70,30', '230,160,80', '255,235,190'],
    style: { color: '#9a6b45', colorBack: '#7d5434', glowRGB: '230,160,80', width: 6.8 },
    colors: { main: '#b07a4a', light: '#f6e2c6', dark: '#4a2c14' },
    decor: tinted(def.decor, 'sepia(0.5) hue-rotate(-10deg)', {
      hair(ctx, pup, J) {
        along(ctx, J.neck, J.hip, J, (l, s) => { ctx.fillStyle = '#e8cfa8'; ctx.beginPath(); ctx.ellipse(l * 0.6, 0, l * 0.22, 3.6 * s, 0, 0, TAU); ctx.fill(); });
        inHead(ctx, J, (s) => {
          for (const x of [-7, 5]) { ctx.fillStyle = '#9a6b45'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.arc(x * s, 10 * s, 4.4 * s, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8cfa8'; ctx.beginPath(); ctx.arc(x * s, 10 * s, 2.2 * s, 0, TAU); ctx.fill(); }
        });
      },
    }),
  });

  // HUSH — NOIR: an old detective picture. Grey on grey, a trench coat and a fedora, a little film grain
  D.hush = (def) => skin({
    skinName: 'NOIR', fx: ['40,40,46', '140,140,150', '245,245,250'], fxFilter: 'grayscale(1) contrast(1.2)',
    style: { color: '#4a4a52', colorBack: '#35353c', glowRGB: '200,200,210', width: 6.2 },
    colors: { main: '#4a4a52', light: '#e6e6ea', dark: '#1c1b1f' },
    decor: tinted(def.decor, 'grayscale(1)', {
      back(ctx, pup, J) { const f = J.facing, s = J.s; ribbon(ctx, J.hip.x, J.hip.y - 6 * s, f, T(pup) * 0.4, s, 24 * s, 12 * s, '#8a7f6a', 0, 30 * s); },
      hair(ctx, pup, J) {
        along(ctx, J.neck, J.hip, J, (l, s) => { shape(ctx, [0, -5 * s, l * 1.02, -5.5 * s, l * 1.02, 5.5 * s, 0, 5 * s], '#8a7f6a', 1.4 * s); ctx.fillStyle = INK; ctx.fillRect(l * 0.78, -5 * s, l * 0.06, 10 * s); });
        inHead(ctx, J, (s) => {
          shape(ctx, [-16 * s, 6 * s, 16 * s, 7 * s, 15 * s, 9 * s, -15 * s, 8.5 * s], '#2a2a30', 1.3 * s);
          shape(ctx, [-9 * s, 8 * s, -8 * s, 17 * s, 0, 15 * s, 8 * s, 17 * s, 9 * s, 8.5 * s], '#3a3a42', 1.6 * s);
          ctx.fillStyle = INK; ctx.fillRect(-8.6 * s, 8.6 * s, 17.4 * s, 2.2 * s);
        });
      },
    }),
  });

  // DUKO — SUN AND MOON: one half gold, the other half night blue; a sun on one side of the face and a moon on the other
  D.duko = (def) => skin({
    skinName: 'SUN AND MOON', fx: ['40,50,120', '240,180,60', '255,245,200'], fxFilter: 'hue-rotate(-80deg) saturate(1.2)',
    style: Object.assign({}, def.style, { parts: { armF: '#f0b93a', armB: '#2b3570', legF: '#2b3570', legB: '#f0b93a', torso: '#f0b93a', head: '#f0b93a' } }),
    colors: { main: '#d99a1c', light: '#fff1c2', dark: '#2b3570' },
    decor: tinted(def.decor, 'hue-rotate(-80deg)', {
      hair(ctx, pup, J) {
        inHead(ctx, J, (s) => {
          ctx.save(); ctx.beginPath(); ctx.rect(-12 * s, -12 * s, 12 * s, 24 * s); ctx.clip();
          ctx.fillStyle = '#2b3570'; ctx.beginPath(); ctx.arc(0, 0, 10.5 * s, 0, TAU); ctx.fill(); ctx.restore();
          ctx.fillStyle = '#e8ecff'; ctx.beginPath(); ctx.arc(-5 * s, 3 * s, 3 * s, 0, TAU); ctx.fill();
          ctx.fillStyle = '#2b3570'; ctx.beginPath(); ctx.arc(-4 * s, 4 * s, 2.6 * s, 0, TAU); ctx.fill();
          ctx.strokeStyle = '#b07a10'; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.arc(5 * s, 3 * s, 2.4 * s, 0, TAU); ctx.stroke();
        });
      },
    }),
  });

  // BRAGG — SOLID GOLD: a statue of himself, in gold, with a red sash, a laurel wreath, a medal the size of a plate,
  // and sparkles circling him. Of course
  D.bragg = (def) => skin({
    skinName: 'SOLID GOLD', fx: ['130,85,10', '245,190,50', '255,245,200'],
    style: Object.assign({}, def.style, { color: '#e8b43a', colorBack: '#c9921c', glowRGB: '245,190,50', parts: undefined, rim: '#fff1b0', rimW: 1.1 }),
    colors: { main: '#d99a1c', light: '#fff1c2', dark: '#6b4a10' },
    decor: tinted(def.decor, 'sepia(0.6) saturate(2) hue-rotate(-5deg)', {
      back: { under(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; circling(ctx, J, pup, false, 4, 1.4, 34, 8, -16, (x, y, i, a, s) => star(ctx, x, y, 2.6 * s, '#fff1b0', a)); }, over() {} },
      hair(ctx, pup, J) {
        along(ctx, J.neck, J.hip, J, (l, s) => shape(ctx, [0, -5 * s, l * 0.2, -5 * s, l * 1, 5 * s, l * 0.8, 5 * s], '#c8283c', 1.3 * s));
        // the medal
        const s = J.s, mx = J.neck.x + (J.hip.x - J.neck.x) * 0.35, my = J.neck.y + (J.hip.y - J.neck.y) * 0.35;
        ctx.strokeStyle = '#c8283c'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(J.neck.x - 3 * s, J.neck.y); ctx.lineTo(mx, my); ctx.lineTo(J.neck.x + 3 * s, J.neck.y); ctx.stroke();
        ctx.fillStyle = '#ffd45e'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.arc(mx, my + 2 * s, 4.2 * s, 0, TAU); ctx.fill(); ctx.stroke();
        star(ctx, mx, my + 2 * s, 2.4 * s, '#c9921c', 0);
        inHead(ctx, J, (s2) => {
          ctx.strokeStyle = '#fff6d0'; ctx.lineWidth = 1.6 * s2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(1 * s2, 1 * s2, 7 * s2, 0.5, 1.4); ctx.stroke();
          // laurel wreath
          for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) {
            const a = Math.PI / 2 + sd * (0.5 + i * 0.32), x = Math.cos(a) * 11 * s2, y = Math.sin(a) * 11 * s2 - 1 * s2;
            ctx.save(); ctx.translate(x, y); ctx.rotate(a + sd * 0.9);
            ctx.fillStyle = '#7aa83a'; ctx.strokeStyle = INK; ctx.lineWidth = 0.9 * s2;
            ctx.beginPath(); ctx.ellipse(0, 0, 3.2 * s2, 1.5 * s2, 0, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.restore();
          }
        });
      },
      front(ctx, pup, J) { circling(ctx, J, pup, true, 4, 1.4, 34, 8, -16, (x, y, i, a, s) => star(ctx, x, y, 3 * s, '#ffffff', a)); },
    }),
  });

  // TEMPO — MARBLE: carved from white marble like the best piece on the board, with a black-and-white checked cape
  D.tempo = (def) => skin({
    skinName: 'MARBLE', fx: ['60,60,70', '200,195,185', '255,252,245'], fxFilter: 'grayscale(1) brightness(1.15)',
    style: Object.assign({}, def.style, { color: '#efece6', colorBack: '#d3cfc6', glowRGB: '230,228,220', parts: undefined, rim: '#9a968e', rimW: 1 }),
    colors: { main: '#6b6660', light: '#ffffff', dark: '#1c1b1f' },
    decor: tinted(def.decor, 'grayscale(1) brightness(1.2)', {
      back: {
        under(ctx, pup, J) {
          const f = J.facing, s = J.s, t = T(pup);
          const top = [J.neck.x - f * 2 * s, J.neck.y], w = 30 * s, h = 52 * s, sw = Math.sin(t * 2) * 3 * s;
          ctx.save(); ctx.translate(top[0], top[1]);
          shape(ctx, [0, 0, -f * (8 * s), 0, -f * (w + sw), h, -f * 4 * s, h - 4 * s], '#ffffff', 2 * s);
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-f * 8 * s, 0); ctx.lineTo(-f * (w + sw), h); ctx.lineTo(-f * 4 * s, h - 4 * s); ctx.closePath(); ctx.clip();
          ctx.fillStyle = INK; const q = 7 * s;
          for (let y = 0, r = 0; y < h; y += q, r++) for (let x = 0, c = 0; x < w + 10 * s; x += q, c++) if ((r + c) % 2) ctx.fillRect(-f * x - (f > 0 ? q : 0), y, q, q);
          ctx.restore();
        },
        over() {},
      },
      hair(ctx, pup, J) { along(ctx, J.neck, J.hip, J, (l, s) => { ctx.strokeStyle = '#b9b4ab'; ctx.lineWidth = 0.9 * s; ctx.beginPath(); ctx.moveTo(l * 0.2, -2 * s); ctx.lineTo(l * 0.45, 1.5 * s); ctx.lineTo(l * 0.6, -1 * s); ctx.stroke(); }); },
    }),
  });

  // SUPERIOR — PLATINUM: polished silver from head to toe, a royal purple cape lined in gold, a platinum crown, and the eyes still glow
  D.superior = (def) => skin({
    skinName: 'PLATINUM', fx: ['60,20,110', '170,90,240', '240,220,255'],
    style: { color: '#d9dde6', colorBack: '#b3b9c6', glowRGB: '170,90,240', width: 6.2, rim: '#7f8696', rimW: 1.1 },
    colors: { main: '#8a4fd0', light: '#f0e6ff', dark: '#2a1640' },
    decor: tinted(def.decor, 'hue-rotate(-90deg) saturate(1.1)', {
      back: { under(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; cape(ctx, pup, J, '#6a2fb8', '#e8c14a', 66, 28); }, over() {} },
      hair(ctx, pup, J) {
        along(ctx, J.neck, J.hip, J, (l, s) => { shape(ctx, [l * 0.15, 0, l * 0.3, -4 * s, l * 0.45, 0, l * 0.3, 4 * s], '#8a4fd0', 1.2 * s); ctx.fillStyle = '#ffffff'; ctx.fillRect(l * 0.55, -0.6 * s, l * 0.3, 1.2 * s); });
        crown(ctx, J, '#eef0f6', '#8a4fd0', 8);
      },
      front(ctx, pup, J) { circling(ctx, J, pup, true, 3, 1.6, 26, 5, -10, (x, y, i, a, s) => star(ctx, x, y, 2.6 * s, '#e8c14a', a)); },
    }),
  });

  // NYX — AURORA: deep polar night, a curtain of northern lights rippling up behind him, stars circling, and the blade glowing green
  D.nyx = (def) => skin({
    skinName: 'AURORA', fx: ['20,90,70', '90,240,170', '220,255,240'],
    style: Object.assign({}, def.style, { color: '#0f2a2e', colorBack: '#0a1e22', glowRGB: '90,240,170', rim: '#7dffb0' }),
    colors: { main: '#2fae7a', light: '#d6fff0', dark: '#0f2a2e' },
    decor: tinted(def.decor, 'hue-rotate(-60deg) saturate(1.3)', {
      back: { under(ctx, pup, J, alpha) {
        const t = T(pup), s = J.s, f = J.facing || 1;
        ctx.save(); ctx.lineCap = 'round';
        // ribbons of aurora rising off his back and shoulders
        for (let i = 0; i < 4; i++) {
          const bx = J.neck.x - f * (6 + i * 7) * s, by = J.hip.y - i * 6 * s;
          for (const [col, w, a] of [['90,255,170', 7, 0.28], [i % 2 ? '255,110,210' : '150,255,200', 2.6, 0.85]]) {
            ctx.globalAlpha = alpha * a; ctx.strokeStyle = 'rgb(' + col + ')'; ctx.lineWidth = w * s;
            ctx.beginPath();
            for (let k = 0; k <= 10; k++) { const u = k / 10, x = bx - f * u * 22 * s + Math.sin(t * 2.2 + u * 5 + i) * 5 * s, y = by - u * (70 + i * 8) * s; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
            ctx.stroke();
          }
        }
        ctx.restore(); ctx.globalAlpha = alpha;
        circling(ctx, J, pup, false, 4, 1.2, 32, 7, -18, (x, y, i, a, s2) => star(ctx, x, y, 2 * s2, '#d6fff0', a));
      }, over() {} },
      hair(ctx, pup, J) {
        const t = T(pup);
        along(ctx, J.neck, J.hip, J, (l, s) => {
          ctx.lineCap = 'round';
          for (let i = 0; i < 2; i++) {
            ctx.strokeStyle = i ? 'rgba(255,120,220,0.75)' : 'rgba(125,255,176,0.85)'; ctx.lineWidth = 1.3 * s;
            ctx.beginPath(); for (let k = 0; k <= 8; k++) { const x = l * (0.1 + k * 0.1), y = Math.sin(t * 3 + k * 0.9 + i * 2) * 2.2 * s; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
          }
        });
        // a fur-trimmed hood
        inHead(ctx, J, (s) => {
          ctx.lineWidth = 1.5 * s; ctx.strokeStyle = INK; ctx.fillStyle = '#163a40';
          ctx.beginPath(); ctx.arc(-1 * s, 0, 13 * s, -0.4, Math.PI + 0.9); ctx.arc(1 * s, 0, 10.8 * s, Math.PI + 0.9, -0.4, true); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#e8fff4';
          for (let i = 0; i < 9; i++) { const a = -0.4 + i * 0.22; ctx.beginPath(); ctx.arc(Math.cos(a) * 11.8 * s, Math.sin(a) * 11.8 * s, 1.8 * s, 0, TAU); ctx.fill(); }
        });
      },
      front(ctx, pup, J) { circling(ctx, J, pup, true, 4, 1.2, 32, 7, -18, (x, y, i, a, s) => star(ctx, x, y, 2.4 * s, '#ffffff', a)); },
    }),
  });

  // RUMBLE — RAINCOAT: a bright yellow slicker and a rain hat with a wide back brim. The thunder still comes late
  D.rumble = (def) => skin({
    skinName: 'RAINCOAT', fx: ['20,60,120', '70,150,230', '210,235,255'],
    style: Object.assign({}, def.style, { color: '#f2c230', colorBack: '#d6a51c', glowRGB: '70,150,230' }),
    colors: { main: '#e0a90f', light: '#fff1b0', dark: '#2a3a5a' },
    decor: tinted(def.decor, null, {
      hair(ctx, pup, J) {
        along(ctx, J.neck, J.hip, J, (l, s) => { ctx.fillStyle = INK; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(l * (0.25 + i * 0.22), 1.5 * s, 1.2 * s, 0, TAU); ctx.fill(); } ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(0, -1 * s); ctx.lineTo(l * 0.95, -0.5 * s); ctx.stroke(); });
        inHead(ctx, J, (s) => {
          ctx.beginPath(); ctx.arc(0, 1 * s, 12 * s, -0.1, Math.PI + 0.1); ctx.closePath();
          ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8 * s; ctx.stroke();
          shape(ctx, [-21 * s, -3 * s, -12 * s, 1 * s, 13 * s, 1 * s, 15 * s, 3 * s, -12 * s, 4 * s], '#f2c230', 1.6 * s);
        });
      },
    }),
  });

  // FERN — AUTUMN: the same sprout a season later. Orange and red, an acorn cap, a maple leaf on her chest and leaves falling all round her
  D.fern = (def) => {
    const LEAF = ['#e2552a', '#f0a030', '#c8283c', '#d9862a'];
    const leaf = (ctx, x, y, r, rot, col) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.9, -r * 0.2, 0, r); ctx.quadraticCurveTo(-r * 0.9, -r * 0.2, 0, -r);
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(0.8, r * 0.18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.lineTo(0, r); ctx.stroke();
      ctx.restore();
    };
    const falling = (front) => (ctx, pup, J, alpha) => {
      const t = T(pup), s = J.s, cx = (J.neck.x + J.hip.x) / 2, top = J.head.y - 30 * s;
      ctx.globalAlpha = alpha;
      for (let i = 0; i < 6; i++) {
        if ((i % 2 === 0) !== front) continue;
        const u = ((t * 0.35 + i / 6) % 1), x = cx + Math.sin(i * 2.4) * 30 * s + Math.sin(t * 2 + i) * 8 * s, y = top + u * 120 * s;
        ctx.globalAlpha = alpha * Math.min(1, (1 - u) * 4, u * 6);
        leaf(ctx, x, y, 4 * s, Math.sin(t * 3 + i) * 1.2, LEAF[i % 4]);
      }
      ctx.globalAlpha = alpha;
    };
    return skin({
      skinName: 'AUTUMN', fx: ['120,40,10', '230,120,40', '255,220,150'],
      style: Object.assign({}, def.style, { color: '#d9662a', colorBack: '#b44d1a', glowRGB: '230,120,40' }),
      colors: { main: '#d9662a', light: '#ffe2c6', dark: '#5a2408' },
      decor: tinted(def.decor, 'hue-rotate(-75deg) saturate(1.3)', {
        back: { under: falling(false), over() {} },
        hair(ctx, pup, J) {
          inHead(ctx, J, (s) => {
            ctx.beginPath(); ctx.arc(0, 2 * s, 11.5 * s, 0.25, Math.PI - 0.25); ctx.closePath();
            ctx.fillStyle = '#7a4f2a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.stroke();
            ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 0.9 * s; ctx.beginPath(); for (let x = -8; x < 9; x += 3) { ctx.moveTo(x * s, 5 * s); ctx.lineTo(x * s + 1.5 * s, 9 * s); } ctx.stroke();
            ctx.strokeStyle = INK; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(0, 12.5 * s); ctx.quadraticCurveTo(2 * s, 16 * s, 4 * s, 16.5 * s); ctx.stroke();
          });
          along(ctx, J.neck, J.hip, J, (l, s) => leaf(ctx, l * 0.38, 0, 4.6 * s, 0.3, '#c8283c'));
        },
        front: falling(true),
      }),
    });
  };

  // VESPER — OPERA CAPE: black tails, a white shirt front and bow, and wings lined in crimson velvet
  D.vesper = (def) => skin({
    skinName: 'OPERA CAPE', fx: ['100,10,30', '210,40,70', '255,190,200'],
    style: Object.assign({}, def.style, { color: '#1f1c26', colorBack: '#15131b', glowRGB: '210,40,70', rim: '#d22846', rimW: 1.1 }),
    colors: { main: '#b81f3c', light: '#ffd6de', dark: '#1f1c26' },
    decor: tinted(def.decor, 'hue-rotate(25deg) saturate(1.5)', {
      hair(ctx, pup, J) {
        along(ctx, J.neck, J.hip, J, (l, s) => {
          shape(ctx, [0, -3.4 * s, l * 0.45, -2 * s, l * 0.5, 0, l * 0.45, 2 * s, 0, 3.4 * s], '#f4f0e6', 1.2 * s);
          shape(ctx, [1 * s, 0, 4 * s, -4.5 * s, 6 * s, 0, 4 * s, 4.5 * s], '#d22846', 1.1 * s);
          shape(ctx, [1 * s, 0, -2 * s, -4.5 * s, -4 * s, 0, -2 * s, 4.5 * s], '#d22846', 1.1 * s);
        });
      },
    }),
  });

  // TECHMASTER — GREEN SCREEN: all chroma-key green, covered in tracking markers. Whatever he hijacks, you can't see him
  D.techmaster = (def) => skin({
    skinName: 'GREEN SCREEN', fx: ['10,90,30', '40,220,80', '210,255,220'],
    style: Object.assign({}, def.style, { color: '#28c94a', colorBack: '#1ea83c', glowRGB: '40,220,80' }),
    colors: { main: '#1ea83c', light: '#d8ffe0', dark: '#0a3a14' },
    decor: tinted(def.decor, 'hue-rotate(-150deg) saturate(1.3)', {
      mid(ctx, pup, J) { [[J.eB, J.hB], [J.kB, J.fB]].forEach(([a, b]) => marker(ctx, a, b, J)); },
      hair(ctx, pup, J) { [[J.neck, J.hip], [J.kF, J.fF]].forEach(([a, b]) => marker(ctx, a, b, J)); },
      front(ctx, pup, J) { marker(ctx, J.eF, J.hF, J); },
    }),
  });
  function marker(ctx, a, b, J) {
    along(ctx, a, b, J, (l, s) => {
      const x = l * 0.5, r = 2.6 * s;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, 0, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s; ctx.beginPath(); ctx.moveTo(x - r, -r); ctx.lineTo(x + r, r); ctx.moveTo(x + r, -r); ctx.lineTo(x - r, r); ctx.stroke();
    });
  }

  // SHUTTER — DARKROOM: lit only by the red safelight. Dark body, red glow on the edges, a safelight lamp on her forehead,
  // a roll of film over the shoulder and freshly developed prints pegged up round her
  D.shutter = (def) => skin({
    skinName: 'DARKROOM', fx: ['90,0,10', '220,40,40', '255,170,160'],
    style: Object.assign({}, def.style, { color: '#2a1416', colorBack: '#1d0e10', glowRGB: '220,40,40', rim: '#e23a3a', rimW: 1.2 }),
    colors: { main: '#c8283c', light: '#ffd0d0', dark: '#2a1416' },
    decor: tinted(def.decor, 'sepia(1) saturate(4) hue-rotate(-40deg) brightness(0.85)', {
      back: { under(ctx, pup, J, alpha) {
        ctx.globalAlpha = alpha;
        const s = J.s, c = { x: J.head.x, y: J.head.y }, g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 60 * s);
        g.addColorStop(0, 'rgba(226,58,58,0.35)'); g.addColorStop(1, 'rgba(226,58,58,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, 60 * s, 0, TAU); ctx.fill();
        circling(ctx, J, pup, false, 3, 0.9, 30, 6, -22, (x, y, i, a, s2) => print(ctx, x, y, s2, a));
      }, over() {} },
      hair(ctx, pup, J) {
        along(ctx, J.neck, J.hip, J, (l, s) => {
          ctx.fillStyle = INK; ctx.fillRect(0, -2.6 * s, l * 0.95, 5.2 * s);
          ctx.fillStyle = '#e23a3a'; for (let x = 2 * s; x < l * 0.9; x += 3.2 * s) { ctx.fillRect(x, -2.1 * s, 1.4 * s, 1 * s); ctx.fillRect(x, 1.1 * s, 1.4 * s, 1 * s); }
        });
        inHead(ctx, J, (s) => {
          // strap and the safelight lamp
          ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s; ctx.beginPath(); ctx.arc(0, 0, 10.6 * s, 0.25, 1.6); ctx.stroke();
          shape(ctx, [6 * s, 4 * s, 13 * s, 2.5 * s, 13 * s, 9.5 * s, 6 * s, 8 * s], '#3a1a1c', 1.2 * s);
          ctx.fillStyle = '#ff4a4a'; ctx.beginPath(); ctx.ellipse(13.2 * s, 6 * s, 1.6 * s, 3 * s, 0, 0, TAU); ctx.fill();
          const g = ctx.createLinearGradient(13 * s, 0, 40 * s, 0); g.addColorStop(0, 'rgba(255,60,60,0.45)'); g.addColorStop(1, 'rgba(255,60,60,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(13 * s, 3 * s); ctx.lineTo(40 * s, -6 * s); ctx.lineTo(40 * s, 16 * s); ctx.lineTo(13 * s, 9 * s); ctx.closePath(); ctx.fill();
        });
      },
      front(ctx, pup, J) { circling(ctx, J, pup, true, 3, 0.9, 30, 6, -22, (x, y, i, a, s) => print(ctx, x, y, s, a)); },
    }),
  });
  /** a little print, pegged up to dry */
  function print(ctx, x, y, s, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(a * 2) * 0.25);
    ctx.fillStyle = '#f2e6e0'; ctx.strokeStyle = INK; ctx.lineWidth = 1 * s;
    ctx.fillRect(-4 * s, -3 * s, 8 * s, 7 * s); ctx.strokeRect(-4 * s, -3 * s, 8 * s, 7 * s);
    ctx.fillStyle = '#6a1a1e'; ctx.fillRect(-3 * s, -2 * s, 6 * s, 4.4 * s);
    ctx.fillStyle = '#c8283c'; ctx.beginPath(); ctx.arc(-0.5 * s, 0, 1.3 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a98f6a'; ctx.fillRect(-0.8 * s, -5 * s, 1.6 * s, 3 * s);
    ctx.restore();
  }

  // ASTER — SUPERNOVA: a star at the end of its life, burning hot pink and orange: a blazing corona round her head,
  // the chart lines glowing like embers, and burning fragments flung out in orbit
  D.aster = (def) => skin({
    skinName: 'SUPERNOVA', fx: ['140,30,90', '255,110,160', '255,222,200'],
    style: Object.assign({}, def.style, { color: '#4a1240', colorBack: '#360c2e', glowRGB: '255,110,160', rim: '#ff8ac0' }),
    colors: { main: '#e0508a', light: '#ffe0ec', dark: '#360c2e' },
    decor: tinted(def.decor, 'hue-rotate(110deg) saturate(1.6)', {
      back: { under(ctx, pup, J, alpha) {
        const t = T(pup), s = J.s, hx = J.head.x, hy = J.head.y;
        ctx.save(); ctx.globalAlpha = alpha;
        const g = ctx.createRadialGradient(hx, hy, 6 * s, hx, hy, 34 * s);
        g.addColorStop(0, 'rgba(255,240,200,0.9)'); g.addColorStop(0.4, 'rgba(255,140,80,0.55)'); g.addColorStop(1, 'rgba(255,60,140,0)');
        ctx.fillStyle = g; ctx.beginPath();
        for (let i = 0; i < 24; i++) { const a = t * 0.6 + i * TAU / 24, r = (i % 2 ? 16 : 30 + Math.sin(t * 5 + i * 1.7) * 5) * s; ctx.lineTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r); }
        ctx.closePath(); ctx.fill();
        ctx.restore();
        circling(ctx, J, pup, false, 5, 1.7, 34, 9, -8, (x, y, i, a, s2) => ember(ctx, x, y, s2, i));
      }, over() {} },
      front(ctx, pup, J) { circling(ctx, J, pup, true, 5, 1.7, 34, 9, -8, (x, y, i, a, s) => ember(ctx, x, y, s, i)); },
    }),
  });
  function ember(ctx, x, y, s, i) {
    ctx.fillStyle = i % 2 ? 'rgba(255,110,160,0.4)' : 'rgba(255,170,80,0.4)'; ctx.beginPath(); ctx.arc(x, y, 4.5 * s, 0, TAU); ctx.fill();
    star(ctx, x, y, 3 * s, i % 2 ? '#ff8ac0' : '#ffd080', i);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, 1 * s, 0, TAU); ctx.fill();
  }

  // QUEENIE — QUEEN OF SPADES: the other queen in the deck. Black and silver, a silver crown and ruff, spades for hearts,
  // and three cards from a grey deck dealing themselves round her
  D.queenie = (def) => skin({
    skinName: 'QUEEN OF SPADES', fx: ['30,30,40', '110,120,150', '230,235,250'], fxFilter: 'grayscale(1) brightness(0.9) contrast(1.2)',
    style: Object.assign({}, def.style, { color: '#26252e', colorBack: '#1a1920', glowRGB: '150,160,190', rim: '#b9bfd0', rimW: 1.1 }),
    colors: { main: '#4a4c5e', light: '#e6e8f0', dark: '#1a1920' },
    decor: tinted(def.decor, 'grayscale(1) contrast(1.2)', {
      back: { under(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; circling(ctx, J, pup, false, 3, 1.3, 30, 7, -12, (x, y, i, a, s) => card(ctx, x, y, s, Math.sin(a) * 0.5 + i)); }, over() {} },
      hair(ctx, pup, J) {
        along(ctx, J.neck, J.hip, J, (l, s) => {
          ctx.save(); ctx.translate(l * 0.4, 0); ctx.rotate(Math.PI / 2);
          ctx.fillStyle = '#e6e8f0'; ctx.beginPath(); ctx.moveTo(0, -4 * s); ctx.bezierCurveTo(5 * s, 0, 3 * s, 3 * s, 0, 1.5 * s); ctx.bezierCurveTo(-3 * s, 3 * s, -5 * s, 0, 0, -4 * s); ctx.fill();
          ctx.fillRect(-0.6 * s, 1 * s, 1.2 * s, 3 * s);
          ctx.restore();
        });
        // the ruff
        const s = J.s;
        ctx.fillStyle = '#d6d9e4'; ctx.strokeStyle = INK; ctx.lineWidth = 1.2 * s;
        for (let i = 0; i < 7; i++) { const a = i * TAU / 7; ctx.beginPath(); ctx.arc(J.neck.x + Math.cos(a) * 5 * s, J.neck.y + Math.sin(a) * 2.5 * s, 3 * s, 0, TAU); ctx.fill(); ctx.stroke(); }
        crown(ctx, J, '#c9cedc', '#1a1920', 10);
      },
      front(ctx, pup, J) { circling(ctx, J, pup, true, 3, 1.3, 30, 7, -12, (x, y, i, a, s) => card(ctx, x, y, s, Math.sin(a) * 0.5 + i)); },
    }),
  });
  // CHROMA — BLACKLIGHT: a black body under a blacklight, so every colour he spills glows twice as bright. Eyes go white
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

  // BIRERT — ART MANNEQUIN: the wooden kind from an art shop, and this one is a real 3D model: every limb,
  // joint and the egg of a head is built from polygons, turned three-quarters to the camera, lit, depth-sorted
  // and drawn face by face (style.bodyless: no stick lines under it at all)
  const M3 = (() => {
    const V = (x, y, z) => ({ x, y, z });
    const add = (a, b) => V(a.x + b.x, a.y + b.y, a.z + b.z), sub = (a, b) => V(a.x - b.x, a.y - b.y, a.z - b.z), mul = (a, k) => V(a.x * k, a.y * k, a.z * k);
    const cross = (a, b) => V(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
    const norm = (a) => { const l = Math.hypot(a.x, a.y, a.z) || 1; return V(a.x / l, a.y / l, a.z / l); };
    function perp(u) { const v = norm(Math.abs(u.z) < 0.9 ? cross(u, V(0, 0, 1)) : cross(u, V(1, 0, 0))); return [v, cross(u, v)]; }
    /** a (tapered) cylinder of n faces from A to B */
    function cyl(F, A, B, rA, rB, n, mat) {
      const u = norm(sub(B, A)), [v, w] = perp(u), ra = [], rb = [];
      for (let i = 0; i < n; i++) { const t = i / n * TAU, d = add(mul(v, Math.cos(t)), mul(w, Math.sin(t))); ra.push({ p: add(A, mul(d, rA)), d }); rb.push(add(B, mul(d, rB))); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push({ pts: [ra[i].p, ra[j].p, rb[j], rb[i]], n: norm(add(ra[i].d, ra[j].d)), mat }); }
    }
    /** an ellipsoid: e1 is the pole axis */
    function ell(F, C, e1, e2, e3, r1, r2, r3, la, lo, mat) {
      const pt = (i, j) => { const th = i / la * Math.PI, ph = j / lo * TAU, a = Math.cos(th), b = Math.sin(th) * Math.cos(ph), c = Math.sin(th) * Math.sin(ph); return { p: add(C, add(mul(e1, a * r1), add(mul(e2, b * r2), mul(e3, c * r3)))), n: add(mul(e1, a / r1), add(mul(e2, b / r2), mul(e3, c / r3))) }; };
      for (let i = 0; i < la; i++) for (let j = 0; j < lo; j++) {
        const q = [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)];
        F.push({ pts: q.map((o) => o.p), n: norm(add(add(q[0].n, q[1].n), add(q[2].n, q[3].n))), mat });
      }
    }
    const sph = (F, C, r, mat, la, lo) => ell(F, C, V(0, -1, 0), V(1, 0, 0), V(0, 0, 1), r, r, r, la || 4, lo || 8, mat);
    const L = norm(V(-0.5, -0.7, 0.6)), H = norm(add(L, V(0, 0, 1)));
    function render(ctx, F, s, white) {
      const vis = [];
      for (const f of F) { if (f.n.z < -0.02) continue; let z = 0; for (const p of f.pts) z += p.z; f.z = z / f.pts.length; vis.push(f); }
      vis.sort((a, b) => a.z - b.z);
      ctx.lineJoin = 'round';
      const path = (f) => { ctx.beginPath(); f.pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.closePath(); };
      // an ink silhouette first, then the lit faces on top of it
      ctx.fillStyle = '#1c1b1f'; ctx.strokeStyle = '#1c1b1f'; ctx.lineWidth = 2.8 * s;
      for (const f of vis) { path(f); ctx.fill(); ctx.stroke(); }
      ctx.lineWidth = 0.7 * s;
      for (const f of vis) {
        const d = Math.max(0, f.n.x * L.x + f.n.y * L.y + f.n.z * L.z);
        const sp = Math.pow(Math.max(0, f.n.x * H.x + f.n.y * H.y + f.n.z * H.z), 24) * f.mat.spec, k = 0.34 + 0.78 * d;
        const c = white ? [255, 255, 255] : f.mat.rgb.map((v) => Math.min(255, Math.round(v * k + 255 * sp)));
        ctx.fillStyle = 'rgb(' + c + ')'; ctx.strokeStyle = 'rgb(' + c.map((v) => Math.round(v * 0.88)) + ')';
        path(f); ctx.fill(); ctx.stroke();
      }
    }
    const WOOD = { rgb: [200, 142, 78], spec: 0.28 }, JOINT = { rgb: [172, 116, 60], spec: 0.35 }, HEAD = { rgb: [210, 154, 92], spec: 0.32 };
    /** the whole mannequin from the puppet's joints */
    function body(ctx, pup, J, alpha) {
      const s = J.s, f = J.facing || 1, th = -0.45 * f, co = Math.cos(th), sn = Math.sin(th), cx = J.hip.x;
      const Q = (x, y, z) => { const X = x - cx; return V(cx + X * co + z * sn, y, -X * sn + z * co); };
      const P2 = (k, z) => Q(J[k].x, J[k].y, z * s);
      const lerpJ = (a, b, u, z) => Q(U2.lerp(J[a].x, J[b].x, u), U2.lerp(J[a].y, J[b].y, u), z * s);
      const F = [];
      // torso: chest, waist ball, pelvis, a bar across the shoulders and one across the hips
      const chest0 = lerpJ('neck', 'hip', 0.06, 0), waist = lerpJ('neck', 'hip', 0.62, 0), pel0 = lerpJ('neck', 'hip', 0.78, 0), hip = P2('hip', 0);
      cyl(F, chest0, waist, 8 * s, 6.2 * s, 10, WOOD);
      sph(F, chest0, 8 * s, WOOD, 3, 10);
      sph(F, waist, 5.6 * s, JOINT);
      cyl(F, pel0, hip, 6.4 * s, 6.8 * s, 10, WOOD);
      sph(F, hip, 6.6 * s, WOOD, 4, 10);
      const shF = P2('sh', 7.5), shB = P2('sh', -7.5), hpF = P2('hip', 4.6), hpB = P2('hip', -4.6);
      // neck and head (an egg, long axis along the neck)
      const nk = P2('neck', 0), hd = P2('head', 0);
      cyl(F, nk, lerpJ('neck', 'head', 0.6, 0), 2.9 * s, 2.7 * s, 8, JOINT);
      const e1 = norm(V(-J.up.x * co, -J.up.y, J.up.x * sn)), e3 = norm(V(sn, 0, co)), e2 = norm(cross(e1, e3));
      ell(F, hd, e1, e2, norm(cross(e2, e1)), SL.SK.head * 1.12 * s, SL.SK.head * 0.94 * s, SL.SK.head * 0.94 * s, 7, 12, HEAD);
      // limbs: upper, joint ball, lower, hand or foot
      const limb = (a0, j1, j2, z, r1, r2, end) => {
        const A = a0, B = P2(j1, z), C = P2(j2, z);
        sph(F, A, r1 * 1.12 * s, JOINT);
        cyl(F, A, B, r1 * s, r1 * 0.88 * s, 8, WOOD);
        sph(F, B, r1 * s, JOINT);
        cyl(F, B, C, r2 * s, r2 * 0.86 * s, 8, WOOD);
        if (end === 'hand') ell(F, C, norm(sub(C, B)), V(0, 0, 1), norm(cross(norm(sub(C, B)), V(0, 0, 1))), 4.8 * s, 3.6 * s, 3.2 * s, 4, 8, JOINT);
        else {
          const toe = Q(J[j2].x + f * 10 * s, J[j2].y - 1 * s, z * s);
          cyl(F, C, toe, 3.8 * s, 3.1 * s, 8, WOOD); sph(F, toe, 3.1 * s, WOOD); sph(F, C, 3.9 * s, JOINT);
        }
      };
      limb(shB, 'eB', 'hB', -7.5, 3.9, 3.5, 'hand');
      limb(hpB, 'kB', 'fB', -4.6, 4.8, 4.2, 'foot');
      limb(hpF, 'kF', 'fF', 4.6, 4.8, 4.2, 'foot');
      limb(shF, 'eF', 'hF', 7.5, 3.9, 3.5, 'hand');
      ctx.save(); ctx.globalAlpha = alpha;
      render(ctx, F, s, pup.flash > 0);
      ctx.restore();
    }
    return { body };
  })();
  D.birert = (def) => {
    const BK = SL.BirertKit;
    return skin({
      skinName: 'ART MANNEQUIN', fx: ['90,55,25', '196,138,74', '246,218,174'], fxFilter: 'sepia(0.85) saturate(1.5) hue-rotate(-8deg)',
      style: Object.assign({}, def.style, { color: '#b9864f', colorBack: '#8e6437', glowRGB: '196,138,74', bodyless: true }),
      colors: { main: '#c48a4a', light: '#f6dab0', dark: '#4a2f16' },
      decor: {
        front(ctx, pup, J, alpha) {
          M3.body(ctx, pup, J, alpha);
          // his moves still show: the wireframe while he's in the background, and the extruded arm
          const wf = pup.fx.wire || 0;
          if (wf > 0.01 && BK) BK.wireJ(ctx, J, wf, BK.WIRE);
          const ex = pup.fx.ext || 0;
          if (ex > 0.5 && BK) { const ff = J.facing; ctx.save(); ctx.filter = 'sepia(0.9) saturate(1.7) hue-rotate(-10deg)'; BK.box3(ctx, J.hF.x + ff * ex / 2, J.hF.y, ex, 22 * J.s, 12 * J.s, 1); ctx.restore(); }
        },
      },
    });
  };

  // MIO — SNOW DAY: a puffy blue snow jacket, a bobble hat and a long red scarf; the ball and LATER's kicks go frosty
  D.mio = (def) => skin({
    skinName: 'SNOW DAY', fx: ['60,110,170', '150,200,240', '235,248,255'], fxFilter: 'hue-rotate(185deg) saturate(0.85) brightness(1.08)',
    style: Object.assign({}, def.style, { color: '#4f86c6', colorBack: '#3a6aa3', glowRGB: '150,200,240' }),
    colors: { main: '#5a93d1', light: '#e6f2ff', dark: '#1f3c63' },
    decor: tinted(def.decor, null, {
      hair(ctx, pup, J) {
        inHead(ctx, J, (s) => {
          ctx.lineJoin = 'round'; ctx.strokeStyle = SL.INK; ctx.lineWidth = 1.6 * s;
          // the bobble hat, pulled down over her ears
          ctx.fillStyle = '#f3efe6';
          ctx.beginPath(); ctx.moveTo(-11.5 * s, 3 * s); ctx.quadraticCurveTo(-11 * s, 17 * s, 0, 17 * s); ctx.quadraticCurveTo(11 * s, 17 * s, 11.5 * s, 3 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#3a6aa3'; ctx.fillRect(-11.6 * s, 3 * s, 23.2 * s, 4.2 * s); ctx.strokeRect(-11.6 * s, 3 * s, 23.2 * s, 4.2 * s);
          ctx.fillStyle = '#e23b3b'; ctx.beginPath(); ctx.arc(-1 * s, 19.5 * s, 4 * s, 0, TAU); ctx.fill(); ctx.stroke();
        });
      },
      front(ctx, pup, J) {
        if (pup.flash > 0) return;
        const s = J.s, fw = J.facing || 1;
        // the scarf: wrapped once, one end flying out behind
        ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = SL.INK; ctx.lineWidth = 1.5 * s; ctx.fillStyle = '#e23b3b';
        ctx.beginPath(); ctx.ellipse(J.neck.x, J.neck.y + 1 * s, 6.5 * s, 3.2 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
        const sway = Math.sin((pup.t || 0) * 6) * 2 * s;
        ctx.beginPath(); ctx.moveTo(J.neck.x - fw * 3 * s, J.neck.y + 1 * s);
        ctx.quadraticCurveTo(J.neck.x - fw * 12 * s, J.neck.y + 4 * s + sway, J.neck.x - fw * 18 * s, J.neck.y + 10 * s + sway);
        ctx.lineTo(J.neck.x - fw * 14 * s, J.neck.y + 13 * s + sway);
        ctx.quadraticCurveTo(J.neck.x - fw * 9 * s, J.neck.y + 7 * s, J.neck.x + fw * 1 * s, J.neck.y + 3 * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      },
    }),
  });

  // MANO — VIP: red velvet, gold gloves, a backstage pass on a lanyard, and star-shaped shades over the googly eyes
  D.mano = (def) => skin({
    skinName: 'VIP', fx: ['150,30,40', '255,212,94', '255,244,200'], fxFilter: 'hue-rotate(150deg) saturate(1.25)',
    style: Object.assign({}, def.style, { color: '#c0262f', colorBack: '#931c24', glowRGB: '255,212,94' }),
    colors: { main: '#c0262f', light: '#fff0c8', dark: '#4a0c12' },
    decor: tinted(def.decor, null, {
      mid: { under(ctx, pup) { pup.fx.gFill = '#ffd45e'; pup.fx.gCuff = '#c0262f'; }, over() {} },
      hair: {
        under(ctx, pup, J) {
          // the pass, on a gold cord
          const s = J.s, fw = J.facing || 1;
          const cx = U2.lerp(J.neck.x, J.hip.x, 0.42), cy = U2.lerp(J.neck.y, J.hip.y, 0.42);
          ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          ctx.strokeStyle = '#ffd45e'; ctx.lineWidth = 1.4 * s;
          ctx.beginPath(); ctx.moveTo(J.neck.x - fw * 3 * s, J.neck.y); ctx.lineTo(cx, cy - 4 * s); ctx.lineTo(J.neck.x + fw * 3 * s, J.neck.y); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1 * s;
          ctx.fillRect(cx - 3.6 * s, cy - 4 * s, 7.2 * s, 9 * s); ctx.strokeRect(cx - 3.6 * s, cy - 4 * s, 7.2 * s, 9 * s);
          ctx.fillStyle = '#c0262f'; ctx.fillRect(cx - 3.6 * s, cy - 4 * s, 7.2 * s, 3 * s);
          ctx.fillStyle = '#ffd45e'; ctx.fillRect(cx - 2.2 * s, cy + 1 * s, 4.4 * s, 1.4 * s);
          ctx.restore();
        },
        over(ctx, pup, J) {
          inHead(ctx, J, (s) => {
            ctx.lineJoin = 'round';
            for (const [x, r] of [[1.5, 5.6], [8.5, 5.2]]) {
              ctx.beginPath();
              for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.55 : r; ctx.lineTo(x * s + Math.cos(a) * rr * s, 3.5 * s + Math.sin(a) * rr * s); }
              ctx.closePath();
              ctx.fillStyle = 'rgba(255,80,140,0.5)'; ctx.fill();
              ctx.strokeStyle = '#ffd45e'; ctx.lineWidth = 1.5 * s; ctx.stroke();
            }
            ctx.strokeStyle = '#ffd45e'; ctx.lineWidth = 1.2 * s;
            ctx.beginPath(); ctx.moveTo(4.6 * s, 4.5 * s); ctx.lineTo(5.4 * s, 4.5 * s); ctx.moveTo(-3.6 * s, 4.2 * s); ctx.lineTo(-9 * s, 5.5 * s); ctx.stroke();
          });
        },
      },
    }),
  });

  // PIPER — MOONLIGHT: midnight blue, a silver pipe, a crescent moon in her hair, and Pip gone gold
  D.piper = (def) => {
    const moon = (ctx, pup, J) => {
      inHead(ctx, J, (s) => {
        ctx.save(); ctx.translate(-7 * s, 9.5 * s);
        ctx.fillStyle = '#f3e6a8'; ctx.strokeStyle = INK; ctx.lineWidth = 1.1 * s;
        ctx.beginPath(); ctx.arc(0, 0, 4.4 * s, 0.6, Math.PI * 2 - 0.6); ctx.arc(2.6 * s, 0, 3.4 * s, Math.PI * 2 - 1.0, 1.0, true); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        for (const [x, y] of [[6, 4], [8, -1]]) { ctx.beginPath(); ctx.arc(x * s, y * s, 0.8 * s, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      });
    };
    const rest = tinted({ back: def.decor.back, hair: def.decor.hair }, null, { hair: { under() {}, over: moon } });
    const gold = tinted({ front: def.decor.front }, 'hue-rotate(-130deg) saturate(1.6) brightness(1.15)');
    const silver = tinted({ weapon: def.decor.weapon }, 'grayscale(1) brightness(1.4)');
    return skin({
      skinName: 'MOONLIGHT', fx: ['40,40,110', '243,230,168', '255,250,230'], fxFilter: 'hue-rotate(60deg) saturate(1.1)',
      style: Object.assign({}, def.style, { color: '#2d3a7a', colorBack: '#212b5c', glowRGB: '243,230,168' }),
      colors: { main: '#2d3a7a', light: '#e6e8ff', dark: '#10163a' },
      decor: Object.assign({}, rest, gold, silver),
    });
  };

  // DOODLE — SEPIA: an old print of her, gone brown at the edges: a straw boater, a cane, and film scratches flickering over her
  D.doodle = (def) => skin({
    skinName: 'SEPIA', fx: ['90,64,48', '214,184,140', '246,230,200'], fxFilter: 'sepia(1) saturate(1.2)',
    style: Object.assign({}, def.style, { color: '#5a4030', colorBack: '#7a5a42', glowRGB: '214,184,140' }),
    colors: { main: '#5a4030', light: '#f3e4c8', dark: '#2a1c12' },
    decor: tinted(def.decor, 'sepia(1) saturate(1.3) brightness(1.02)', {
      hair(ctx, pup, J) {
        inHead(ctx, J, (s) => {
          // a straw boater, tipped
          ctx.save(); ctx.translate(1 * s, 0); ctx.rotate(0.12);
          shape(ctx, [-17 * s, 8 * s, 17 * s, 8 * s, 16 * s, 10.5 * s, -16 * s, 10.5 * s], '#e2c58e', 1.4 * s);
          shape(ctx, [-10 * s, 10 * s, 10 * s, 10 * s, 9.5 * s, 18 * s, -9.5 * s, 18 * s], '#e2c58e', 1.4 * s);
          ctx.fillStyle = '#5a2a1c'; ctx.fillRect(-9.8 * s, 10.5 * s, 19.6 * s, 3 * s);
          ctx.restore();
        });
      },
      front(ctx, pup, J) {
        // the cane, held in the back hand
        const s = J.s;
        ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3.4 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(J.hB.x, J.hB.y); ctx.lineTo(J.hB.x + (J.facing || 1) * 4 * s, J.hB.y + 30 * s); ctx.stroke();
        ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 1.6 * s; ctx.stroke();
        ctx.beginPath(); ctx.arc(J.hB.x - (J.facing || 1) * 3 * s, J.hB.y, 3 * s, Math.PI, 0); ctx.strokeStyle = INK; ctx.lineWidth = 3.4 * s; ctx.stroke(); ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 1.6 * s; ctx.stroke();
        ctx.restore();
        // old-film scratches and dust that come and go
        const t = Math.floor(T(pup) * 12);
        const r = (i) => { const v = Math.sin(t * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
        ctx.save(); ctx.strokeStyle = 'rgba(60,40,24,0.55)'; ctx.lineWidth = 0.9 * s;
        if (r(1) < 0.6) { const x = J.hip.x + (r(2) - 0.5) * 40 * s; ctx.beginPath(); ctx.moveTo(x, J.head.y - 20 * s); ctx.lineTo(x + (r(3) - 0.5) * 4 * s, J.fF.y); ctx.stroke(); }
        ctx.fillStyle = 'rgba(60,40,24,0.6)';
        for (let i = 0; i < 3; i++) if (r(10 + i) < 0.5) { ctx.beginPath(); ctx.arc(J.hip.x + (r(20 + i) - 0.5) * 60 * s, J.head.y + r(30 + i) * 110 * s, 1 * s, 0, TAU); ctx.fill(); }
        ctx.restore();
      },
    }),
  });

  // TETRA — GEMSTONE: cut-gem limbs (ruby, sapphire, topaz, emerald) on a silver body, a crystal tiara, glints running
  // down the facets, and four cut stones circling her
  D.tetra = (def) => {
    const GEMS = ['#d81b3c', '#1f4fd8', '#f0a81b', '#13a35a'];
    const glints = (ctx, pup, J) => {
      if (pup.flash > 0) return;
      const t = T(pup);
      [[J.sh, J.hF], [J.sh, J.hB], [J.hip, J.fF], [J.hip, J.fB]].forEach(([a, b], i) => {
        const u = (t * 0.8 + i * 0.27) % 1;
        along(ctx, a, b, J, (l, s) => { if (u < 0.6) star(ctx, l * (0.15 + u * 1.2), 0, 2.4 * s * Math.sin(u / 0.6 * Math.PI), '#ffffff', 0); });
      });
    };
    return skin({
      skinName: 'GEMSTONE',
      style: Object.assign({}, def.style, {
        color: '#c9ccd6', colorBack: '#a9adba', glowRGB: '201,204,214',
        parts: { armF: GEMS[0], armB: GEMS[1], legF: GEMS[2], legB: GEMS[3], torso: '#c9ccd6', head: '#c9ccd6' },
      }),
      colors: { main: '#5b4bb0', light: '#eef0f6', dark: '#24202e' },
      decor: tinted(def.decor, null, {
        back: { under(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; circling(ctx, J, pup, false, 4, 1.5, 32, 7, -14, (x, y, i, a, s) => gemAt(ctx, x, y, 4 * s, GEMS[i], a * 0.5)); }, over() {} },
        hair(ctx, pup, J) {
          inHead(ctx, J, (s) => {
            ctx.strokeStyle = '#eef0f6'; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.arc(0, 0, 11 * s, 0.35, Math.PI - 0.35); ctx.stroke();
            for (let i = 0; i < 5; i++) { const a = 0.55 + i * (Math.PI - 1.1) / 4; gemAt(ctx, Math.cos(a) * 12.5 * s, Math.sin(a) * 12.5 * s, (i === 2 ? 3.6 : 2.4) * s, i === 2 ? '#eef0f6' : GEMS[i % 4], a - Math.PI / 2); }
          });
        },
        front(ctx, pup, J) {
          glints(ctx, pup, J);
          circling(ctx, J, pup, true, 4, 1.5, 32, 7, -14, (x, y, i, a, s) => gemAt(ctx, x, y, 4.6 * s, GEMS[i], a * 0.5));
        },
      }),
    });
  };

  // ENTROPY — NEGATIVE: the photo negative of him, white where he was black, the noise gone grey, and a strip of
  // negatives spinning round him like a reel that came off its spool
  D.entropy = (def) => {
    const reel = (front) => (ctx, pup, J, alpha) => {
      ctx.globalAlpha = alpha;
      circling(ctx, J, pup, front, 9, 1.1, 36, 10, -10, (x, y, i, a, s) => {
        const w = 8 * s * (0.55 + 0.45 * Math.abs(Math.sin(a + Math.PI / 2)));
        ctx.save(); ctx.translate(x, y);
        ctx.fillStyle = '#2a2830'; ctx.fillRect(-w / 2 - 0.6 * s, -6 * s, w + 1.2 * s, 12 * s);
        ctx.fillStyle = i % 3 ? '#c9c4d6' : '#f2eefa'; ctx.fillRect(-w / 2 + 0.6 * s, -3.8 * s, w - 1.2 * s, 7.6 * s);
        ctx.fillStyle = '#efecf5'; for (const yy of [-5.3, 4.1]) for (let k = -1; k <= 1; k++) ctx.fillRect(k * w * 0.3 - 0.6 * s, yy * s, 1.2 * s, 1.2 * s);
        ctx.fillStyle = '#2a2830'; ctx.beginPath(); ctx.arc(0, 0, 1.8 * s, 0, TAU); ctx.fill();
        ctx.restore();
      });
    };
    return skin({
      skinName: 'NEGATIVE', fx: ['20,18,24', '200,200,210', '255,255,255'], fxFilter: 'grayscale(1) contrast(1.3)',
      style: Object.assign({}, def.style, { color: '#efecf5', colorBack: '#cdc9d6', glowRGB: '230,230,240' }),
      colors: { main: '#3a3842', light: '#ffffff', dark: '#0d0c10' },
      decor: tinted(def.decor, 'invert(1) hue-rotate(180deg)', { back: { under: reel(false), over() {} }, front: reel(true) }),
    });
  };

  // CHEF — PASTRY CHEF: a pink jacket and chocolate trousers, sprinkles in the air and a cherry on the hat
  D.chef = (def) => {
    const SPR = ['#ff5fa2', '#5fc9ff', '#ffd23f', '#7ee07e', '#b07cff'];
    const sprinkle = (x, y, i, a, s) => { ctx0.save(); ctx0.translate(x, y); ctx0.rotate(a * 1.7 + i); ctx0.fillStyle = SPR[i % SPR.length]; ctx0.fillRect(-3.2 * s, -1.1 * s, 6.4 * s, 2.2 * s); ctx0.restore(); };
    let ctx0 = null;
    return skin({
      skinName: 'PASTRY CHEF',
      style: Object.assign({}, def.style, {
        color: '#f9c6d6', colorBack: '#e8a9bf', glowRGB: '249,198,214',
        parts: { armF: '#f9c6d6', armB: '#e8a9bf', legF: '#5a3a2c', legB: '#6e4a3a', torso: '#f9c6d6', head: '#efc39b' },
      }),
      colors: { main: '#ff5fa2', light: '#fff0f5', dark: '#4a2030' },
      decor: tinted(def.decor, 'hue-rotate(320deg) saturate(1.4)', {
        back: { under(ctx, pup, J, alpha) { ctx.globalAlpha = alpha; ctx0 = ctx; circling(ctx, J, pup, false, 6, 1.2, 30, 8, -18, sprinkle); }, over() {} },
        hair(ctx, pup, J) {
          if (pup.flash > 0) return;
          inHead(ctx, J, (s) => {
            ctx.strokeStyle = '#3d6a24'; ctx.lineWidth = 1.6 * s; ctx.beginPath(); ctx.moveTo(0, 31 * s); ctx.quadraticCurveTo(3 * s, 36 * s, 6 * s, 38 * s); ctx.stroke();
            ctx.fillStyle = '#d81b3c'; ctx.strokeStyle = '#1c1b1f'; ctx.lineWidth = 1.4 * s;
            ctx.beginPath(); ctx.arc(0, 30 * s, 4 * s, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-1.3 * s, 31.3 * s, 1.2 * s, 0, TAU); ctx.fill();
          });
        },
        front(ctx, pup, J) { ctx0 = ctx; circling(ctx, J, pup, true, 6, 1.2, 30, 8, -18, sprinkle); },
      }),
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

  // PUTTY — GALAXY CLAY: deep purple, teal and pearl-white plasticine, rolled together like a nebula
  D.putty = (def) => skin({
    skinName: 'GALAXY CLAY',
    style: Object.assign({}, def.style, {
      color: '#5b3aa8', colorBack: '#4a2f8a', glowRGB: '120,220,210',
      clay: {
        torso: ['#5b3aa8', '#3fc6b8', '#f2eefc'], arm: ['#3fc6b8', '#f2eefc', '#5b3aa8'], leg: ['#5b3aa8', '#f2eefc', '#3fc6b8'],
        skin: ['#f6bd94', '#fcd6b6', '#ee9f86'], hair: ['#2c2a6e', '#3fc6b8', '#8a6be0'], shoe: ['#f2eefc', '#3fc6b8', '#c9b8f5'], tie: ['#3fc6b8', '#a8f0e8'],
      },
    }),
    colors: { main: '#5b3aa8', light: '#efe8ff', dark: '#1a1236' },
    fx: ['44,30,100', '120,220,210', '236,230,255'],
  });

  // DIGBY — UNDERTAKER: a black mourning coat and a tall top hat; the lantern burns ghost-green
  D.digby = (def) => {
    const base = tinted(def.decor, null, {
      hair(ctx, pup, J) {
        inHead(ctx, J, (s) => {
          ctx.lineJoin = 'round'; ctx.strokeStyle = SL.INK; ctx.lineWidth = 1.6 * s; ctx.fillStyle = '#1b1b20';
          // brim, then the tall crown, then a grey band
          ctx.beginPath(); ctx.ellipse(1.5 * s, 9 * s, 16 * s, 3 * s, 0, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-9 * s, 9.5 * s); ctx.lineTo(-10 * s, 31 * s); ctx.lineTo(12 * s, 31 * s); ctx.lineTo(11 * s, 9.5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#6c6c76'; ctx.fillRect(-9.3 * s, 11 * s, 20.6 * s, 4 * s);
        });
      },
    });
    const mid = def.decor.mid;
    if (mid) base.mid = function (ctx, pup, J, alpha) { ctx.save(); ctx.filter = 'hue-rotate(95deg) saturate(1.3)'; mid(ctx, pup, J, alpha); ctx.restore(); };
    return skin({
      skinName: 'UNDERTAKER', fx: ['40,90,60', '120,220,150', '220,255,230'], fxFilter: 'hue-rotate(95deg) saturate(1.2)',
      style: Object.assign({}, def.style, { color: '#2b2b32', colorBack: '#1e1e24', glowRGB: '120,220,150' }),
      colors: { main: '#34343c', light: '#d6f2dc', dark: '#101014' },
      decor: base,
    });
  };
  // ENGINEER — STEAMWORKS: copper overalls, a brass helmet with a pair of goggles pushed up on it, and a rig of riveted brass
  D.engineer = (def) => skin({
    skinName: 'STEAMWORKS',
    style: Object.assign({}, def.style, { color: '#c8743a', colorBack: '#9c5526', glowRGB: '230,170,90' }),
    colors: { main: '#b5652a', light: '#fbe7c8', dark: '#3a1d0a' },
    fx: ['90,50,20', '205,145,65', '255,228,170'],
    fxFilter: 'sepia(0.8) saturate(1.35) hue-rotate(-8deg)',
    decor: Object.assign(tinted(def.decor, 'sepia(0.7) saturate(1.4) hue-rotate(-10deg)'), {
      hair(ctx, pup, J, alpha) {
        if (pup.flash > 0) return;
        // a brass helmet (the hard hat's shape in brass), with the goggles pushed up on it
        if (SL.EngineerKit) SL.EngineerKit.hat(ctx, pup, J, alpha, ['#d9a441', '#a8762a', '#fff0b8', '#5a8a7a']);
        ctx.globalAlpha = alpha;
        inHead(ctx, J, (s) => {
          const R = SL.SK.head * s;
          ctx.lineJoin = 'round';
          ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2.6 * s;
          ctx.beginPath(); ctx.moveTo(-R * 1.02, R * 0.6); ctx.quadraticCurveTo(0, R * 0.74, R * 1.02, R * 0.6); ctx.stroke();
          for (const [x, r] of [[R * 0.6, R * 0.34], [R * 0.02, R * 0.3]]) {
            ctx.fillStyle = '#d9a441'; ctx.strokeStyle = SL.INK; ctx.lineWidth = 1.4 * s;
            ctx.beginPath(); ctx.arc(x, R * 0.66, r, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#7fd6c8'; ctx.beginPath(); ctx.arc(x, R * 0.66, r * 0.62, 0, TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(x + r * 0.2, R * 0.66 + r * 0.22, r * 0.2, 0, TAU); ctx.fill();
          }
        });
      },
    }),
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

  // BRINGER — RED SIGHT: teal from head to foot, no halo: a ring of red light burns behind his head
  // instead, and his crosshair turns red to match (his own decor reads the colours from def.BR)
  D.bringer = (def) => skin({
    skinName: 'RED SIGHT',
    style: Object.assign({}, def.style, { color: '#17b3a3', colorBack: '#0e877b', glowRGB: '31,214,194', rim: '#0a4a43', rimW: 1.5 }),
    colors: { main: '#12a093', light: '#d8fff9', dark: '#062e29' },
    BR: { c: '#1fd6c2', l: '#b8fff5', d: '#0b6e64', rgb: '31,214,194', lrgb: '184,255,245', face: '#ff2a3a', faceRGB: '255,42,58', faceDot: '#ffd0d4', halo: false, ring: '#ff2a3a', ringRGB: '255,42,58' },
    fx: ['6,64,58', '31,214,194', '200,255,248'],
    fxFilter: null,
  });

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

  // BIGSWORD — VERDIGRIS: a sword so old it's bronze, gone green all over, on a dark bronze man
  // (his gear reads its colours from def.BS)
  D.bigsword = (def) => skin({
    skinName: 'VERDIGRIS',
    style: Object.assign({}, def.style, { color: '#6b4a26', colorBack: '#4b3218', glowRGB: '70,214,176' }),
    colors: { main: '#2f8f78', light: '#dcfff5', dark: '#0c2f27' },
    BS: { iron: '#5fa28f', ironD: '#3d7a6a', edge: '#d3f2e4', wrap: '#8a5a24', cape: '#1f3b38', capeL: '#2f5650', pelt: '#b59a6a', plate: '#b07c34', glow: '70,214,176', hot: '196,255,236' },
    fx: ['24,84,70', '70,214,176', '214,255,238'],
    fxFilter: null,
  });
})();
