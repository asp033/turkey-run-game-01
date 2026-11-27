// render.js — everything drawn on top of the world: the HUD, the title
// screen, the caught/escaped end screens, and the clickable menu buttons.
// One job: present the game's state so it reads at a glance.

import { PALETTE, RUN, VIEW } from './config.js';

export function drawButton(ctx, button, hover) {
  ctx.save();
  ctx.fillStyle = hover ? '#ff8c42' : '#e07830';
  ctx.strokeStyle = '#5a3410';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(button.x, button.y, button.w, button.h, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(button.label, button.x + button.w / 2, button.y + button.h / 2 + 1);
  ctx.restore();
}

export function hitButton(button, mx, my) {
  return mx >= button.x && mx <= button.x + button.w && my >= button.y && my <= button.y + button.h;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 24, 8, 0.78)';
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
}

function titleText(ctx, text, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW.width / 2, y);
}

export function drawTitle(ctx, best) {
  ctx.save();
  // Warm dusk wash so the text pops over the farm.
  ctx.fillStyle = 'rgba(43, 24, 8, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // A little turkey mascot above the title.
  ctx.translate(VIEW.width / 2, 108);
  const colors = ['#a9713f', '#c98f2e', '#8b5a2b', '#d95d39', '#a9713f'];
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate(-0.9 + i * 0.45);
    ctx.fillStyle = colors[i];
    ctx.beginPath();
    ctx.ellipse(0, -26, 10, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 6, 34, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e3c6';
  ctx.beginPath();
  ctx.arc(26, -14, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d64545';
  ctx.beginPath();
  ctx.ellipse(32, -2, 5, 9, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(30, -16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  titleText(ctx, "TURKEY'S GREAT ESCAPE", 196, 52, '#ffe9b8');
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(VIEW.width / 2 - 260, 232);
  ctx.lineTo(VIEW.width / 2 + 260, 232);
  ctx.stroke();
  titleText(ctx, 'Thanksgiving is coming. The farmer is coming faster.', 258, 20, '#ffd166');
  titleText(ctx, 'Run from the farmyard to the woods — dodge the oven,', 288, 18, '#fff6e0');
  titleText(ctx, 'duck the carving knife, and do NOT become dinner.', 312, 18, '#fff6e0');

  panel(ctx, VIEW.width / 2 - 300, 336, 600, 84);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SPACE / W — jump      SHIFT / X — dash in mid-air', VIEW.width / 2, 360);
  ctx.fillText('HOLD → / D — sprint      HOLD ↓ / S near hay — hide', VIEW.width / 2, 386);
  ctx.fillText('Grab corn to distract the farmer. P — pause. M — music.', VIEW.width / 2, 412);

  if (best > 0) titleText(ctx, `Best score: ${best}`, 452, 18, '#ffd166');
}

export function drawHud(ctx, state) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = PALETTE.hudBg;
  ctx.beginPath();
  ctx.roundRect(10, 10, VIEW.width - 20, 44, 10);
  ctx.fill();

  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`Score ${state.score}`, 24, 32);
  ctx.fillText(`Corn ${state.corn}`, 190, 32);

  // Distance progress: farmyard -> barn -> kitchen -> freedom.
  const barX = 320, barW = 380, barY = 22, barH = 20;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 8);
  ctx.fill();
  ctx.fillStyle = '#7fd069';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW * state.progress, barH, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.stageName}  ·  ${Math.floor(state.distanceM)} / ${RUN.totalDistanceM} m`, barX + barW / 2, barY + barH / 2 + 1);

  // Lives as hearts.
  ctx.textAlign = 'right';
  for (let i = 0; i < state.maxLives; i++) {
    const hx = VIEW.width - 34 - i * 30;
    const hy = 32;
    ctx.fillStyle = i < state.lives ? '#ff5340' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 6);
    ctx.bezierCurveTo(hx - 10, hy - 4, hx - 5, hy - 12, hx, hy - 5);
    ctx.bezierCurveTo(hx + 5, hy - 12, hx + 10, hy - 4, hx, hy + 6);
    ctx.fill();
  }

  // Farmer proximity: a warning strip at the bottom when he closes in.
  if (state.proximity >= 55) {
    const p = state.proximity / 100;
    const flash = state.proximity >= 80 ? (Math.floor(performance.now() / 180) % 2 === 0 ? 1 : 0.55) : 1;
    ctx.globalAlpha = flash;
    ctx.fillStyle = '#ff5340';
    ctx.beginPath();
    ctx.roundRect(10, VIEW.height - 34, (VIEW.width - 20) * p, 16, 8);
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.proximity >= 80 ? 'THE FARMER IS RIGHT BEHIND YOU — SPRINT!' : 'The farmer is gaining…', VIEW.width / 2, VIEW.height - 26);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawEnd(ctx, outcome, state) {
  ctx.save();
  ctx.fillStyle = outcome === 'escaped' ? 'rgba(20, 60, 25, 0.55)' : 'rgba(60, 15, 8, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  if (outcome === 'escaped') {
    titleText(ctx, 'ESCAPED!', 150, 64, '#7fd069');
    titleText(ctx, 'You made it to the woods. No turkey dinner tonight!', 214, 22, '#fff6e0');
    titleText(ctx, 'The farmer is still searching the haystacks.', 246, 18, '#ffd166');
  } else {
    titleText(ctx, 'CAUGHT!', 150, 64, '#ff5340');
    titleText(ctx, 'The farmer got you… Thanksgiving dinner it is.', 214, 22, '#fff6e0');
    titleText(ctx, 'The oven was already warm. Better luck next run!', 246, 18, '#ffd166');
  }

  panel(ctx, VIEW.width / 2 - 220, 290, 440, 110);
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Score: ${state.score}`, VIEW.width / 2, 322);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Distance: ${Math.floor(state.distanceM)} m   ·   Corn: ${state.corn}`, VIEW.width / 2, 352);
  ctx.fillText(`Best: ${Math.floor(state.best)}`, VIEW.width / 2, 380);
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  titleText(ctx, 'PAUSED', VIEW.height / 2 - 20, 48, '#ffe9b8');
  titleText(ctx, 'Press P or click to keep running', VIEW.height / 2 + 30, 18, '#ffd166');
  ctx.restore();
}

export function drawHint(ctx, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(43, 24, 8, 0.72)';
  ctx.font = 'bold 17px Georgia, serif';
  const w = ctx.measureText(text).width + 28;
  ctx.beginPath();
  ctx.roundRect((VIEW.width - w) / 2, VIEW.height - 74, w, 30, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, VIEW.width / 2, VIEW.height - 59);
  ctx.restore();
}
