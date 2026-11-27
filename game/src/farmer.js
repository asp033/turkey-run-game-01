// farmer.js — the farmer who chases the turkey.
// One job: the farmer's hunt. He closes in when the turkey dawdles or trips,
// falls back when it sprints, hides, or grabs corn, stops to search when the
// turkey ducks into a haystack, and corners it at the end of each stage.

import { FARMER, GROUND_Y } from './config.js';

export const FarmerState = {
  CHASE: 'chase',
  SEARCH: 'search', // lost the trail: stands and looks around
  CORNER: 'corner', // closing in fast, almost caught
};

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.proximity = 18; // 0 = far behind, 100 = caught
    this.state = FarmerState.CHASE;
    this.searchLeft = 0;
    this.runPhase = 0;
    this.shout = ''; // floating text above his head
    this.shoutLeft = 0;
  }

  get caught() { return this.proximity >= FARMER.catchAt; }
  get close() { return this.proximity >= 72; }

  // Screen x of the farmer: he creeps in from the left as he closes in.
  get screenX() {
    // At proximity 0 he is off-screen left; at 100 he is on top of the turkey.
    return -90 + (this.proximity / 100) * 250;
  }

  _say(text, seconds = 1.4) {
    this.shout = text;
    this.shoutLeft = seconds;
  }

  onStumble(audio) {
    this.proximity = Math.min(100, this.proximity + FARMER.proximityGainStumble);
    this._say('Gotcha!');
    audio.spotted();
  }

  onCorn() {
    this.proximity = Math.max(0, this.proximity + FARMER.proximityGainCorn);
  }

  onHide() {
    this.proximity = Math.max(0, this.proximity + FARMER.proximityGainHide);
    this.state = FarmerState.SEARCH;
    this.searchLeft = FARMER.searchTime;
    this._say('Where\'d it go?!', 1.8);
  }

  onStageClear(audio) {
    this.proximity = Math.max(0, this.proximity + FARMER.proximityGainStage);
    this._say('Come back here!');
    audio.stageClear();
  }

  update(dt, sprinting, hiding, audio) {
    if (this.shoutLeft > 0) this.shoutLeft -= dt;
    this.runPhase += dt * (sprinting ? 11 : 8);

    if (this.state === FarmerState.SEARCH) {
      this.searchLeft -= dt;
      if (this.searchLeft <= 0) this.state = FarmerState.CHASE;
      return; // he stands still while searching, so he gains nothing
    }

    let gain = FARMER.proximityGainPerSecond;
    if (sprinting && !hiding) gain = FARMER.proximityGainSprint;
    this.proximity += gain * dt;

    if (this.proximity >= 80 && this.state !== FarmerState.CORNER) {
      this.state = FarmerState.CORNER;
      this._say('I SEE YOU!', 1.6);
      audio.spotted();
    } else if (this.proximity < 70 && this.state === FarmerState.CORNER) {
      this.state = FarmerState.CHASE;
    }
    this.proximity = Math.max(0, Math.min(100, this.proximity));
  }

  draw(ctx) {
    const x = this.screenX;
    const y = GROUND_Y - 96;
    const t = this.runPhase;
    const bob = this.state === FarmerState.SEARCH ? 0 : Math.abs(Math.sin(t)) * 3;

    ctx.save();
    ctx.translate(x, y - bob);

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(40, 104, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const legSwing = this.state === FarmerState.SEARCH ? 0 : Math.sin(t) * 12;
    // Legs.
    ctx.strokeStyle = '#3a5a8c';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(30, 62); ctx.lineTo(30 + legSwing, 96);
    ctx.moveTo(50, 62); ctx.lineTo(50 - legSwing, 96);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#3a5a8c';
    ctx.fillRect(18, 34, 44, 34);
    ctx.fillStyle = '#4a7c59';
    ctx.fillRect(16, 18, 48, 22);
    // Arms: one pumping, one holding the net.
    ctx.strokeStyle = '#4a7c59';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(22, 24); ctx.lineTo(8, 40 + Math.sin(t) * 6);
    ctx.stroke();
    // Net in the right hand.
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(62, 26); ctx.lineTo(82, 6);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(88, -2, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(76, -2); ctx.lineTo(100, -2);
    ctx.moveTo(88, -14); ctx.lineTo(88, 10);
    ctx.stroke();
    // Head.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(40, 4, 13, 0, Math.PI * 2);
    ctx.fill();
    // Beard.
    ctx.fillStyle = '#e8e0d0';
    ctx.beginPath();
    ctx.ellipse(40, 12, 9, 7, 0, 0, Math.PI);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#e8c25a';
    ctx.beginPath();
    ctx.ellipse(40, -6, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(40, -8, 11, Math.PI, 0);
    ctx.fill();
    // Angry eyes.
    ctx.fillStyle = '#1c1410';
    ctx.beginPath();
    ctx.arc(36, 2, 1.8, 0, Math.PI * 2);
    ctx.arc(45, 2, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Shout bubble.
    if (this.shoutLeft > 0 && this.shout) {
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(this.shout).width + 18;
      ctx.fillStyle = 'rgba(255, 250, 230, 0.95)';
      ctx.strokeStyle = '#7d5227';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x + 30, y - 58, w, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a3410';
      ctx.fillText(this.shout, x + 39, y - 40);
    }
    ctx.restore();
  }
}
