// world.js — the road from the farmyard to the kitchen.
// One job: track the run's distance and stage, and paint the scrolling
// backdrop for each stage (farmyard, barn, kitchen) with parallax layers.

import { GROUND_Y, PALETTE, RUN, VIEW } from './config.js';

export class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.distanceM = 0;
    this.scrollX = 0;
    this.stage = 0;
    this.decor = this._makeDecor();
  }

  _makeDecor() {
    // Fixed decoration landmarks placed along the run, so the world feels
    // like a place rather than a repeating strip.
    const items = [];
    const kinds = ['pumpkin', 'tree', 'fencePost', 'barn', 'cart', 'table', 'window', 'shelf'];
    for (let x = 300; x < RUN.totalDistanceM * RUN.pxPerMetre; x += 260 + Math.random() * 320) {
      items.push({ x, kind: kinds[Math.floor(Math.random() * kinds.length)], seed: Math.random() });
    }
    return items;
  }

  get stageName() { return RUN.stageNames[this.stage]; }

  get progress() { return Math.min(1, this.distanceM / RUN.totalDistanceM); }

  get finished() { return this.distanceM >= RUN.totalDistanceM; }

  // Returns the stage index crossed this frame, or -1.
  advance(dt, speedPx) {
    const moved = speedPx * dt;
    this.scrollX += moved;
    this.distanceM += moved / RUN.pxPerMetre;
    const newStage = Math.min(2, Math.floor(this.distanceM / RUN.stageLengthM));
    if (newStage !== this.stage) {
      this.stage = newStage;
      return newStage;
    }
    return -1;
  }

  draw(ctx) {
    if (this.stage === 2) this._drawKitchen(ctx);
    else this._drawFarm(ctx);
    this._drawGround(ctx);
    this._drawDecor(ctx);
  }

  _sky(ctx, top, mid, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    g.addColorStop(0, top);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  }

  _drawFarm(ctx) {
    this._sky(ctx, PALETTE.skyTop, PALETTE.skyMid, PALETTE.skyBottom);
    // Low autumn sun.
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(820, 90, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 209, 102, 0.35)';
    ctx.beginPath();
    ctx.arc(820, 90, 62, 0, Math.PI * 2);
    ctx.fill();
    // Drifting leaves.
    ctx.fillStyle = 'rgba(217, 93, 57, 0.8)';
    for (let i = 0; i < 8; i++) {
      const lx = ((i * 173 + this.scrollX * 0.4) % (VIEW.width + 40)) - 20;
      const ly = 60 + ((i * 53) % 220) + Math.sin(this.scrollX * 0.01 + i) * 8;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Far hills and the red barn on the horizon.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(200, GROUND_Y - 90, 480, GROUND_Y - 20);
    ctx.quadraticCurveTo(720, GROUND_Y - 110, VIEW.width, GROUND_Y - 30);
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    const barnX = 620 - (this.scrollX * 0.25 % 1400);
    ctx.fillStyle = PALETTE.barnRed;
    ctx.fillRect(barnX, GROUND_Y - 150, 130, 110);
    ctx.fillStyle = PALETTE.barnDark;
    ctx.beginPath();
    ctx.moveTo(barnX - 8, GROUND_Y - 148);
    ctx.lineTo(barnX + 65, GROUND_Y - 190);
    ctx.lineTo(barnX + 138, GROUND_Y - 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2e3c6';
    ctx.fillRect(barnX + 50, GROUND_Y - 80, 30, 40);
    // Near hill.
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(300, GROUND_Y - 46, 640, GROUND_Y - 8);
    ctx.quadraticCurveTo(820, GROUND_Y - 40, VIEW.width, GROUND_Y - 12);
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }

  _drawKitchen(ctx) {
    // Warm kitchen interior: tiled wall, window with evening light, floor.
    this._sky(ctx, '#f7cf9a', PALETTE.kitchenWall, '#e8b478');
    ctx.fillStyle = '#e8b478';
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
    ctx.strokeStyle = 'rgba(160, 110, 60, 0.35)';
    ctx.lineWidth = 2;
    for (let y = 30; y < GROUND_Y; y += 46) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
    }
    for (let x = 0; x < VIEW.width; x += 46) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, GROUND_Y); ctx.stroke();
    }
    // Window with the farm outside.
    const winX = 700 - (this.scrollX * 0.15 % 1200);
    ctx.fillStyle = '#7d5227';
    ctx.fillRect(winX, 60, 150, 130);
    ctx.fillStyle = '#f4845f';
    ctx.fillRect(winX + 8, 68, 134, 114);
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(winX + 100, 100, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(winX + 8, 150, 134, 32);
    ctx.fillStyle = '#7d5227';
    ctx.fillRect(winX + 72, 68, 6, 114);
    ctx.fillRect(winX + 8, 120, 134, 6);
    // Hanging pots and a shelf.
    ctx.fillStyle = '#4d4d5e';
    ctx.fillRect(60, 40, 180, 10);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(90 + i * 60, 78, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawGround(ctx) {
    if (this.stage === 2) {
      // Checkered kitchen floor.
      ctx.fillStyle = PALETTE.kitchenFloor;
      ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
      ctx.fillStyle = 'rgba(255, 240, 210, 0.35)';
      const off = this.scrollX % 48;
      for (let x = -off; x < VIEW.width; x += 48) {
        ctx.fillRect(x, GROUND_Y + 18, 24, 22);
        ctx.fillRect(x + 24, GROUND_Y + 40, 24, 22);
      }
      return;
    }
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
    // Dirt speckles scrolling with the world.
    ctx.fillStyle = PALETTE.groundDark;
    for (let i = 0; i < 40; i++) {
      const x = ((i * 97 - this.scrollX) % (VIEW.width + 20) + VIEW.width + 20) % (VIEW.width + 20) - 10;
      const y = GROUND_Y + 22 + ((i * 37) % 44);
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawDecor(ctx) {
    for (const d of this.decor) {
      const sx = d.x - this.scrollX;
      if (sx < -160 || sx > VIEW.width + 80) continue;
      if (this.stage === 2 && !['table', 'window', 'shelf'].includes(d.kind)) continue;
      if (this.stage < 2 && ['table', 'window', 'shelf'].includes(d.kind)) continue;
      ctx.save();
      ctx.translate(sx, GROUND_Y);
      if (d.kind === 'pumpkin') {
        ctx.fillStyle = PALETTE.pumpkin;
        ctx.beginPath();
        ctx.ellipse(0, -14, 20, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c65f1e';
        ctx.fillRect(-2, -32, 4, 8);
        ctx.fillStyle = '#7fb069';
        ctx.beginPath();
        ctx.ellipse(8, -26, 10, 4, -0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'tree') {
        ctx.fillStyle = '#6b4423';
        ctx.fillRect(-5, -90, 10, 90);
        ctx.fillStyle = d.seed > 0.5 ? '#d95d39' : '#e8a13c';
        ctx.beginPath();
        ctx.arc(0, -100, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-24, -80, 22, 0, Math.PI * 2);
        ctx.arc(24, -80, 22, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'fencePost') {
        ctx.fillStyle = PALETTE.fence;
        ctx.fillRect(-30, -44, 60, 6);
        ctx.fillRect(-30, -26, 60, 6);
        ctx.fillRect(-34, -52, 6, 52);
        ctx.fillRect(28, -52, 6, 52);
      } else if (d.kind === 'cart') {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(-40, -34, 80, 24);
        ctx.strokeStyle = '#5d3a1a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(-20, -6, 12, 0, Math.PI * 2);
        ctx.arc(20, -6, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#d9a441';
        ctx.beginPath();
        ctx.ellipse(0, -36, 26, 12, 0, Math.PI, 0);
        ctx.fill();
      } else if (d.kind === 'table') {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(-70, -70, 140, 10);
        ctx.fillRect(-64, -60, 8, 60);
        ctx.fillRect(56, -60, 8, 60);
        ctx.fillStyle = '#f2e3c6';
        ctx.fillRect(-70, -78, 140, 8);
        ctx.fillStyle = '#d95d39';
        ctx.beginPath();
        ctx.arc(-30, -88, 12, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.kind === 'shelf') {
        ctx.fillStyle = '#8a5a2b';
        ctx.fillRect(-60, -120, 120, 8);
        ctx.fillStyle = '#4d7c59';
        ctx.fillRect(-50, -146, 20, 26);
        ctx.fillStyle = '#d95d39';
        ctx.fillRect(-10, -142, 18, 22);
        ctx.fillStyle = '#e8c25a';
        ctx.fillRect(24, -148, 22, 28);
      }
      ctx.restore();
    }
  }
}
