/* Stick Legends — tournament bracket (works for any roster size) */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI;

  /**
   * Shadow fighters are mirror copies used to fill empty bracket slots while the
   * roster is small. Add more fighters to SL.Roster and they disappear naturally.
   */
  SL.makeShadow = function (def) {
    const d = Object.assign({}, def);
    d.id = 'shadow-' + def.id;
    d.name = 'SHADOW ' + def.name;
    d.title = 'Echo of ' + def.name.charAt(0) + def.name.slice(1).toLowerCase();
    d.shadow = true;
    d.base = def;
    d.bio = 'A living echo of ' + def.name + ', born from the arena\'s memory of every battle fought there. It knows every move — and has no mercy.';
    d.style = Object.assign({}, def.style, { body: '#07050c', bodyBack: '#120c1a', rim: '#b26bff', rimBack: '#5c2f8a', eye: '#ff6a9a', eyeRGB: '255,90,150', glowRGB: '150,70,255' });
    d.colors = { main: '#9b5cff', light: '#e2c8ff', dark: '#24103f' };
    d.scarf = def.scarf ? Object.assign({}, def.scarf, { c1: '#2a1040', c2: 'rgba(170,90,255,0.25)', rim: 'rgba(200,140,255,0.5)' }) : null;
    d.ghostColor = 'rgb(160,90,255)';
    d.ending = null;
    return d;
  };

  const ARENA_ORDER = ['caldera', 'glacier'];

  class Tournament {
    /** o: { player: def | null (spectate), level } */
    constructor(o) {
      this.player = o.player || null;
      this.level = o.level || 'normal';
      const roster = SL.Roster.slice();
      let size = 4;
      while (size < roster.length) size *= 2;
      const entrants = U.shuffle(roster.slice());
      const pool = U.shuffle(roster.slice());
      let k = 0;
      while (entrants.length < size) entrants.push(SL.makeShadow(pool[k++ % pool.length]));
      // spread the shadows so that two real fighters (if any) do not both face shadows of themselves
      const reals = entrants.filter((d) => !d.shadow), shadows = entrants.filter((d) => d.shadow);
      // the player always fights in the first match of the bracket
      if (this.player && reals.indexOf(this.player) > 0) {
        reals.splice(reals.indexOf(this.player), 1);
        reals.unshift(this.player);
      }
      const seeded = [];
      while (reals.length || shadows.length) {
        const r = reals.shift();
        if (r) {
          seeded.push(r);
          // prefer a shadow of somebody else as first opponent
          let si = shadows.findIndex((s) => s.base !== r);
          if (si < 0) si = 0;
          const s = shadows.splice(si, 1)[0] || reals.shift();
          if (s) seeded.push(s);
        } else seeded.push(shadows.shift());
      }
      this.size = size;
      this.R = Math.log2(size);
      this.rounds = [];
      const first = [];
      for (let i = 0; i < size; i += 2) first.push({ r: 0, i: i / 2, a: seeded[i], b: seeded[i + 1], w: null });
      this.rounds.push(first);
      for (let r = 1; r < this.R; r++) {
        const n = size >> (r + 1), arr = [];
        for (let i = 0; i < n; i++) arr.push({ r, i, a: null, b: null, w: null });
        this.rounds.push(arr);
      }
      this.eliminated = false;
      this.champion = null;
      this.arenaPick = 0;
    }
    roundName(r) {
      const left = this.R - r;
      if (left === 1) return 'GRAND FINAL';
      if (left === 2) return 'SEMIFINAL';
      if (left === 3) return 'QUARTERFINAL';
      return 'ROUND ' + (r + 1);
    }
    arenaFor(m) {
      if (m.r === this.R - 1) return 'colosseum';
      if (!m.arena) m.arena = ARENA_ORDER[(m.r + m.i) % ARENA_ORDER.length];
      return m.arena;
    }
    /** next unplayed match, in bracket order */
    current() {
      for (const round of this.rounds) for (const m of round) if (!m.w && m.a && m.b) return m;
      return null;
    }
    isPlayer(d) { return !!d && !!this.player && d === this.player && !this.eliminated; }
    involvesPlayer(m) { return this.isPlayer(m.a) || this.isPlayer(m.b); }
    record(m, w, info) {
      m.w = w;
      m.info = info || null;
      const loser = w === m.a ? m.b : m.a;
      if (this.player && loser === this.player) this.eliminated = true;
      if (m.r + 1 < this.R) {
        const nx = this.rounds[m.r + 1][m.i >> 1];
        if (m.i % 2 === 0) nx.a = w; else nx.b = w;
      } else this.champion = w;
    }
    /** resolve a CPU-only match without watching it */
    simulate(m) {
      // real fighters are slightly favoured over shadows
      const pa = (m.a.shadow ? 0.42 : 0.5) / ((m.a.shadow ? 0.42 : 0.5) + (m.b.shadow ? 0.42 : 0.5));
      const w = Math.random() < pa ? m.a : m.b;
      this.record(m, w, { sim: true, hp: U.randi(8, 70), ult: Math.random() < 0.6 });
      return w;
    }
    done() { return !!this.champion; }

    // ---------------- drawing ----------------
    /** draw the bracket. hi = match to highlight */
    draw(ctx, t, hi) {
      const R = this.R, half = this.size / 2;
      const top = 196, bottom = 556;
      const colW = R > 2 ? 150 : 210;
      const slotY = (r, j, n) => top + ((j + 0.5) / n) * (bottom - top);
      const lines = [];
      const boxes = [];
      for (let r = 0; r < R - 1; r++) {
        const round = this.rounds[r], n = round.length / 2;
        for (const m of round) {
          const side = m.i < n ? 0 : 1, j = side ? m.i - n : m.i;
          const x = side ? 1130 - r * colW : 150 + r * colW;
          const y = slotY(r, j, n);
          boxes.push({ m, x, y, side });
          // connector to the next round
          const nx = r + 1 < R - 1 ? (side ? 1130 - (r + 1) * colW : 150 + (r + 1) * colW) : 640;
          const ny = r + 1 < R - 1 ? slotY(r + 1, j >> 1, n / 2) : 375;
          lines.push({ x0: x + (side ? -95 : 95), y0: y, x1: nx + (side ? 95 : -95) * (r + 1 < R - 1 ? 1 : 1.25), y1: ny, lit: !!m.w, col: m.w ? m.w.colors.main : null });
        }
      }
      // connectors
      for (const L of lines) {
        const mx = (L.x0 + L.x1) / 2;
        ctx.strokeStyle = L.lit ? L.col : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = L.lit ? 4 : 2;
        ctx.beginPath();
        ctx.moveTo(L.x0, L.y0);
        ctx.lineTo(mx, L.y0);
        ctx.lineTo(mx, L.y1);
        ctx.lineTo(L.x1, L.y1);
        ctx.stroke();
      }
      for (const b of boxes) this.drawMatch(ctx, b.m, b.x, b.y, t, b.m === hi);
      // final
      const fm = this.rounds[R - 1][0];
      this.drawFinal(ctx, fm, t, fm === hi);
      // round labels
      ctx.font = '700 16px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      for (let r = 0; r < R - 1; r++) {
        ctx.fillText(this.roundName(r), 150 + r * colW, top - 34);
        ctx.fillText(this.roundName(r), 1130 - r * colW, top - 34);
      }
    }
    drawEntry(ctx, d, x, y, w, state, t, align) {
      // state: 'win' | 'lose' | 'pending' | 'empty'
      const h = 44;
      const fill = state === 'win' ? 'rgba(255,255,255,0.16)' : 'rgba(10,6,20,0.78)';
      UI.slant(ctx, x - w / 2, y - h / 2, w, h, 10, fill, state === 'win' ? '#fff' : 'rgba(255,255,255,0.25)', state === 'win' ? 2.5 : 1.5);
      if (!d) {
        ctx.font = 'italic 24px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.3)';
        ctx.fillText('? ? ?', x, y + 8);
        return;
      }
      ctx.globalAlpha = state === 'lose' ? 0.4 : 1;
      UI.portrait(ctx, d, x - w / 2 + 28, y, 17, t, false);
      ctx.font = 'italic ' + (d.name.length > 10 ? 17 : 22) + 'px ' + UI.FONT;
      ctx.textAlign = 'left';
      ctx.fillStyle = state === 'win' ? d.colors.light : '#fff';
      ctx.fillText(d.name, x - w / 2 + 52, y + 7);
      if (this.isPlayer(d) || (this.player === d)) {
        ctx.font = '700 11px ' + UI.FONT2;
        ctx.fillStyle = '#ffd36a';
        ctx.fillText('YOU', x + w / 2 - 36, y - 10);
      }
      if (state === 'lose') {
        ctx.strokeStyle = 'rgba(255,60,80,0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - w / 2 + 8, y + 4);
        ctx.lineTo(x + w / 2 - 8, y - 4);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    drawMatch(ctx, m, x, y, t, hi) {
      const w = 190;
      if (hi) {
        const p = 0.5 + 0.5 * Math.sin(t * 6);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.25 + 0.25 * p;
        ctx.drawImage(SL.glow('255,200,90', false), x - 160, y - 90, 320, 180);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
      const st = (d) => (!m.w ? (d ? 'pending' : 'empty') : m.w === d ? 'win' : 'lose');
      this.drawEntry(ctx, m.a, x, y - 26, w, st(m.a), t);
      this.drawEntry(ctx, m.b, x, y + 26, w, st(m.b), t);
      if (hi) {
        ctx.font = 'italic 20px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd36a';
        ctx.fillText('NEXT', x, y - 58);
      }
    }
    drawFinal(ctx, m, t, hi) {
      const x = 640, y = 375;
      // trophy
      const ty = 235 + Math.sin(t * 2) * 5;
      SL.Cine.heart(ctx, x, ty, 22, t, this.champion ? (this.champion.style.glowRGB || '255,200,90') : '255,200,90');
      ctx.font = 'italic 34px ' + UI.FONT;
      ctx.textAlign = 'center';
      UI.title(ctx, this.champion ? 'CHAMPION' : 'GRAND FINAL', x, 312, 34, { grad: [[0, '#fff7c2'], [1, '#ffb02e']] });
      if (hi) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.25 + 0.25 * (0.5 + 0.5 * Math.sin(t * 6));
        ctx.drawImage(SL.glow('255,200,90', false), x - 200, y - 110, 400, 260);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
      const st = (d) => (!m.w ? (d ? 'pending' : 'empty') : m.w === d ? 'win' : 'lose');
      this.drawEntry(ctx, m.a, x, y, 230, st(m.a), t);
      ctx.font = 'italic 30px ' + UI.FONT;
      ctx.fillStyle = '#ffd36a';
      ctx.textAlign = 'center';
      ctx.fillText('VS', x, y + 48);
      this.drawEntry(ctx, m.b, x, y + 80, 230, st(m.b), t);
    }
  }
  SL.Tournament = Tournament;
})();
