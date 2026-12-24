/* Stick Legends — STORY MODE: the credits. One long page, everybody on it, and one last knock at the door. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, ST = SL.Story, RED = ST.RED, INK = SL.INK, F = ST.FONTS, { line, disc } = ST, GREEN = '#2c9b52', I = () => SL.Input;
  // id, what they did, dots (they came back), a pose, his note
  const L = [['kurtora', 'held it up', 0, 'up'], ['flaris', 'four hundred steps, twice a day', 0, 'slump'], ['maren', 'first', 1, 'up1'], ['mano', 'clapped for both sides', 1, 'up'], ['solis', 'said good morning', 0, 'wide'], ['volt', 'on time', 1, 'up1'], ['rumble', 'also on time', 1, 'wide'], ['tempo', 'eleven ways', 1, 'think'], ['sic', 'was good', 0, 'stand', 'Very good.'], ['grudu', 'Hm.', 0, 'sit'], ['fern', 'says he said it back', 0, 'offer'], ['superior', 'told nobody to fear', 1, 'hips'], ['sikle', 'Noted.', 0, 'stand'], ['shutter', 'in one, for once', 0, 'wide'], ['juko', 'on the second second', 0, 'hat'], ['masque', 'all the other parts', 0, 'offer'], ['somni', 'five more minutes', 1, 'asleep'], ['glyph', '> it is not null', 1, 'stand'], ['bit', 'WELL DONE', 1, 'up'], ['shin', 'stood', 0, 'stand', 'I could not move him.'], ['bringer', 'came to bits', 0, 'cross'], ['bigsword', 'put it down', 0, 'hips'], ['entropy', 'rolled a six', 1, 'laugh'], ['mixup', 'himself', 1, 'hold'], ['cryonyx', 'half of it', 0, 'stand', 'Signed.'], ['nyx', 'the rest of it', 0, 'stand'], ['neve', 'woke in spring', 0, 'up'], ['errata', 'a bad dream', 0, 'write'], ['obelus', '†', 0, 'sit', 'Hello.'], ['null', 'slot nine, and the book', 0, 'sit']];
  const TOP = 760, GAP = 172, END = TOP + 300 + L.length * GAP, TUNE = [0, 4, 7, 12, 11, 7, 4, 7, 5, 9, 12, 17, 16, 12, 9, 7];
  class StoryCredits {
    constructor() { this.t = 0; this.y = 0; this.P = null; this.beat = 0; this.n = 0; this.end = 0; this.out = false; }
    puppets() { this.P = L.map(([id, , , pose]) => { const d = ST.def(id); if (!d) return null; const p = new SL.Puppet(d, (d.tall || 1) * 0.95); p.snap(ST.G[pose] || ST.G.stand); p.bladeA = id === 'kurtora' ? 1 : 0; if (id === 'bigsword') p.fx.noSword = true; if (id === 'bit') p.fx.face = 'glad'; return p; }); }
    leave() { if (this.out) return; this.out = true; const back = () => SL.Game.go(new SL.Scenes.Story({ just: 'stet' })), won = SL.Unlocks.owed(); if (won.length && SL.Flow) SL.Flow.reveal(won, back); else back(); }
    update(dt) {
      this.t += dt; if (!this.P) this.puppets(); const i = I(), fast = i.hit('confirm') || i.keyPressed('KeyJ') || i.click(); if (i.hit('back') || i.hit('pause') || i.keyPressed('Tab')) { this.leave(); return; } if (fast) this.push = 0.5; this.push = Math.max(0, (this.push || 0) - dt);
      const last = END - 330; if (this.y < last) this.y = Math.min(last, this.y + dt * (this.push ? 520 : 92)); else { const was = this.end; this.end += dt; const e = this.end; for (const a of [4.2, 4.6, 5]) if (was < a && e >= a) { SL.Audio.play('thunk', 1, 0.6); SL.Audio.play('drum', 0.7, 0.55); } if (e > 6 && fast && e < 13) this.end = Math.max(e, e < 9.2 ? 9.2 : 13); if (this.end > 15.5) this.leave(); }
      this.beat -= dt; if (this.beat <= 0 && !this.end) { this.beat = 0.42; const s = TUNE[this.n++ % TUNE.length]; const A = SL.Audio, f = 392 * Math.pow(2, s / 12); if (A.ctx && !A.muted) A.tone(A.ctx.currentTime + 0.01, 0.9, { f0: f, gain: 0.05, attack: 0.005 }); }
    }
    draw(ctx) {
      if (!this.P) this.puppets(); SL.Game.vt(ctx); const t = this.t, Y = (y) => y - this.y; ctx.fillStyle = '#fbf8f0'; ctx.fillRect(-400, -400, 2080, 1520); ctx.strokeStyle = 'rgba(90,140,205,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); for (let y = -(this.y % 44); y < 760; y += 44) { ctx.moveTo(-400, y); ctx.lineTo(1680, y); } ctx.stroke(); line(ctx, [190, -10, 190, 730], 2.4, 'rgba(211,16,28,0.4)');
      const word = (s, x, y, z, c, al, f) => { ctx.font = z + 'px ' + (f || F.FELL); ctx.textAlign = al || 'center'; ctx.fillStyle = c || INK; ctx.fillText(s, x, y); return ctx.measureText(s).width; };
      if (Y(390) > -100) { const w = word('The end', 620, Y(390), 120); word('†', 640 + w / 2 + 16, Y(384), 120, RED); word('† There\'s more, further down.', 640, Y(660), 32, RED, 'center'); }
      word('with', 640, Y(TOP + 40), 36, '#8d8894');
      L.forEach(([id, what, dots, , note], i) => {
        const y = Y(TOP + 200 + i * GAP), d = ST.def(id); if (y < -60 || y > 900 || !d) return; const left = i % 2 === 0, X = left ? 400 : 900, tx = left ? 500 : 800, al = left ? 'left' : 'right', p = this.P[i], nm = ST.name(id);
        if (p) { p.resetRoot = true; p.place(X, y + 2 * Math.sin(t * 1.6 + i), left ? 1 : -1, true); p.update(1 / 60); p.draw(ctx); }
        const w = word(nm, tx, y - 58, 48, INK, al); if (dots) for (let j = 0; j < w / 17; j++) disc(ctx, left ? tx + 6 + j * 17 : tx - w + 6 + j * 17, y - 42, 4.4, GREEN, 0); word(what, tx, y - 8, 32, '#6b6560', al, F.NEAT); if (note) word('† ' + note, 1240, y - 84, 26, RED, 'right');
      });
      word('read by', 610, Y(END), 34, '#8d8894', 'right'); word('you', 650, Y(END), 62, INK, 'left'); const e = this.end; if (e > 0.6) for (let j = 0; j < Math.min(6, (e - 0.6) * 9); j++) disc(ctx, 656 + j * 17, Y(END) + 18, 5, GREEN, 0);
      // and somebody at the door
      if (e > 3) { ctx.globalAlpha = U.clamp(e - 3, 0, 1); ctx.fillStyle = '#120a20'; ctx.fillRect(-400, -400, 2080, 1520); const say = (s, x, y, a, z, c) => { if (e < a) return; ctx.globalAlpha = U.clamp((e - a) * 3, 0, 1); word(s, x, y, z, c, 'center'); }; const o = U.ease.inOut(U.clamp((e - 9.6) / 1.4, 0, 1)); if (o > 0) { ctx.globalAlpha = 1; const h = 108 * o; ctx.fillStyle = '#ffd9f4'; ctx.beginPath(); ctx.moveTo(390, 250); ctx.quadraticCurveTo(640, 250 - h * 1.7, 890, 250); ctx.quadraticCurveTo(640, 250 + h * 1.7, 390, 250); ctx.fill(); ctx.save(); ctx.clip(); disc(ctx, 640 + 26 * Math.sin(t * 0.8), 250, 74, '#8b3fd0', 7); disc(ctx, 640 + 30 * Math.sin(t * 0.8), 250, 32, INK, 0); ctx.restore(); } say('“Nobody\'s—”', 640, 430, 6, 46, '#c79bff'); say('“...It\'s open.”', 640, 500, 9.2, 46, '#c79bff'); say('“Wipe your feet.”', 640, 570, 12, 46, '#ff9be8'); if (e > 14.6) { ctx.globalAlpha = U.clamp((e - 14.6) * 1.4, 0, 1); ctx.fillStyle = INK; ctx.fillRect(-400, -400, 2080, 1520); } ctx.globalAlpha = 1; } else { ctx.font = '700 17px ' + SL.UI.FONT2; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(28,27,31,0.45)'; ctx.fillText(I().touchMode ? 'TAP: FASTER' : 'J: FASTER    ESC: SKIP', 1256, 706); }
    }
  }
  SL.Scenes.StoryCredits = StoryCredits;
})();
