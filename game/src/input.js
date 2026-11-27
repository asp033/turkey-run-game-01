// input.js — keyboard and mouse input for Turkey's Great Escape.
// One job: turn raw key/mouse events into the game's intents (jump, dash,
// hide, sprint, pause, and menu clicks), with edge detection so a held key
// only fires once.

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set(); // keys pressed since the last consume
    this.mouse = { x: 0, y: 0, clicked: false };
    this.onFirstGesture = null; // called once, to unlock audio

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat) this.pressed.add(e.code);
      this.keys.add(e.code);
      this._gesture();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) * (canvas.width / rect.width);
      this.mouse.y = (e.clientY - rect.top) * (canvas.height / rect.height);
      this.mouse.clicked = true;
      this._gesture();
    });
  }

  _gesture() {
    if (this.onFirstGesture) {
      const fn = this.onFirstGesture;
      this.onFirstGesture = null;
      fn();
    }
  }

  down(...codes) {
    return codes.some((c) => this.keys.has(c));
  }

  // True once per physical press; callers consume it each frame.
  wasPressed(...codes) {
    return codes.some((c) => this.pressed.has(c));
  }

  consumePressed() {
    this.pressed.clear();
  }

  consumeClick() {
    const clicked = this.mouse.clicked;
    this.mouse.clicked = false;
    return clicked;
  }

  get jumpPressed() {
    return this.wasPressed('Space', 'ArrowUp', 'KeyW');
  }

  get hideHeld() {
    return this.down('ArrowDown', 'KeyS');
  }

  get sprintHeld() {
    return this.down('ArrowRight', 'KeyD');
  }

  get dashPressed() {
    return this.wasPressed('ShiftLeft', 'ShiftRight', 'KeyX');
  }

  get pausePressed() {
    return this.wasPressed('KeyP', 'Escape');
  }

  get anyKeyPressed() {
    return this.pressed.size > 0;
  }
}
