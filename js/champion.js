/* Stick Legends — THE CHAMPION: what makes a champion fight a champion fight.
   Same stickman, same health as you, but he fights like he's won it before:
     - he's sharper than a Hard CPU, and he hits back the moment he's done guarding
     - he READS you: lean on the same move and he starts guarding it, or isn't there. Mix it up and he forgets
     - at two thirds of his health he AWAKENS, and at one third he gives you everything: each time he blasts you off him, hits
       harder and gets his moves back faster, and for the last third his ultimate comes back too
     - he breaks out of a string that goes on too long (not often)
   Match makes one of these when o.champ is set; the CPU side is always fighters[1]. */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, TAU = Math.PI * 2, GOLD = '255,205,96';
  const Au = () => SL.Audio;
  SL.AI_LEVELS.champion = { react: 0.15, block: 0.42, dodge: 0.32, aggr: 0.9, combo: 0.92, ult: 1, abil: 0.92, read: 0.8 };
  /** stage by stage: how hard he hits, how much he takes, how fast his moves come back */
  const STAGE = [{ dmg: 0.94, take: 1.08, cd: 1 }, { dmg: 1, take: 1.05, cd: 1.12 }, { dmg: 1.08, take: 1, cd: 1.3 }];
  const AT = [2 / 3, 1 / 3];   // where the next stage starts
  const BREAK_N = 9, BREAK_CD = 18;

  const mk0 = SL.moodK;
  SL.moodK = function (f, k) { const c = f && f.champ; return mk0(f, k) * (c && c[k] !== undefined ? c[k] : 1); };

  /** a CPU that remembers what you like to do */
  class ChampAI extends SL.AIController {
    constructor(f) { super(f, 'champion'); this.seen = {}; this.tok = null; this.key = null; this.was = ''; this.said = 0; this.reads = 0; this.holdUlt = 0; }
    /** what they're doing now, as a habit: 'j' the string, 'air' a swing from the air, 'a2' the third special, 'd' a dash */
    static act(o) { return o.state === 'attack' ? (o.atkAir ? ['air', o.atk] : o.atkI === 0 ? ['j', 'j'] : null) : o.state === 'ability' ? ['a' + o.abI, o.d] : o.state === 'dash' ? ['d', 'd'] : null; }
    known(k) { return U.clamp(((this.seen[k] || 0) - 1.7) * 0.2, 0, k === 'j' ? 0.4 : 0.6); }
    lv() {
      const L = super.lv(), r = this.key ? this.known(this.key) : 0; if (r <= 0) return L;
      return Object.assign({}, L, { block: Math.min(0.82, L.block + r * 0.5), dodge: L.dodge + r * 0.25 });
    }
    update(dt) {
      const f = this.f, o = f.opp; this.said -= dt; this.holdUlt -= dt;
      if (o) {
        const A = ChampAI.act(o), fresh = A && (A[1] !== this.tok);
        if (!A && o.isFree()) { this.tok = null; this.key = null; }
        if (fresh) { this.tok = A[1]; this.key = A[0]; const k = A[0]; if (k !== 'd') { for (const q in this.seen) if (q !== k) this.seen[q] *= 0.72; this.seen[k] = Math.min(5, (this.seen[k] || 0) + 1); this.answerHabit(k, o); } }
      }
      super.update(dt);
      // out of a guard, and straight back at them
      const b = this.was === 'blockstun'; this.was = f.state;
      if (b && f.isFree() && o && o.hp > 0 && !(f.blind > 0) && Math.random() < 0.75) { const dist = Math.abs(o.x - f.x); if (dist < this.reach + 6 && Math.abs(o.y - f.y) < 70 && this.openIn() <= 0) { this.blockT = 0; f.in.down = false; this.melee(); } }
    }
    /** that one again: he's had his guard up since before you started */
    answerHabit(k, o) {
      const f = this.f, r = this.known(k); if (r <= 0 || Math.random() > r || !f.isFree() || f.blind > 0 || f.hp <= 0) return;
      const dist = Math.abs(o.x - f.x), dir = U.sign(o.x - f.x) || 1, W = o.state === 'ability' && o.ab && o.ab.warn;
      if (o.state === 'ability' && o.ab && o.ab.ai && (o.ab.ai.stance || o.ab.ai.setup)) return;
      if (W && dist < W.range) this.answer(W, dist, dir);
      else if (dist < 240 && (f.onGround || f.hovering())) { if (Math.random() < 0.7) { this.blockT = 0.42; this.mx = 0; this.press('down', true); } else { this.mx = dist < 120 ? dir : -dir; this.press('dash'); } } else return;
      this.next = Math.max(this.next, 0.2); this.reads++;
      if (this.said <= 0) { this.said = 5; FX.text(f.x, f.y - 165, 'READ YOU!', '#ffe08a', 26); }
    }
    /** he lets you get your feet back under you first */
    press(k, v, force) { if (k === 'ult' && this.holdUlt > 0) return; return super.press(k, v, force); }
    think() {
      const f = this.f, o = f.opp;
      // the ultimate doesn't wait for a rainy day: off a hit, as soon as it's there
      if (o && o.hp > 0 && f.isFree() && f.canUlt() && !(this.holdUlt > 0) && this.openIn() <= 0 && !(f.blind > 0) && (o.state === 'hurt' || o.state === 'launched' || Math.random() < 0.12)) { this.press('ult'); return; }
      super.think();
    }
  }
  SL.ChampAI = ChampAI;

  /** the champion himself: an entity, so it runs and draws with the match */
  class Champion {
    constructor(f, m) {
      this.kind = 'fx'; this.layer = 'back'; this.dead = false; this.f = f; this.owner = null; this.m = m; this.t = 0; this.stage = 1; this.cool = 6; this.breaks = 0; this.glow = 0; this.say = -1; this.reads = 0;
      this.rgb = f.def.trailRGB || f.def.elementRGB || GOLD; f.champ = Object.assign({}, STAGE[0]); f.ctrl = new ChampAI(f);
    }
    update(dt, m) {
      const f = this.f; this.t += dt; this.glow = U.damp(this.glow, f.hp > 0 && !m.kill && m.phase !== 'result' ? [0.25, 0.7, 1][this.stage - 1] : 0, 3, dt);
      // MIXUP hands himself a new brain with every shape he takes
      if (f.ctrl && !(f.ctrl instanceof ChampAI) && f !== m.player && m.phase === 'fight') { const s = this.brain; f.ctrl = new ChampAI(f); if (s) f.ctrl.seen = s.seen; }
      if (f.ctrl instanceof ChampAI && f.ctrl !== this.brain) { this.brain = f.ctrl; this.r0 = this.reads; } if (this.brain) this.reads = (this.r0 || 0) + this.brain.reads;
      if (m.phase !== 'fight' || f.hp <= 0) return;
      // the overhaul's own one-off escape would be one too many
      if (SL.OV && SL.OV.st) SL.OV.st(f).bursts = 1;
      const K = f.champ; if (K.cd > 1) for (let i = 0; i < f.cds.length; i++) if (f.cds[i] > 0) f.cds[i] = Math.max(0, f.cds[i] - dt * (K.cd - 1));
      if (this.stage < 3 && f.hp / f.maxHp <= AT[this.stage - 1] && !m.timeStop && f.state !== 'ult' && f.state !== 'strung') { this.awaken(m); return; }
      this.cool -= dt; const o = f.opp;
      if (this.cool <= 0 && o && (f.state === 'hurt' || f.state === 'launched') && o.combo >= BREAK_N && !m.timeStop && Math.random() < dt * 3) { this.cool = BREAK_CD; this.breaks++; this.pulse(m, 0.6); FX.text(f.x, f.y - 170, 'BREAK!', '#ffe08a', 30); }
      if (this.stage === 3) f.ghost(0.05);
      if (Math.random() < dt * [0, 14, 26][this.stage - 1]) FX.add({ type: 'mote', x: f.x + U.rand(-34, 34), y: f.y - U.rand(0, 90), vx: U.rand(-16, 16), vy: -U.rand(90, 220), life: U.rand(0.4, 0.8), size: U.rand(2.5, 4.5), rot: Math.random() * 6, vr: 7, color: Math.random() < 0.5 ? GOLD : this.rgb, add: false });
    }
    awaken(m) {
      const f = this.f; while (this.stage < 3 && f.hp / f.maxHp <= AT[this.stage - 1]) this.stage++;
      Object.assign(f.champ, STAGE[this.stage - 1]); this.cool = Math.max(this.cool, 6);
      for (let i = 0; i < f.cds.length; i++) f.cds[i] = Math.min(f.cds[i], 0.8);
      const last = this.stage === 3; if (last) f.ultUsed = false; if (this.brain) this.brain.holdUlt = 2.5;
      this.pulse(m, 1); m.as.hype = 1;
      m.announce(last ? 'NO HOLDING BACK' : 'THE CHAMPION AWAKENS', { size: 66, life: 1.5, y: 210, grad: [[0, '#ffffff'], [0.5, '#ffe08a'], [1, '#d9942a']] });
      Au().play('taiko', 1); Au().play('cheer', 0.7);
    }
    /** out of whatever he's caught in, and you go flying */
    pulse(m, k) {
      const f = this.f, o = m.opp(f), x = f.x, y = f.y - 56;
      if (f.state === 'frozen') { const EN = SL.Encase && SL.Encase[f.encase]; if (EN && EN.out) EN.out(f); }
      f.interrupt(); f.frozen = f.daze = f.floatT = f.crushT = f.mire = f.blind = f.sealed = f.chill = f.shock = 0; f.buf = null; f.spin = f.spinV = 0; f.toFree();
      f.vx = 0; if (!f.onGround) f.vy = -300; f.inv = Math.max(f.inv, 0.55); f.dashCd = 0;
      if (o && (o.state === 'attack' || o.state === 'dash' || (o.state === 'ability' && Math.abs(o.x - f.x) < 220))) { o.interrupt(); o.toFree(); }
      f.hitbox({ life: 0.1, flip: false, ox: 0, oy: -56, hw: 190 * (0.7 + 0.3 * k), hh: 130, dmg: 5, kb: [680, -160], stun: 0.32, heavy: true, unblockable: true, kbDir: undefined });
      for (const [r, c, w, l] of [[280, this.rgb, 14, 0.42], [210, GOLD, 9, 0.34], [150, '255,255,255', 6, 0.26]]) FX.ring(x, y, { r0: 16, r1: r * (0.6 + 0.4 * k), life: l, color: c, w });
      FX.sparks(x, y, Math.round(34 * k), GOLD, undefined, 0, 1000); FX.dust(x, 0, 10);
      m.flash('255,240,205', 0.38 * k); m.hitstop = Math.max(m.hitstop, 0.09); m.cam.shake(14 * k); m.cam.zoomPunch(0.08 * k); Au().play('boom', 0.9); Au().play('sonic', 0.5);
    }
    /** the light behind him */
    draw(ctx, m) {
      const f = this.f, g = this.glow; if (g < 0.02 || (f.kv && f.kv.hide)) return;
      const x = f.x, y = f.y - 62, r = 60 + 46 * g + Math.sin(this.t * 5) * 4; ctx.save();
      const G = ctx.createRadialGradient(x, y, 6, x, y, r * 1.5); G.addColorStop(0, 'rgba(' + GOLD + ',' + 0.5 * g + ')'); G.addColorStop(0.5, 'rgba(' + this.rgb + ',' + 0.2 * g + ')'); G.addColorStop(1, 'rgba(' + this.rgb + ',0)');
      ctx.fillStyle = G; ctx.beginPath(); ctx.arc(x, y, r * 1.5, 0, TAU); ctx.fill();
      if (this.stage > 1) { ctx.translate(x, y); ctx.fillStyle = 'rgba(' + GOLD + ',' + 0.3 * g + ')'; for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + this.t * 0.5, L = r * (1.15 + 0.35 * Math.sin(this.t * 3 + i * 2.1)); ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.11) * 26, Math.sin(a - 0.11) * 26); ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); ctx.lineTo(Math.cos(a + 0.11) * 26, Math.sin(a + 0.11) * 26); ctx.closePath(); ctx.fill(); } }
      ctx.restore();
    }
    /** on his health bar: a gold stud where each stage starts, gone dark once it has */
    drawStuds(ctx, bx, by, bw, bh, left) {
      AT.forEach((k, i) => { const x = left ? bx + bw * k : bx + bw * (1 - k); ctx.save(); ctx.translate(x, by + bh / 2); ctx.rotate(Math.PI / 4); ctx.fillStyle = this.stage > i + 1 ? '#6d655a' : '#ffcf5a'; ctx.strokeStyle = SL.INK; ctx.lineWidth = 2.5; ctx.fillRect(-7, -7, 14, 14); ctx.strokeRect(-7, -7, 14, 14); ctx.restore(); });
    }
  }
  SL.Champion = Champion;
})();
