// config.js — tuning constants and the autumn palette for Turkey's Great Escape.
// One job: every number and colour the rest of the game agrees on lives here.

export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 468;

// The run: three stages, farmyard -> barn -> kitchen, then freedom.
export const RUN = {
  totalDistanceM: 900,
  stageLengthM: 300,
  stageNames: ['Farmyard', 'Barn', 'Kitchen'],
  pxPerMetre: 12,
};

export const TURKEY = {
  x: 180, // fixed screen position; the world scrolls past
  width: 64,
  height: 58,
  gravity: 2100,
  jumpVelocity: -720,
  dashVelocity: 620, // burst of forward speed while airborne
  dashTime: 0.22,
  runSpeed: 250, // px/s of world scroll at a steady trot
  sprintSpeed: 330,
  hideTime: 2.4, // seconds a haystack hides the turkey
  hideCooldown: 3.0,
  invulnerableTime: 1.2, // after a stumble
};

export const FARMER = {
  proximityGainPerSecond: 1.6, // he closes in whenever you dawdle
  proximityGainSprint: -4.5, // sprinting well pulls away from him
  proximityGainStumble: 24, // tripping lets him close in fast
  proximityGainCorn: -9, // corn distracts him
  proximityGainHide: -22, // losing your trail in a haystack
  proximityGainStage: 18, // turning a corner into a new stage shakes him off
  searchTime: 1.6,
  catchAt: 100,
};

export const GAME = {
  startLives: 3,
  cornScore: 50,
  nearMissScore: 25,
  escapeBonus: 500,
  spawnGapMin: 210, // px between obstacles, shrinks as stages get harder
  spawnGapMax: 420,
};

export const PALETTE = {
  skyTop: '#f7b267',
  skyMid: '#f4845f',
  skyBottom: '#e3646e',
  sun: '#ffd166',
  hillFar: '#b5651d',
  hillNear: '#8a5a2b',
  ground: '#a4713b',
  groundDark: '#7d5227',
  grass: '#c98f2e',
  barnRed: '#a63d2f',
  barnDark: '#7e2d22',
  fence: '#6b4423',
  pumpkin: '#e07830',
  leaf: '#d95d39',
  kitchenWall: '#f2d8a7',
  kitchenFloor: '#c98f5f',
  oven: '#3d3d4d',
  ovenFire: '#ff7b24',
  knife: '#d7dbe2',
  turkeyBody: '#8b5a2b',
  turkeyWing: '#6e4520',
  turkeyTail: '#a9713f',
  turkeyHead: '#f2e3c6',
  wattle: '#d64545',
  farmerShirt: '#4a7c59',
  farmerOveralls: '#3a5a8c',
  farmerSkin: '#f2c89b',
  farmerHat: '#e8c25a',
  hudBg: 'rgba(43, 24, 8, 0.72)',
  hudText: '#ffe9b8',
  danger: '#ff5340',
  good: '#7fd069',
};
