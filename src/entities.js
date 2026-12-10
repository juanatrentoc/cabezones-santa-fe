// Física simple, propia (no Arcade Physics), para tener control total y predecible
// sobre el movimiento de los jugadores "cabezones" y la pelota.

import { ensureTeamLimbTextures, ensurePlayerTorsoTexture, ensureBallTexture, RIG_LAYOUT } from './sprites.js';

export const MOVE_SPEED = 185;
export const JUMP_SPEED = 580;
export const GRAVITY = 1500;
export const BALL_GRAVITY = 1150;

const ACTION_DURATION = 0.34; // seg que dura la animación de lanzar/robar/tapar

export class Player {
  constructor(scene, x, y, team, config, isHuman) {
    this.scene = scene;
    this.team = team;
    this.config = config;
    this.isHuman = isHuman;

    this.x = x;
    this.y = y; // y = posición de la cadera (ancla), "pie a tierra" = y = floorY
    this.vx = 0;
    this.vy = 0;
    this.grounded = true;
    this.facing = team.attackSide === 'right' ? 1 : -1;
    this.hasBall = false;
    this.onCourt = true;

    this.state = 'idle';
    this.actionType = null; // 'shoot' | 'steal' | 'block'
    this.actionTimer = 0;
    this.runPhase = 0;

    const { legKey, armKey } = ensureTeamLimbTextures(scene, team);
    const torsoKey = ensurePlayerTorsoTexture(scene, team, config);

    this.container = scene.add.container(x, y);
    this.legL = scene.add.image(-RIG_LAYOUT.legOffsetX, 0, legKey).setOrigin(0.5, 0);
    this.legR = scene.add.image(RIG_LAYOUT.legOffsetX, 0, legKey).setOrigin(0.5, 0);
    this.armL = scene.add
      .image(-RIG_LAYOUT.shoulderOffsetX, RIG_LAYOUT.shoulderOffsetY + 6, armKey)
      .setOrigin(0.5, 0);
    this.torso = scene.add.image(0, 0, torsoKey).setOrigin(0.5, 1);
    this.armR = scene.add
      .image(RIG_LAYOUT.shoulderOffsetX, RIG_LAYOUT.shoulderOffsetY + 6, armKey)
      .setOrigin(0.5, 0);

    this.container.add([this.legL, this.legR, this.armL, this.torso, this.armR]);
    this.scale = config.scale || 1;
    this.container.setScale(this.scale);

    this.nameTag = scene.add
      .text(x, y - RIG_LAYOUT.torsoH * this.scale - 14, config.name, {
        fontSize: '12px',
        fontFamily: 'Arial',
        color: '#ffffff',
        stroke: '#00000099',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1);

    this.legLength = 40 * this.scale;
  }

  get feetY() {
    return this.y + this.legLength;
  }

  /** Posición de cadera para quedar parado con los pies justo en el piso. */
  standingHipY(court) {
    return court.floorY - this.legLength;
  }

  setMoveInput(dir) {
    this.moveDir = dir;
  }

  jump() {
    if (this.grounded) {
      this.vy = -JUMP_SPEED;
      this.grounded = false;
    }
  }

  switchOut() {
    this.onCourt = false;
    this.container.setVisible(false);
    this.nameTag.setVisible(false);
  }

  switchIn(x, y) {
    this.onCourt = true;
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.container.setVisible(true);
    this.nameTag.setVisible(true);
    // Sincronizar la posición visual ya mismo: si el juego está en pausa
    // (ej. el mensaje de inicio de partido), update() todavía no corrió.
    this.container.x = this.x;
    this.container.y = this.y;
    this.container.scaleX = this.scale * this.facing;
    this.nameTag.x = this.x;
    this.nameTag.y = this.y - RIG_LAYOUT.torsoH * this.scale - 14;
  }

  startAction(type) {
    if (this.actionTimer > 0) return;
    this.actionType = type;
    this.actionTimer = ACTION_DURATION;
    if (type === 'steal' || type === 'block') {
      // pequeño impulso hacia adelante en el lunge
      this.vx += this.facing * 70;
    }
  }

  update(dt, court) {
    if (!this.onCourt) return;

    // --- Movimiento horizontal ---
    const dir = this.moveDir || 0;
    if (dir !== 0) this.facing = dir;
    this.vx = Phaser.Math.Linear(this.vx, dir * MOVE_SPEED, Math.min(1, dt * 12));

    // --- Gravedad / salto ---
    if (!this.grounded) {
      this.vy += GRAVITY * dt;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // --- Piso (los pies tocan la línea de piso, no la cadera) ---
    const standingY = this.standingHipY(court);
    if (this.y >= standingY) {
      this.y = standingY;
      this.vy = 0;
      this.grounded = true;
    }

    // --- Paredes de la cancha ---
    this.x = Phaser.Math.Clamp(this.x, court.leftWallX + 20, court.rightWallX - 20);

    // --- Timer de acción (lanzar/robar/tapar) ---
    if (this.actionTimer > 0) {
      this.actionTimer -= dt;
      if (this.actionTimer <= 0) {
        this.actionTimer = 0;
        this.actionType = null;
      }
    }

    this.updateVisuals(dt);
  }

  updateVisuals(dt) {
    this.container.x = this.x;
    this.container.y = this.y;
    this.container.scaleX = this.scale * this.facing;
    this.nameTag.x = this.x;
    this.nameTag.y = this.y - RIG_LAYOUT.torsoH * this.scale - 14;

    const moving = this.grounded && Math.abs(this.vx) > 8;

    if (this.actionType === 'shoot') {
      const t = 1 - this.actionTimer / ACTION_DURATION; // 0 -> 1
      const wind = t < 0.45 ? t / 0.45 : 1 - (t - 0.45) / 0.55;
      this.armR.rotation = Phaser.Math.Linear(0.1, -2.75, Math.max(0, Math.min(1, wind * 1.6)));
      this.armL.rotation = -0.3;
      this.legL.rotation = 0.25;
      this.legR.rotation = -0.25;
    } else if (this.actionType === 'steal' || this.actionType === 'block') {
      this.armR.rotation = -1.35;
      this.armL.rotation = -0.5;
      this.legL.rotation = 0.3;
      this.legR.rotation = -0.3;
    } else if (!this.grounded) {
      this.legL.rotation = Phaser.Math.Linear(this.legL.rotation, 0.5, 0.3);
      this.legR.rotation = Phaser.Math.Linear(this.legR.rotation, -0.5, 0.3);
      this.armL.rotation = Phaser.Math.Linear(this.armL.rotation, -0.4, 0.3);
      this.armR.rotation = Phaser.Math.Linear(this.armR.rotation, this.hasBall ? -1.9 : 0.4, 0.3);
    } else if (moving) {
      this.runPhase += dt * 11 * (Math.abs(this.vx) / MOVE_SPEED);
      this.legL.rotation = Math.sin(this.runPhase) * 0.8;
      this.legR.rotation = -Math.sin(this.runPhase) * 0.8;
      this.armL.rotation = -Math.sin(this.runPhase) * 0.6 + 0.1;
      this.armR.rotation = this.hasBall
        ? -1.6
        : Math.sin(this.runPhase) * 0.6 + 0.1;
      this.torso.y = -Math.abs(Math.sin(this.runPhase)) * 2;
    } else {
      this.legL.rotation = Phaser.Math.Linear(this.legL.rotation, 0, 0.2);
      this.legR.rotation = Phaser.Math.Linear(this.legR.rotation, 0, 0.2);
      this.armL.rotation = Phaser.Math.Linear(this.armL.rotation, 0.08, 0.2);
      this.armR.rotation = Phaser.Math.Linear(this.armR.rotation, this.hasBall ? -1.5 : 0.08, 0.2);
      this.torso.y = Phaser.Math.Linear(this.torso.y, 0, 0.2);
    }
  }

  getHandPosition() {
    return {
      x: this.x + this.facing * 16 * this.scale,
      y: this.y - 48 * this.scale,
    };
  }

  /**
   * ¿La pelota está lo bastante cerca como para tocarla/agarrarla? Compara
   * contra el cuerpo entero (de la cabeza a los pies), no contra un punto
   * fijo: así funciona igual si la pelota está en el piso, a la altura del
   * pecho o por arriba de la cabeza en un salto.
   */
  isTouchingBall(ball, horizontalReach = 30, verticalMargin = 18) {
    const dx = Math.abs(ball.x - this.x);
    if (dx > horizontalReach) return false;
    const topY = this.y - RIG_LAYOUT.torsoH * this.scale - verticalMargin;
    const bottomY = this.y + this.legLength + verticalMargin;
    return ball.y > topY && ball.y < bottomY;
  }

  destroy() {
    this.container.destroy();
    this.nameTag.destroy();
  }
}

export class Ball {
  constructor(scene, x, y) {
    this.scene = scene;
    const key = ensureBallTexture(scene);
    this.sprite = scene.add.image(x, y, key);
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 11;
    this.holder = null;
    this.lastShooter = null;
  }

  pickUp(player) {
    this.holder = player;
    player.hasBall = true;
    this.vx = 0;
    this.vy = 0;
  }

  release() {
    if (this.holder) this.holder.hasBall = false;
    this.holder = null;
  }

  shoot(fromX, fromY, toX, toY, power) {
    this.release();
    this.x = fromX;
    this.y = fromY;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const time = Phaser.Math.Clamp(Math.abs(dx) / 210, 0.45, 0.95);
    this.vx = dx / time;
    this.vy = dy / time - 0.5 * BALL_GRAVITY * time;
  }

  update(dt, court) {
    if (this.holder) {
      const hp = this.holder.getHandPosition();
      this.x = hp.x;
      this.y = hp.y;
    } else {
      this.vy += BALL_GRAVITY * dt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (this.y > court.floorY - this.radius) {
        this.y = court.floorY - this.radius;
        if (Math.abs(this.vy) > 40) {
          this.vy *= -0.58;
          this.vx *= 0.82;
        } else {
          this.vy = 0;
        }
      }
      if (this.x < court.leftWallX + this.radius) {
        this.x = court.leftWallX + this.radius;
        this.vx *= -0.5;
      }
      if (this.x > court.rightWallX - this.radius) {
        this.x = court.rightWallX - this.radius;
        this.vx *= -0.5;
      }
    }

    this.sprite.x = this.x;
    this.sprite.y = this.y;
    this.sprite.rotation += (this.vx * dt) / 40;
  }

  destroy() {
    this.sprite.destroy();
  }
}
