// hazards.js — the things between the turkey and freedom.
// One job: spawn, move, draw and collide the obstacles and the corn.
// Obstacles: fence and hay bale (jump them), mud puddle (slows you),
// swinging carving knife and oven flames (kitchen stage, lose a life).
// Corn: a tasty distraction that slows the farmer down.

import { GAME, GROUND_Y, PALETTE } from './config.js';

// Kinds and what they do on a hit.
const KINDS = {
  fence: { w: 26, h: 52, hit: 'stumble' },
  hay: { w: 64, h: 46, hit: 'stumble', hide: true }, // also a hiding spot
  mud: { w: 90, h: 14, hit: 'slow' },
  knife: { w: 30, h: 74, hit: 'hurt' },
  oven: { w: 96, h: 88, hit: 'hurt' },
  pot: { w: 56, h: 44, hit: 'stumble' },
};

function stageObstacles(stage) {
  // Farmyard: fences, hay, mud. Barn: more hay and pots. Kitchen: knives, ovens, pots.
  if (stage === 0) return ['fence', 'fence', 'hay', 'mud', 'fence', 'hay'];
  if (stage === 1) return ['hay', 'pot', 'fence', 'hay', 'mud', 'pot', 'hay'];
  return ['knife', 'oven', 'pot', 'knife', 'oven', 'knife', 'pot'];
}

export class Hazards {
  constructor() {
    this.obstacles = [];
    this.corns = [];
    this.nextSpawnX = 700;
    this.time = 0;
  }

  reset() {
    this.obstacles = [];
    this.corns = [];
    this.nextSpawnX = 700;
    this.time = 0;
  }

