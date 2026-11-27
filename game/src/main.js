// main.js — the game itself: boot, loop, and the state machine.
// One job: wire turkey, farmer, hazards, world, render and audio together
// and run the title -> playing -> caught/escaped flow.

import { AudioEngine } from './audio.js';
import { Farmer, FarmerState } from './farmer.js';
import { Hazards } from './hazards.js';
import { Input } from './input.js';
import { drawButton, drawEnd, drawHint, drawHud, drawPaused, drawTitle, hitButton } from './render.js';
import { Turkey } from './turkey.js';
import { GAME, GROUND_Y, RUN, VIEW } from './config.js';
import { World } from './world.js';

const GameState = { TITLE: 'title', PLAYING: 'playing', PAUSED: 'paused', CAUGHT: 'caught', ESCAPED: 'escaped' };

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new Input(canvas);
    this.audio = new AudioEngine();
    this.input.onFirstGesture = () => this.audio.unlock();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.hazards = new Hazards();
    this.world = new World();
    this.state = GameState.TITLE;
    this.score = 0;
    this.corn = 0;
    this.lives = GAME.startLives;
    this.best = 0;
    this.shake = 0;
    this.hint = '';
    this.hintLeft = 0;
    this.startButton = { x: VIEW.width / 2 - 110, y: 452, w: 220, h: 52, label: 'START THE RUN' };
    this.restartButton = { x: VIEW.width / 2 - 110, y: 430, w: 220, h: 52, label: 'RUN AGAIN' };
    this.muteButton = { x: VIEW.width - 118, y: VIEW.height - 46, w: 106, h: 30, label: 'Music: on' };
    this.lastTime = 0;
  }

  resetRun() {
    this.turkey.reset();
    this.farmer.reset();
    this.hazards.reset();
    this.world.reset();
    this.score = 0;
    this.corn = 0;
    this.lives = GAME.startLives;
    this.shake = 0;
    this.state = GameState.PLAYING;
    this._showHint('Run! SPACE to jump — the farmer is behind you!', 3.2);
  }

  start() {
    this.resetRun();
    this.audio.gobble();
  }

  _showHint(text, seconds) {
    this.hint = text;
    this.hintLeft = seconds;
  }

  _endRun(outcome) {
    this.state = outcome === 'escaped' ? GameState.ESCAPED : GameState.CAUGHT;
    if (outcome === 'escaped') {
      this.score += GAME.escapeBonus;
      this.audio.escaped();
    } else {
      this.audio.caught();
    }
    this.score = Math.floor(this.score); // whole points only, no float dust
    this.best = Math.max(this.best, this.score);
  }

  update(dt) {
    if (this.state !== GameState.PLAYING) return;
    if (this.hintLeft > 0) this.hintLeft -= dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);

    const input = this.input;
    // Read the edge-triggered intents first, then consume them here: this is
    // the only place that consumes during play, so jump/dash/pause are never
    // eaten by the menu key handling that runs before update().
    const jump = input.jumpPressed;
    const dash = input.dashPressed;
    const pause = input.pausePressed;
    input.consumePressed();
    if (pause) {
      this.state = GameState.PAUSED;
      return;
    }

    if (jump) this.turkey.tryJump(this.audio);
    if (dash) this.turkey.tryDash(this.audio);

    const canHide = this.hazards.hayNear(this.turkey);
    const speed = this.turkey.update(dt, input, this.audio, canHide);
    if (this.turkey.hiding && this.farmer.state !== FarmerState.SEARCH) {
      this.farmer.onHide();
    }

    // Hints at the first haystack and the first kitchen.
    if (canHide && !this.turkey.hiding && this.hintLeft <= 0 && this.world.distanceM < 120) {
      this._showHint('Hold DOWN to hide in the haystack!', 2.2);
    }

    const crossed = this.world.advance(dt, speed);
    if (crossed > -1) {
      this.farmer.onStageClear(this.audio);
      this._showHint(
        crossed === 1 ? 'Into the barn — mind the pots!' : 'The kitchen! Dodge the oven and the knife!',
        2.6,
      );
    }

    const events = this.hazards.update(dt, speed, this.world.distanceM, this.world.stage, this.turkey);
    if (events.stumble) {
      this.turkey.stumble();
      this.farmer.onStumble(this.audio);
      this.shake = 9;
    }
    if (events.hurt) {
      this.lives -= 1;
      this.turkey.stumble();
      this.farmer.onStumble(this.audio);
      this.shake = 12;
      this.audio.stumble();
      if (this.lives <= 0) {
        this._endRun('caught');
        return;
      }
    }
    if (events.slowed) {
      this.score = Math.max(0, this.score - 1);
    }
    if (events.corn > 0) {
      this.corn += events.corn;
      this.score += events.corn * GAME.cornScore;
      this.farmer.onCorn();
      this.audio.pickup();
    }
    if (events.nearMiss > 0) {
      this.score += events.nearMiss * GAME.nearMissScore;
      this.audio.nearMiss();
    }

    this.farmer.update(dt, input.sprintHeld, this.turkey.hiding, this.audio);
    if (this.farmer.caught) {
      this._endRun('caught');
      return;
    }

    this.score += speed * dt * 0.06; // distance points
    if (this.world.finished) {
      this._endRun('escaped');
    }
  }

  _handleClick() {
    if (!this.input.consumeClick()) return false;
    const { x, y } = this.input.mouse;
    if (this.state === GameState.TITLE && hitButton(this.startButton, x, y)) {
      this.audio.click();
      this.start();
      return true;
    }
    if ((this.state === GameState.CAUGHT || this.state === GameState.ESCAPED) && hitButton(this.restartButton, x, y)) {
      this.audio.click();
      this.start();
      return true;
    }
    if (this.state === GameState.PAUSED) {
      this.state = GameState.PLAYING;
      return true;
    }
    if (hitButton(this.muteButton, x, y)) {
      const on = this.audio.toggleMusic();
      this.muteButton.label = on ? 'Music: on' : 'Music: off';
      return true;
    }
    // Clicking the field while playing jumps, like a tap.
    if (this.state === GameState.PLAYING) this.turkey.tryJump(this.audio);
    return true;
  }

  _handleKeys() {
    const input = this.input;
    if (this.state === GameState.TITLE && (input.jumpPressed || input.anyKeyPressed)) {
      this.start();
      input.consumePressed();
      return;
    }
    if ((this.state === GameState.CAUGHT || this.state === GameState.ESCAPED) && input.jumpPressed) {
      this.start();
      input.consumePressed();
      return;
    }
    if (this.state === GameState.PAUSED && input.pausePressed) {
      this.state = GameState.PLAYING;
      input.consumePressed();
      return;
    }
    if (input.wasPressed('KeyM')) {
      const on = this.audio.toggleMusic();
      this.muteButton.label = on ? 'Music: on' : 'Music: off';
    }
    // While playing, update() owns the pressed keys (jump/dash/pause), so
    // leave them unconsumed here. In every other state update() returns
    // early, so consume here to keep a stale press from firing later.
    if (this.state !== GameState.PLAYING) input.consumePressed();
  }

  render() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }
    this.world.draw(ctx);
    if (this.state !== GameState.TITLE) {
      this.hazards.draw(ctx);
      this.turkey.draw(ctx);
      this.farmer.draw(ctx);
    }
    ctx.restore();

    if (this.state === GameState.TITLE) {
      drawTitle(ctx, this.best);
      drawButton(ctx, this.startButton, hitButton(this.startButton, this.input.mouse.x, this.input.mouse.y));
    } else if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
      drawHud(ctx, {
        score: Math.floor(this.score),
        corn: this.corn,
        lives: this.lives,
        maxLives: GAME.startLives,
        distanceM: this.world.distanceM,
        progress: this.world.progress,
        stageName: this.world.stageName,
        proximity: this.farmer.proximity,
      });
      if (this.hintLeft > 0) drawHint(ctx, this.hint);
      if (this.state === GameState.PAUSED) drawPaused(ctx);
    } else {
      drawHud(ctx, {
        score: Math.floor(this.score),
        corn: this.corn,
        lives: this.lives,
        maxLives: GAME.startLives,
        distanceM: this.world.distanceM,
        progress: this.world.progress,
        stageName: this.world.stageName,
        proximity: 0, // the chase is over; hide the farmer warning strip
      });
      drawEnd(ctx, this.state === GameState.ESCAPED ? 'escaped' : 'caught', {
        score: Math.floor(this.score),
        distanceM: this.world.distanceM,
        corn: this.corn,
        best: this.best,
      });
      drawButton(ctx, this.restartButton, hitButton(this.restartButton, this.input.mouse.x, this.input.mouse.y));
    }
    // Mute toggle, always visible.
    drawButton(ctx, this.muteButton, hitButton(this.muteButton, this.input.mouse.x, this.input.mouse.y));
  }

  frame = (time) => {
    const dt = Math.min(0.05, (time - this.lastTime) / 1000 || 0.016);
    this.lastTime = time;
    this._handleClick();
    this._handleKeys();
    this.update(dt);
    this.render();
    requestAnimationFrame(this.frame);
  };

  run() {
    requestAnimationFrame(this.frame);
  }
}

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const game = new Game(canvas);
game.run();

// Expose a tiny handle for automated smoke tests: window.__turkeyGame.
window.__turkeyGame = game;
