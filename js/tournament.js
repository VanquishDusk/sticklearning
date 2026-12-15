/* Stick Legends — auto-built tournament bracket.
   Each tournament draws SL.TOURNEY_SIZE (8) fighters at random from SL.Roster; if the roster is
   ever smaller and not a power of two, some fighters get a BYE straight into the next round. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, UI = SL.UI;
  const INK = SL.INK;

  const ARENA_ORDER = ['plane'];
  SL.TOURNEY_SIZE = SL.TOURNEY_SIZE || 8;

  class Tournament {
    constructor(opts) {
      // eight fighters per tournament, drawn at random from everyone who has been unlocked
      // (play mode: the fighter you play is always one of them)
      const you = opts && opts.you;
      let roster = U.shuffle(SL.Unlocks.available().filter((d) => d !== you)).slice(0, SL.TOURNEY_SIZE - (you ? 1 : 0));
      if (you) roster = U.shuffle(roster.concat([you]));
      let size = 2;
      while (size < roster.length) size *= 2;
      const pairs = size / 2, fights = roster.length - pairs; // first-round matches that are real fights
      const first = [];
      let k = 0;
      for (let i = 0; i < pairs; i++) {
        const a = roster[k++];
        const b = i < fights ? roster[k++] : null;
        first.push({ a, b });
      }
      // spread the byes through the bracket instead of bunching them on one side
      const order = U.shuffle(first.slice());
      this.size = size;
      this.R = Math.log2(size);
      this.rounds = [order.map((p, i) => ({ r: 0, i, a: p.a, b: p.b, w: null, bye: !p.b }))];
      for (let r = 1; r < this.R; r++) {
        const n = size >> (r + 1), arr = [];
        for (let i = 0; i < n; i++) arr.push({ r, i, a: null, b: null, w: null });
        this.rounds.push(arr);
      }
      this.champion = null;
      /** the fighter the player backed on the Bet screen (null = no bet) */
      this.bet = null;
      SL.Unlocks.begin(this);
      for (const m of this.rounds[0]) if (m.bye) this.record(m, m.a, { bye: true });
    }
    get entrants() { return this.rounds[0].reduce((n, m) => n + (m.b ? 2 : 1), 0); }
    roundName(r) {
      const left = this.R - r;
      if (left === 1) return 'GRAND FINAL';
      if (left === 2) return 'SEMIFINAL';
      if (left === 3) return 'QUARTERFINAL';
      return 'ROUND ' + (r + 1);
    }
    arenaFor(m) {
      if (m.r === this.R - 1) return 'plane';
      if (!m.arena) m.arena = ARENA_ORDER[(m.r + m.i) % ARENA_ORDER.length];
      return m.arena;
    }
    /** next unplayed match, in bracket order */
    current() {
      for (const round of this.rounds) for (const m of round) if (!m.w && m.a && m.b) return m;
      return null;
    }
    record(m, w, info) {
      m.w = w;
      m.info = info || null;
      if (m.r + 1 < this.R) {
        const nx = this.rounds[m.r + 1][m.i >> 1];
        if (m.i % 2 === 0) nx.a = w; else nx.b = w;
      } else this.champion = w;
    }
    /** resolve a match instantly without watching it (forfeits this tournament's unlocks) */
    simulate(m) {
      // in play mode only skipping your own fight costs anything: the CPUs' matches can be skipped freely
      const P = this.play;
      if (!(P && m.a !== P.you && m.b !== P.you)) SL.Unlocks.taint(this);
      const w = Math.random() < 0.5 ? m.a : m.b;
      this.record(m, w, { sim: true, hp: U.randi(8, 70), ult: Math.random() < 0.6 });
      return w;
    }
    done() { return !!this.champion; }

    // ---------------- drawing ----------------
    /** draw the bracket. hi = match to highlight */
    draw(ctx, t, hi) {
      const R = this.R;
      const top = 200, bottom = 540;
      const colW = R > 2 ? 150 : 210;
      const slotY = (j, n) => top + ((j + 0.5) / n) * (bottom - top);
      const lines = [];
      const boxes = [];
      for (let r = 0; r < R - 1; r++) {
        const round = this.rounds[r], n = round.length / 2;
        for (const m of round) {
          const side = m.i < n ? 0 : 1, j = side ? m.i - n : m.i;
          const x = side ? 1130 - r * colW : 150 + r * colW;
          const y = slotY(j, n);
          boxes.push({ m, x, y });
          const last = r + 1 >= R - 1;
          const nx = last ? 640 : side ? 1130 - (r + 1) * colW : 150 + (r + 1) * colW;
          const ny = last ? 390 : slotY(j >> 1, n / 2);
          lines.push({ x0: x + (side ? -95 : 95), y0: y, x1: nx + (side ? 95 : -95) * (last ? 1.25 : 1), y1: ny, col: m.w ? m.w.colors.main : null });
        }
      }
      ctx.lineJoin = 'round';
      for (const L of lines) {
        const mx = (L.x0 + L.x1) / 2;
        ctx.strokeStyle = L.col || '#c9c2b6';
        ctx.lineWidth = L.col ? 4 : 2.5;
        ctx.beginPath();
        ctx.moveTo(L.x0, L.y0);
        ctx.lineTo(mx, L.y0);
        ctx.lineTo(mx, L.y1);
        ctx.lineTo(L.x1, L.y1);
        ctx.stroke();
      }
      for (const b of boxes) this.drawMatch(ctx, b.m, b.x, b.y, t, b.m === hi);
      const fm = this.rounds[R - 1][0];
      this.drawFinal(ctx, fm, t, fm === hi);
      ctx.font = '700 16px ' + UI.FONT2;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8e897f';
      for (let r = 0; r < R - 1; r++) {
        ctx.fillText(this.roundName(r), 150 + r * colW, top - 40);
        ctx.fillText(this.roundName(r), 1130 - r * colW, top - 40);
      }
    }
    drawEntry(ctx, d, x, y, w, state, t) {
      // state: 'win' | 'lose' | 'pending' | 'empty' | 'bye'
      const h = 42;
      const L = x - w / 2;
      UI.slant(ctx, L, y - h / 2, w, h, 9, state === 'empty' || state === 'bye' ? 'rgba(255,255,255,0.5)' : '#fff', state === 'win' ? INK : '#a9a39a', state === 'win' ? 3.5 : 2);
      if (state === 'win') UI.slant(ctx, L + 2, y - h / 2 + 2, 12, h - 4, 4, d.colors.main);
      if (!d || state === 'bye') {
        ctx.font = 'italic 20px ' + UI.FONT;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#b9b4ab';
        ctx.fillText(state === 'bye' ? 'BYE' : '? ? ?', x, y + 7);
        return;
      }
      ctx.globalAlpha = state === 'lose' ? 0.4 : 1;
      UI.portrait(ctx, d, L + 32, y, 16, t, false);
      ctx.font = 'italic ' + (d.name.length > 10 ? 17 : 22) + 'px ' + UI.FONT;
      ctx.textAlign = 'left';
      ctx.fillStyle = state === 'win' ? d.colors.main : INK;
      ctx.fillText(d.name, L + 56, y + 7);
      ctx.globalAlpha = 1;
      // the fighter you play wears a red YOU tag
      if (this.play && d === this.play.you) {
        const cx = L + w - 26;
        UI.slant(ctx, cx - 22, y - 11, 44, 22, 5, '#d9362b', INK, 2);
        ctx.font = 'italic 14px ' + UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('YOU', cx, y + 5);
      }
      // the fighter you bet on wears a little red chip
      if (this.bet && d === this.bet) {
        const cx = L + w - 20;
        ctx.fillStyle = '#d9362b'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, y, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.arc(cx, y, 7, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = 'italic 12px ' + UI.FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText('★', cx, y + 4.5);
      }
      if (state === 'lose') {
        ctx.strokeStyle = '#d9362b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(L + 10, y + 4);
        ctx.lineTo(L + w - 10, y - 4);
        ctx.stroke();
      }
    }
    drawMatch(ctx, m, x, y, t, hi) {
      const w = 190;
      if (hi) this.drawHi(ctx, x, y, w + 30, 120, t);
      const st = (d) => (m.bye && !d ? 'bye' : !m.w ? (d ? 'pending' : 'empty') : m.w === d ? 'win' : 'lose');
      this.drawEntry(ctx, m.a, x, y - 25, w, st(m.a), t);
      this.drawEntry(ctx, m.b, x, y + 25, w, st(m.b), t);
      // a skipped match: a small cancel mark beside it (nothing could be earned from it)
      if (m.info && m.info.sim) drawCancel(ctx, m.i < this.rounds[m.r].length / 2 ? x - w / 2 - 16 : x + w / 2 + 16, y, 11);
    }
    /** dashed "up next" frame */
    drawHi(ctx, x, y, w, h, t) {
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 7]);
      ctx.lineDashOffset = -t * 30;
      ctx.strokeRect(x - w / 2, y - h / 2, w, h);
      ctx.restore();
      ctx.font = 'italic 20px ' + UI.FONT;
      ctx.textAlign = 'center';
      UI.slant(ctx, x - 36, y - h / 2 - 16, 72, 24, 6, INK);
      ctx.fillStyle = '#fff';
      ctx.fillText('NEXT', x, y - h / 2 + 3);
    }
    drawFinal(ctx, m, t, hi) {
      const x = 640, y = 390;
      drawTrophy(ctx, x, 236 + Math.sin(t * 2) * 4, this.champion ? this.champion.colors.main : null);
      UI.title(ctx, this.champion ? 'CHAMPION' : 'GRAND FINAL', x, 322, 34);
      if (hi) this.drawHi(ctx, x, y + 40, 280, 160, t);
      const st = (d) => (!m.w ? (d ? 'pending' : 'empty') : m.w === d ? 'win' : 'lose');
      this.drawEntry(ctx, m.a, x, y, 230, st(m.a), t);
      ctx.font = 'italic 28px ' + UI.FONT;
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.fillText('VS', x, y + 50);
      this.drawEntry(ctx, m.b, x, y + 80, 230, st(m.b), t);
      if (m.info && m.info.sim) drawCancel(ctx, x + 140, y + 40, 13);
    }
  }

  /** the cancel mark: a red ring with a slash through it */
  function drawCancel(ctx, x, y, r) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r + 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d9362b';
    ctx.lineWidth = Math.max(2.5, r * 0.3);
    ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y - r * 0.5); ctx.lineTo(x + r * 0.5, y + r * 0.5); ctx.stroke();
    ctx.restore();
  }
  SL.drawCancel = drawCancel;

  /** flat little trophy cup */
  function drawTrophy(ctx, x, y, ribbon) {
    ctx.save();
    ctx.translate(x, y);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    // handles
    ctx.beginPath();
    ctx.arc(-24, -14, 11, Math.PI * 0.5, Math.PI * 1.5);
    ctx.moveTo(24, -25);
    ctx.arc(24, -14, 11, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    // cup
    ctx.beginPath();
    ctx.moveTo(-26, -30);
    ctx.lineTo(26, -30);
    ctx.quadraticCurveTo(24, 6, 0, 10);
    ctx.quadraticCurveTo(-24, 6, -26, -30);
    ctx.closePath();
    ctx.fillStyle = '#f2c14e';
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(-4, 10, 8, 12);
    ctx.rect(-18, 22, 36, 9);
    ctx.fill();
    ctx.stroke();
    if (ribbon) {
      ctx.fillStyle = ribbon;
      ctx.beginPath();
      ctx.arc(0, -12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  SL.Tournament = Tournament;
})();