  spawnFor(distanceM, stage) {
    const pool = stageObstacles(stage);
    const kind = pool[Math.floor(Math.random() * pool.length)];
    const def = KINDS[kind];
    this.obstacles.push({
      kind,
      x: this.nextSpawnX,
      y: GROUND_Y - def.h,
      w: def.w,
      h: def.h,
      phase: Math.random() * Math.PI * 2, // knife swing phase
      passed: false,
    });
    // Corn sometimes trails an obstacle as a reward for jumping it well.
    if (Math.random() < 0.55) {
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        this.corns.push({
          x: this.nextSpawnX + 40 + i * 36,
          y: GROUND_Y - 90 - (i % 2) * 26,
          taken: false,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
    const gap = GAME.spawnGapMin + Math.random() * (GAME.spawnGapMax - GAME.spawnGapMin);
    this.nextSpawnX += Math.max(190, gap - stage * 40);
  }

  update(dt, speed, distanceM, stage, turkey) {
    this.time += dt;
    const dx = speed * dt;
    for (const o of this.obstacles) o.x -= dx;
    for (const c of this.corns) c.x -= dx;
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -80);
    this.corns = this.corns.filter((c) => !c.taken && c.x > -40);
    this.nextSpawnX -= dx;
    if (this.nextSpawnX < 960 + 120) this.spawnFor(distanceM, stage);

    const events = { stumble: false, hurt: false, slowed: false, corn: 0, nearMiss: 0 };
    if (turkey.invulnerable) return events;

    const tb = { x: turkey.x + 8, y: turkey.y + 6, w: turkey.width - 16, h: turkey.height - 8 };
    for (const o of this.obstacles) {
      const hitbox = this._hitbox(o);
      if (this._overlaps(tb, hitbox)) {
        if (KINDS[o.kind].hit === 'hurt') { events.hurt = true; o.passed = true; }
        else if (KINDS[o.kind].hit === 'stumble') { events.stumble = true; o.passed = true; }
        else if (KINDS[o.kind].hit === 'slow') { events.slowed = true; }
      } else if (!o.passed && o.x + o.w < turkey.x && Math.abs(o.x + o.w - turkey.x) < 60) {
        // Cleared it by a whisker.
        o.passed = true;
        if (o.kind !== 'mud') events.nearMiss++;
      }
    }
    for (const c of this.corns) {
      if (!c.taken && this._overlaps(tb, { x: c.x - 14, y: c.y - 14, w: 28, h: 28 })) {
        c.taken = true;
        events.corn++;
      }
    }
    return events;
  }

  // The knife swings, so its danger zone moves with the swing.
  _hitbox(o) {
    if (o.kind === 'knife') {
      const swing = Math.sin(this.time * 3.2 + o.phase) * 0.7;
      const tipX = o.x + o.w / 2 + Math.sin(swing) * 34;
      return { x: Math.min(o.x, tipX) - 6, y: o.y + 10, w: 44, h: o.h - 10 };
    }
    if (o.kind === 'oven') return { x: o.x + 8, y: o.y + 26, w: o.w - 16, h: o.h - 26 };
    if (o.kind === 'mud') return { x: o.x + 6, y: o.y, w: o.w - 12, h: o.h };
    return { x: o.x, y: o.y, w: o.w, h: o.h };
  }

  _overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // The nearest hay bale the turkey can duck into.
  hayNear(turkey) {
    return this.obstacles.some(
      (o) => o.kind === 'hay' && Math.abs(o.x + o.w / 2 - (turkey.x + turkey.width / 2)) < 70,
    );
  }

  draw(ctx) {
    for (const o of this.obstacles) this._drawObstacle(ctx, o);
    for (const c of this.corns) {
      if (c.taken) continue;
      const bob = Math.sin(this.time * 3 + c.phase) * 4;
      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.fillStyle = '#ffd23f';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 14, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a13c';
      for (let i = -1; i <= 1; i++) {
        ctx.fillRect(i * 4 - 1, -10, 2, 20);
      }
      ctx.fillStyle = '#7fb069';
      ctx.beginPath();
      ctx.ellipse(0, -14, 8, 4, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  _drawObstacle(ctx, o) {
    ctx.save();
    if (o.kind === 'fence') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(o.x, o.y + 8, 5, o.h - 8);
      ctx.fillRect(o.x + o.w - 5, o.y + 8, 5, o.h - 8);
      ctx.fillRect(o.x - 4, o.y + 12, o.w + 8, 6);
      ctx.fillRect(o.x - 4, o.y + 30, o.w + 8, 6);
    } else if (o.kind === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h - 12, o.w / 2, 22, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#b9822e';
      ctx.lineWidth = 2;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(o.x + o.w / 2 + i * 12, o.y + 8);
        ctx.quadraticCurveTo(o.x + o.w / 2 + i * 14, o.y + 24, o.x + o.w / 2 + i * 10, o.y + o.h - 12);
        ctx.stroke();
      }
    } else if (o.kind === 'mud') {
      ctx.fillStyle = '#5d3a1a';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + 7, o.w / 2, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7d5227';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2 - 12, o.y + 6, 16, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (o.kind === 'knife') {
      const swing = Math.sin(this.time * 3.2 + o.phase) * 0.7;
      ctx.translate(o.x + o.w / 2, o.y + 4);
      ctx.rotate(swing);
      // Handle.
      ctx.fillStyle = '#5a3410';
      ctx.fillRect(-5, 0, 10, 22);
      // Blade, glinting.
      ctx.fillStyle = PALETTE.knife;
      ctx.beginPath();
      ctx.moveTo(-7, 22); ctx.lineTo(7, 22); ctx.lineTo(3, 66); ctx.lineTo(0, 74); ctx.lineTo(-3, 66);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(-4, 26, 2, 34);
    } else if (o.kind === 'oven') {
      const flicker = 0.7 + Math.sin(this.time * 9 + o.phase) * 0.3;
      ctx.fillStyle = PALETTE.oven;
      ctx.fillRect(o.x, o.y, o.w, o.h);
      ctx.fillStyle = '#2b2b38';
      ctx.fillRect(o.x + 10, o.y + 10, o.w - 20, 30);
      // Flames licking out of the open door.
      ctx.fillStyle = `rgba(255, 123, 36, ${flicker})`;
      ctx.beginPath();
      ctx.moveTo(o.x + 14, o.y + 40);
      ctx.quadraticCurveTo(o.x + 30, o.y + 8, o.x + 48, o.y + 40);
      ctx.quadraticCurveTo(o.x + 66, o.y + 14, o.x + 82, o.y + 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2, o.y + 36, 8, 0, Math.PI * 2);
      ctx.fill();
      // Dials.
      ctx.fillStyle = '#d7dbe2';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(o.x + 24 + i * 24, o.y + o.h - 14, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (o.kind === 'pot') {
      ctx.fillStyle = '#4d4d5e';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + o.h - 10, o.w / 2, 12, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(o.x + 2, o.y + 12, o.w - 4, o.h - 22);
      ctx.fillStyle = '#7fb069';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, o.y + 12, o.w / 2 - 6, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Steam.
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 2;
      const s = Math.sin(this.time * 2 + o.phase) * 3;
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2 - 8 + s, o.y);
      ctx.quadraticCurveTo(o.x + o.w / 2 - 12 + s, o.y - 12, o.x + o.w / 2 - 6 + s, o.y - 20);
      ctx.stroke();
    }
    ctx.restore();
  }
}
