import { TeamSelectScene } from './scenes/TeamSelectScene.js';
import { MatchScene } from './scenes/MatchScene.js';
import { ResultScene } from './scenes/ResultScene.js';
import { COURT_W, COURT_H } from './court.js';
import { sfx } from './sound.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-canvas',
  width: COURT_W,
  height: COURT_H,
  backgroundColor: '#0b0f1a',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [TeamSelectScene, MatchScene, ResultScene],
};

// eslint-disable-next-line no-unused-vars
const game = new Phaser.Game(config);

// Desbloquea el audio (Web Audio) en el primer toque/click, como pide
// la política de autoplay de los navegadores.
const unlockAudio = () => {
  sfx._ctx();
  window.removeEventListener('pointerdown', unlockAudio);
};
window.addEventListener('pointerdown', unlockAudio);
