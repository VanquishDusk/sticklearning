/* Stick Legends — cinematic cutscene player (champion endings) + drawing helpers for shots */
(function () {
  'use strict';
  const SL = window.SL, U = SL.U, FX = SL.FX, Art = SL.Art, UI = SL.UI;
  const Au = () => SL.Audio;

  // ---------------- unlocked endings (saved in the browser) ----------------
  SL.Endings = {
    KEY: 'sl_endings',
    all() {
      try { return JSON.parse(localStorage.getItem(this.KEY)) || []; } catch (e) { return []; }
    },
    has(id) { return this.all().indexOf(id) >= 0; },
    unlock(id) {
      const a = this.all();
      if (a.indexOf(id) < 0) {
        a.push(id);
        try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) { /* private mode */ }
      }
    },
  };

  // ---------------- actor: a puppet that can walk / run / pose in a shot ----------------
  class Actor {
    constructor(def, scale) {
      this.def = def;
      this.p = new SL.Puppet(def, scale || 1);
      this.tmp = new Array(SL.NP).fill(0);
      this.x = 0; this.y = 0; this.f = 1; this.grounded = true; this.ph = Math.random() * 6;
      this.alpha = 1;
    }
    at(x, y, f, grounded) {
      this.x = x; this.y = y;
      if (f) this.f = f;
      this.grounded = grounded !== false;
      this.p.resetRoot = true;
      return this;
    }
    snap(pose) { this.p.snap(pose); return this; }
    pose(pose, k) { this.p.set(pose, k || 10); return this; }
    walk(dt, speed) {
      this.ph += (dt * speed * 0.072) / this.p.scale;
      SL.walkPose(this.tmp, this.ph);
      this.p.set(this.tmp, 999);
      this.x += this.f * speed * dt;
      return this;
    }
    run(dt, speed) {
      this.ph += (dt * speed * 0.045) / this.p.scale;
      SL.runPose(this.tmp, this.ph, 1);
      this.p.set(this.tmp, 999);
      this.x += this.f * speed * dt;
      return this;
    }
    /** idle sway on top of a pose */
    breathe(pose, t, amt) {
      SL.copyPose(this.tmp, pose);
      this.tmp[0] += Math.sin(t * 2.2) * 0.025 * (amt || 1);
      this.tmp[2] += Math.sin(t * 2.2 + 0.4) * 0.04 * (amt || 1);
      this.tmp[4] -= Math.sin(t * 2.2 + 0.4) * 0.04 * (amt || 1);
      this.p.set(this.tmp, 8);
      return this;
    }
    update(dt) {
      this.p.place(this.x, this.y, this.f, this.grounded);
      this.p.alpha = this.alpha;
      this.p.update(dt);
      return this;
    }
    draw(ctx, o) { this.p.draw(ctx, o); }
    get J() { return this.p.J; }
  }

  const C = (SL.Cine = {
    Actor,
    /** world camera: (x,y) at screen centre, zoom z */
    cam(ctx, x, y, z, rot) {
      ctx.translate(640, 360);
      if (rot) ctx.rotate(rot);
      ctx.scale(z, z);
      ctx.translate(-x, -y);
    },
    /** a plain stickman definition for extras (villagers, kids...) */
    civ(o) {
      o = o || {};
      return {
        id: 'npc',
        style: {
          body: o.body || '#1b1720', bodyBack: o.bodyBack || '#2a2530', rim: o.rim || '#c9b9a8', rimBack: o.rimBack || '#7a6d62',
          eye: o.eye || '#ffffff', eyeRGB: o.eyeRGB || '255,240,220', glowRGB: o.glowRGB || '255,200,150', width: o.width || 4.6,
        },
        colors: { main: '#888', light: '#ccc', dark: '#333' },
        poses: {},
        scarf: o.scarf || null,
        decor: o.decor || null,
      };
    },
    fx(ctx) {
      FX.draw(ctx, 0);
      FX.draw(ctx, 1);
      FX.drawOverlay(ctx);
    },
    /** the tournament prize: a faceted gem that burns with the champion's colour */
    heart(ctx, x, y, r, t, rgb, alpha) {
      alpha = alpha === undefined ? 1 : alpha;
      const pulse = 1 + Math.sin(t * 5) * 0.06;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.75 * alpha;
      ctx.drawImage(SL.glow(rgb, false), x - r * 5 * pulse, y - r * 5 * pulse, r * 10 * pulse, r * 10 * pulse);
      ctx.globalAlpha = 0.9 * alpha;
      ctx.drawImage(SL.glow(rgb, true), x - r * 2, y - r * 2, r * 4, r * 4);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(r / 20, r / 20);
      const g = ctx.createLinearGradient(-20, -26, 20, 26);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.45, 'rgb(' + rgb + ')');
      g.addColorStop(1, '#2a0d3a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, -26); ctx.lineTo(20, -8); ctx.lineTo(12, 22); ctx.lineTo(0, 28); ctx.lineTo(-12, 22); ctx.lineTo(-20, -8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-20, -8); ctx.lineTo(0, 0); ctx.lineTo(20, -8);
      ctx.moveTo(0, -26); ctx.lineTo(0, 28);
      ctx.moveTo(-12, 22); ctx.lineTo(0, 0); ctx.lineTo(12, 22);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.moveTo(-14, -9); ctx.lineTo(-4, -20); ctx.lineTo(-6, -6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.globalAlpha = 1;
    },
    firework(x, y, rgb, n) {
      n = n || 46;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.1, sp = U.rand(240, 420);
        FX.add({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, ay: 260, drag: 1.6, life: U.rand(0.9, 1.4), size: 5, size1: 2, color: rgb, layer: 0, len: 1.6 });
      }
      FX.add({ type: 'hot', x, y, life: 0.4, size: 90, size1: 140, color: rgb, layer: 0, alpha: 0.6 });
    },
    confetti(x0, x1, y, n) {
      const cols = ['255,90,90', '255,210,80', '120,220,255', '170,255,150', '255,140,230', '255,255,255'];
      for (let i = 0; i < n; i++) {
        FX.add({ type: 'petal', x: U.rand(x0, x1), y: y + U.rand(-60, 0), vx: U.rand(-40, 40), vy: U.rand(60, 140), life: U.rand(3, 5), size: U.rand(4, 7), rot: Math.random() * 6, vr: U.rand(-6, 6), color: U.pick(cols), add: false, layer: 1 });
      }
    },
    /** screen-space falling snow / ash / petals, persistent per shot */
    makeFall(n, o) {
      const a = [];
      for (let i = 0; i < n; i++) a.push({ x: Math.random() * 1400 - 60, y: Math.random() * 760 - 20, z: 0.3 + Math.random() * 1, ph: Math.random() * 6 });
      return { a, o };
    },
    fall(ctx, F, _dt, t) {
      const o = F.o;
      const dt = F.lt === undefined ? 0 : U.clamp(t - F.lt, 0, 0.1);
      F.lt = t;
      ctx.fillStyle = o.color || '#fff';
      for (const p of F.a) {
        p.x += ((o.wind || 0) + Math.sin(t * 1.3 + p.ph) * (o.sway || 20)) * p.z * dt;
        p.y += (o.speed || 60) * p.z * dt;
        if (p.y > 740) { p.y = -10; p.x = Math.random() * 1400 - 60; }
        if (p.x > 1350) p.x -= 1420;
        if (p.x < -70) p.x += 1420;
        ctx.globalAlpha = (o.alpha || 0.8) * Math.min(1, p.z);
        if (o.streak) {
          ctx.fillRect(p.x, p.y, (o.wind || 0) * 0.03 * p.z + 1.2, 1.4 * p.z + 0.6);
        } else if (o.petal) {
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, 4 * p.z, 2 * p.z * Math.abs(Math.sin(t * 2 + p.ph)) + 0.5, t + p.ph, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, (o.size || 2) * p.z, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    },
    /** soft spotlight cone */
    spot(ctx, x, y, ang, len, w, rgb, a) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      const g = ctx.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.lineTo(w, len); ctx.lineTo(-w, len);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    /** colour wash over the whole frame */
    wash(ctx, rgb, a, op) {
      if (a <= 0) return;
      ctx.globalCompositeOperation = op || 'source-over';
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgb(' + rgb + ')';
      ctx.fillRect(0, 0, 1280, 720);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },
    /** light bloom at a screen point */
    bloom(ctx, x, y, r, rgb, a) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a;
      ctx.drawImage(SL.glow(rgb, false), x - r, y - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    },
    /** simple tiled-roof house silhouette */
    house(ctx, x, y, w, h, wall, roof, windowRGB, lit) {
      ctx.fillStyle = wall;
      ctx.fillRect(x - w / 2, y - h, w, h);
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 - 18, y - h + 4);
      ctx.quadraticCurveTo(x - w / 4, y - h - 8, x, y - h - h * 0.55);
      ctx.quadraticCurveTo(x + w / 4, y - h - 8, x + w / 2 + 18, y - h + 4);
      ctx.closePath();
      ctx.fill();
      if (windowRGB) {
        ctx.fillStyle = 'rgba(' + windowRGB + ',' + (0.25 + 0.75 * lit) + ')';
        ctx.fillRect(x - w * 0.3, y - h * 0.65, w * 0.18, h * 0.28);
        ctx.fillRect(x + w * 0.12, y - h * 0.65, w * 0.18, h * 0.28);
        if (lit > 0.05) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = lit * 0.5;
          ctx.drawImage(SL.glow(windowRGB, false), x - w * 0.7, y - h * 1.1, w * 1.4, h * 1.1);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    },
    /** floating paper lantern */
    lantern(ctx, x, y, s, t, seed) {
      const fl = 0.85 + 0.15 * Math.sin(t * 9 + seed * 7);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.5 * fl;
      ctx.drawImage(SL.glow('255,160,60', false), x - 26 * s, y - 30 * s, 52 * s, 60 * s);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const g = ctx.createLinearGradient(0, y - 11 * s, 0, y + 11 * s);
      g.addColorStop(0, '#ffe08a');
      g.addColorStop(1, '#ff7a2a');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - 7 * s, y - 11 * s);
      ctx.lineTo(x + 7 * s, y - 11 * s);
      ctx.lineTo(x + 5 * s, y + 11 * s);
      ctx.lineTo(x - 5 * s, y + 11 * s);
      ctx.closePath();
      ctx.fill();
    },
  });

  // ---------------- the player ----------------
  const BAR = 62;
  class Cutscene {
    /** story: { id, title, def, music, shots: [{ dur, cap, init(S), update(S,t,dt), draw(ctx,S,t), fadeIn, fadeOut }] } */
    constructor(story, o) {
      this.story = story;
      this.o = o || {};
      this.i = -1;
      this.t = 0;
      this.T = 0;
      this.skipHold = 0;
      this.state = 'play';
      this.cardT = 0;
      this.done = false;
      FX.reset();
      Au().playMusic(story.music || 'ending');
      this.next();
    }
    next() {
      this.i++;
      if (this.i >= this.story.shots.length) {
        this.state = 'card';
        this.cardT = 0;
        FX.reset();
        SL.Endings.unlock(this.story.id);
        Au().play('chime');
        this.cardPup = new SL.Puppet(this.story.def, 2.3);
        const K = this.story.def.K || {};
        this.cardPup.snap(K.victory || SL.POSES.stand);
        this.cardPup.glow = 0.8;
        return;
      }
      this.shot = this.story.shots[this.i];
      this.t = 0;
      this.S = { t: 0 };
      FX.reset();
      if (this.shot.init) this.shot.init(this.S);
    }
    skip() {
      this.i = this.story.shots.length - 1;
      this.next();
    }
    update(dt) {
      const I = SL.Input;
      this.T += dt;
      if (UI.muteClick()) return;
      if (this.state === 'play') {
        const hold = I.held('confirm') || I.held('attack');
        this.skipHold = hold ? this.skipHold + dt : Math.max(0, this.skipHold - dt * 3);
        const clickSkip = I.mouse.clicked && UI.inRect(I.mouse.x, I.mouse.y, { x: 1100, y: 70, w: 160, h: 36 });
        if (clickSkip) I.mouse.clicked = false;
        if (I.hit('back') || this.skipHold > 0.9 || clickSkip) {
          this.skipHold = 0;
          Au().play('back');
          this.skip();
          return;
        }
        this.t += dt;
        this.S.t = this.t;
        if (this.shot.update) this.shot.update(this.S, this.t, dt);
        FX.update(dt);
        if (this.t >= this.shot.dur) this.next();
      } else {
        this.cardT += dt;
        this.cardPup.t += dt;
        this.cardPup.place(980, 600, -1, true);
        this.cardPup.update(dt);
        if (Math.random() < dt * 14) {
          const d = this.story.def;
          FX.add({ type: d.element === 'fire' ? 'ember' : 'flake', x: U.rand(0, 1280), y: 740, vx: U.rand(-20, 20), vy: U.rand(-90, -40), life: 6, size: U.rand(1.5, 3.5), color: d.element === 'fire' ? '255,170,70' : '220,245,255', layer: 0, add: d.element === 'fire' });
        }
        FX.update(dt);
        if (this.cardT > 1.4 && (I.hit('confirm') || I.click() || I.hit('back') || I.hit('attack'))) {
          if (!this.done) {
            this.done = true;
            Au().play('select');
            if (this.o.onDone) this.o.onDone();
          }
        }
      }
    }
    draw(ctx) {
      if (this.state === 'card') { this.drawCard(ctx); return; }
      const sh = this.shot, t = this.t;
      ctx.save();
      sh.draw(ctx, this.S, t);
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      // dip to black between shots
      const fi = sh.fadeIn === false ? 1 : U.clamp(t / 0.55, 0, 1);
      const fo = sh.fadeOut === false ? 1 : U.clamp((sh.dur - t) / 0.55, 0, 1);
      const a = 1 - Math.min(fi, fo);
      if (a > 0.001) {
        ctx.fillStyle = 'rgba(0,0,0,' + a + ')';
        ctx.fillRect(0, 0, 1280, 720);
      }
      // cinematic bars
      const bh = BAR * U.ease.out(Math.min(1, this.T * 1.5));
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, 1280, bh);
      ctx.fillRect(0, 720 - bh, 1280, bh);
      this.drawCaption(ctx, sh, t, Math.min(fi, fo));
      // skip
      ctx.font = '700 15px ' + UI.FONT2;
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,255,255,' + (0.45 + 0.4 * Math.min(1, this.skipHold * 2)) + ')';
      ctx.fillText(SL.Input.touchMode ? 'TAP HERE TO SKIP ▶▶' : 'HOLD ENTER / ESC TO SKIP ▶▶', 1250, 92);
      if (this.skipHold > 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillRect(1250 - 200 * Math.min(1, this.skipHold / 0.9), 98, 200 * Math.min(1, this.skipHold / 0.9), 2);
      }
      // chapter dots
      const n = this.story.shots.length;
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = i === this.i ? '#fff' : 'rgba(255,255,255,0.3)';
        ctx.fillRect(640 - n * 11 + i * 22, 28, 14, 3);
      }
      UI.drawMute(ctx);
    }
    drawCaption(ctx, sh, t, vis) {
      if (!sh.cap) return;
      const shown = Math.floor(Math.max(0, t - 0.45) * 48);
      if (shown <= 0) return;
      const txt = sh.cap.slice(0, shown);
      ctx.font = '600 25px ' + UI.FONT2;
      ctx.textAlign = 'center';
      // wrap
      const words = txt.split(' '), lines = [];
      let line = '';
      for (const w of words) {
        const test = line ? line + ' ' + w : w;
        if (ctx.measureText(test).width > 980 && line) { lines.push(line); line = w; } else line = test;
      }
      lines.push(line);
      const y0 = 720 - BAR - 18 - (lines.length - 1) * 30;
      const g = ctx.createLinearGradient(0, y0 - 50, 0, 720 - BAR);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,' + 0.55 * vis + ')');
      ctx.fillStyle = g;
      ctx.fillRect(0, y0 - 50, 1280, 720 - BAR - y0 + 50);
      ctx.globalAlpha = vis;
      lines.forEach(function (l, i) {
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 5;
        ctx.strokeText(l, 640, y0 + i * 30);
        ctx.fillStyle = '#fff';
        ctx.fillText(l, 640, y0 + i * 30);
      });
      ctx.globalAlpha = 1;
    }
    drawCard(ctx) {
      const d = this.story.def, t = this.cardT;
      const g = ctx.createLinearGradient(0, 0, 0, 720);
      g.addColorStop(0, d.colors.dark);
      g.addColorStop(1, '#05030a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1280, 720);
      C.bloom(ctx, 980, 420, 520, d.style.glowRGB, 0.35 + 0.05 * Math.sin(t * 2));
      // giant kanji
      ctx.globalAlpha = 0.1 * Math.min(1, t);
      ctx.font = '900 520px ' + UI.JP;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText(d.kanji, 980, 590);
      ctx.globalAlpha = 1;
      FX.draw(ctx, 0);
      this.cardPup.draw(ctx);
      const k = U.ease.outBack(Math.min(1, t / 0.6));
      ctx.save();
      ctx.translate(90 - (1 - k) * 200, 0);
      ctx.font = '700 22px ' + UI.FONT2;
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText(d.name + ' — ENDING', 0, 230);
      UI.title(ctx, this.story.title, 0, 310, 62, { align: 'left', grad: [[0, '#ffffff'], [0.5, d.colors.light], [1, d.colors.main]] });
      ctx.font = 'italic 74px ' + UI.FONT;
      ctx.fillStyle = 'rgba(255,255,255,' + U.clamp((t - 0.8) * 2, 0, 1) + ')';
      ctx.fillText('THE END', 0, 420);
      ctx.restore();
      if (t > 1.2) {
        ctx.globalAlpha = U.clamp((t - 1.2) * 2, 0, 1);
        UI.slant(ctx, 80, 470, 470, 44, 12, 'rgba(0,0,0,0.45)', 'rgba(255,255,255,0.35)', 1.5);
        ctx.font = '700 19px ' + UI.FONT2;
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'left';
        ctx.fillText('★ ENDING UNLOCKED — rewatch it in the Gallery', 102, 499);
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 4);
        ctx.font = '700 20px ' + UI.FONT2;
        ctx.fillStyle = '#fff';
        ctx.fillText(SL.Input.touchMode ? 'TAP TO CONTINUE' : 'PRESS ENTER TO CONTINUE', 90, 600);
        ctx.globalAlpha = 1;
      }
      UI.drawMute(ctx);
    }
  }
  SL.Cutscene = Cutscene;
})();
