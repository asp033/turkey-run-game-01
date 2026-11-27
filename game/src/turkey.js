// turkey.js — the player: a turkey running for its life.
// One job: the turkey's physics (run, jump, dash, hide), its state, and
// drawing it in canvas. It knows nothing about the farmer or the hazards.

import { GROUND_Y, TURKEY } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY.x;
    this.y = GROUND_Y - TURKEY.height;
    this.vy = 0;
    this.onGround = true;
    this.hiding = false;
    this.hideLeft = 0;
    this.hideCooldownLeft = 0;
    this.dashLeft = 0;
    this.invulnerableLeft = 0;
    this.stumbleLeft = 0;
    this.runPhase = 0; // drives the leg animation
    this.facing = 1;
    this.width = TURKEY.width;
    this.height = TURKEY.height;
  }

  get feetY() { return this.y + this.height; }
  get isAirborne() { return !this.onGround; }

  tryJump(audio) {
    if (this.hiding) return false;
    if (this.onGround) {
      this.vy = TURKEY.jumpVelocity;
      this.onGround = false;
      audio.jump();
      return true;
    }
    return false;
  }

  tryDash(audio) {
    if (this.onGround || this.dashLeft > 0 || this.hiding) return false;
    this.dashLeft = TURKEY.dashTime;
    audio.dash();
    return true;
  }

  tryHide() {
    if (!this.onGround || this.hideCooldownLeft > 0 || this.hiding) return false;
    this.hiding = true;
    this.hideLeft = TURKEY.hideTime;
    return true;
  }

  update(dt, input, audio, canHideHere) {
    if (this.invulnerableLeft > 0) this.invulnerableLeft -= dt;
    if (this.stumbleLeft > 0) this.stumbleLeft -= dt;
    if (this.hideCooldownLeft > 0) this.hideCooldownLeft -= dt;

    if (this.hiding) {
      this.hideLeft -= dt;
      if (this.hideLeft <= 0 || !canHideHere) {
        this.hiding = false;
        this.hideCooldownLeft = TURKEY.hideCooldown;
      }
      return 0; // hiding turkey does not move the world
    }

    // Hide: duck down while held near a haystack.
    if (input.hideHeld && canHideHere) this.tryHide();

    // Gravity and jumping.
    if (!this.onGround) {
      this.vy += TURKEY.gravity * dt;
      this.y += this.vy * dt;
      if (this.feetY >= GROUND_Y) {
        this.y = GROUND_Y - this.height;
        this.vy = 0;
        this.onGround = true;
      }
    }

    let speed = input.sprintHeld ? TURKEY.sprintSpeed : TURKEY.runSpeed;
    if (this.stumbleLeft > 0) speed *= 0.35; // tripping kills your pace
    if (this.dashLeft > 0) {
      this.dashLeft -= dt;
      speed += TURKEY.dashVelocity;
    }
    this.runPhase += dt * (speed / 28);
    return speed;
  }

  stumble() {
    this.stumbleLeft = 0.55;
    this.invulnerableLeft = TURKEY.invulnerableTime;
    if (this.vy > 0) this.vy = 0;
  }

  get invulnerable() { return this.invulnerableLeft > 0; }

  draw(ctx) {
    const t = this.runPhase;
    const bob = this.onGround ? Math.sin(t) * 2 : 0;
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2 + bob;

    ctx.save();
    if (this.invulnerable && Math.floor(performance.now() / 90) % 2 === 0) {
      ctx.globalAlpha = 0.35; // blink while invulnerable
    }
    if (this.hiding) {
      // Only the tail feathers poke out of the haystack.
      ctx.translate(cx, GROUND_Y - 6);
      this._drawTail(ctx, 0, 0, 1);
      ctx.restore();
      return;
    }

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, GROUND_Y + 8, 30, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cx, cy);
    if (!this.onGround) ctx.rotate(0.12); // lean into the jump

    // Fanned tail feathers.
    this._drawTail(ctx, -this.width / 2 + 2, -6, 1);
    // Body.
    ctx.fillStyle = '#8b5a2b';
    ctx.beginPath();
    ctx.ellipse(0, 4, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#6e4520';
    ctx.beginPath();
    ctx.ellipse(-4, 2, 15, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Legs (two, alternating while running).
    ctx.strokeStyle = '#e8a13c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    const legSwing = this.onGround ? Math.sin(t) * 9 : 6;
    ctx.beginPath();
    ctx.moveTo(-6, 22); ctx.lineTo(-6 + legSwing, 34);
    ctx.moveTo(6, 22); ctx.lineTo(6 - legSwing, 34);
    ctx.stroke();
    // Neck and head.
    ctx.fillStyle = '#f2e3c6';
    ctx.beginPath();
    ctx.ellipse(20, -18, 9, 14, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(26, -30, 10, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e8a13c';
    ctx.beginPath();
    ctx.moveTo(34, -32); ctx.lineTo(44, -28); ctx.lineTo(34, -25);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#d64545';
    ctx.beginPath();
    ctx.ellipse(30, -20, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(28, -32, 2.4, 0, Math.PI * 2);
    ctx.fill();
    // Panic sweat drop when the farmer is close (drawn by main via flag).
    ctx.restore();
  }

  _drawTail(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const colors = ['#a9713f', '#c98f2e', '#8b5a2b', '#d95d39', '#a9713f'];
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.ellipse(0, -16, 7, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2e3c6';
      ctx.beginPath();
      ctx.arc(0, -28, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}
