import { getTeam, getOpponent } from '../teams.js';
import { buildCourt, COURT_W, COURT_H } from '../court.js';
import { Player, Ball } from '../entities.js';
import { InputManager } from '../input.js';
import { SimpleAI } from '../ai.js';
import { sfx } from '../sound.js';
import { saveMatchResult } from '../storage.js';

const QUARTER_SECONDS = 30;
const TOTAL_QUARTERS = 4;
const PICKUP_RADIUS = 32;
const ACTION_RANGE = 50;

export class MatchScene extends Phaser.Scene {
  constructor() {
    super('Match');
  }

  init(data) {
    this.humanTeamId = data.humanTeamId;
    this.cpuTeamId = this.humanTeamId === 'gimnasia' ? 'rivadavia' : 'gimnasia';
  }

  create() {
    this.humanTeam = getTeam(this.humanTeamId);
    this.cpuTeam = getOpponent(this.humanTeamId);

    this.court = buildCourt(this);

    this.hoopOwner = {
      left: this.humanTeam.attackSide === 'left' ? this.humanTeamId : this.cpuTeamId,
      right: this.humanTeam.attackSide === 'right' ? this.humanTeamId : this.cpuTeamId,
    };

    this.humanHoop = this.court.hoops[this.humanTeam.attackSide];
    this.cpuHoop = this.court.hoops[this.cpuTeam.attackSide];

    this.scores = { [this.humanTeamId]: 0, [this.cpuTeamId]: 0 };
    this.quarter = 1;
    this.clock = QUARTER_SECONDS;
    this.paused = false;

    this.humanRoster = this.buildRoster(this.humanTeam, true);
    this.cpuRoster = this.buildRoster(this.cpuTeam, false);
    this.humanActiveIndex = 0;
    this.cpuActiveIndex = 0;

    this.positionStarters();

    this.ball = new Ball(this, COURT_W / 2, this.court.floorY - 170);

    this.input_ = new InputManager(this);
    this.events.once('shutdown', () => this.input_.destroy());
    this.ai = new SimpleAI(this, this.cpuActive, this.cpuHoop.x);

    this.buildHud();
    this.showOverlay(`${this.humanTeam.name} vs ${this.cpuTeam.name}\nCuarto 1`, 1400);
  }

  buildRoster(team, isHuman) {
    return team.players.map((cfg, i) => {
      const p = new Player(this, -200, -200, team, cfg, isHuman);
      if (i !== 0) p.switchOut();
      return p;
    });
  }

  positionStarters() {
    const humanStartX = COURT_W * 0.38;
    const cpuStartX = COURT_W * 0.62;
    this.humanActive = this.humanRoster[0];
    this.cpuActive = this.cpuRoster[0];
    this.humanActive.switchIn(humanStartX, this.humanActive.standingHipY(this.court));
    this.cpuActive.switchIn(cpuStartX, this.cpuActive.standingHipY(this.court));
  }

  humanActivePlayer() {
    return this.humanActive;
  }

  buildHud() {
    const style = { fontSize: '22px', fontFamily: 'Arial Black, Arial', color: '#ffffff' };
    this.homeScoreText = this.add.text(40, 14, '', style);
    this.awayScoreText = this.add.text(COURT_W - 40, 14, '', style).setOrigin(1, 0);
    this.quarterText = this.add
      .text(COURT_W / 2, 14, '', { fontSize: '16px', fontFamily: 'Arial', color: '#cfd6e2' })
      .setOrigin(0.5, 0);
    this.clockText = this.add
      .text(COURT_W / 2, 34, '', { fontSize: '20px', fontFamily: 'Arial Black, Arial', color: '#ffffff' })
      .setOrigin(0.5, 0);

    this.overlayText = this.add
      .text(COURT_W / 2, COURT_H / 2, '', {
        fontSize: '28px',
        fontFamily: 'Arial Black, Arial',
        color: '#ffffff',
        align: 'center',
        backgroundColor: '#000000aa',
        padding: { x: 24, y: 16 },
      })
      .setOrigin(0.5)
      .setDepth(100)
      .setVisible(false);

    this.hintText = this.add
      .text(COURT_W / 2, COURT_H - 16, '← → mover  ·  ↑ saltar  ·  Z acción  ·  X cambiar jugador', {
        fontSize: '13px',
        fontFamily: 'Arial',
        color: '#8893a6',
      })
      .setOrigin(0.5, 1);

    this.refreshHud();
  }

  refreshHud() {
    this.homeScoreText.setText(`${this.humanTeam.short}  ${this.scores[this.humanTeamId]}`);
    this.awayScoreText.setText(`${this.scores[this.cpuTeamId]}  ${this.cpuTeam.short}`);
    this.quarterText.setText(`CUARTO ${Math.min(this.quarter, TOTAL_QUARTERS)}/${TOTAL_QUARTERS}`);
    const secs = Math.max(0, Math.ceil(this.clock));
    this.clockText.setText(`0:${secs.toString().padStart(2, '0')}`);
  }

  showOverlay(msg, durationMs) {
    this.overlayText.setText(msg).setVisible(true);
    this.paused = true;
    this.time.delayedCall(durationMs, () => {
      this.overlayText.setVisible(false);
      this.paused = false;
    });
  }

  switchActivePlayer(teamId) {
    const isHuman = teamId === this.humanTeamId;
    const roster = isHuman ? this.humanRoster : this.cpuRoster;
    const currentIndex = isHuman ? this.humanActiveIndex : this.cpuActiveIndex;
    const nextIndex = currentIndex === 0 ? 1 : 0;

    const current = roster[currentIndex];
    const next = roster[nextIndex];

    const hadBall = this.ball.holder === current;
    next.switchIn(current.x, current.y);
    current.switchOut();

    if (hadBall) {
      this.ball.holder = next;
      next.hasBall = true;
      current.hasBall = false;
    }

    if (isHuman) {
      this.humanActiveIndex = nextIndex;
      this.humanActive = next;
    } else {
      this.cpuActiveIndex = nextIndex;
      this.cpuActive = next;
    }
  }

  resolveAction(actor) {
    const isHumanActor = actor.team.id === this.humanTeamId;
    const opponent = isHumanActor ? this.cpuActive : this.humanActive;
    const dist = Math.abs(actor.x - opponent.x);

    if (actor.hasBall) {
      const hoop = isHumanActor ? this.humanHoop : this.cpuHoop;
      actor.startAction('shoot');
      this.time.delayedCall(150, () => this.performShoot(actor, hoop));
      return;
    }

    if (this.ball.holder === opponent && dist < ACTION_RANGE) {
      if (opponent.actionType === 'shoot' && !actor.grounded) {
        actor.startAction('block');
        this.performBlock(actor, opponent);
      } else {
        actor.startAction('steal');
        const success = Math.random() < 0.55;
        if (success) {
          this.ball.release();
          this.ball.pickUp(actor);
          sfx.bounce();
        }
      }
    }
  }

  performShoot(actor, hoop) {
    if (this.ball.holder !== actor) return; // le robaron la pelota durante el gesto
    const hand = actor.getHandPosition();
    const dist = Math.abs(hand.x - hoop.x);
    const spread = Phaser.Math.Clamp(dist / 420, 0, 1) * 55;
    const targetX = hoop.x + Phaser.Math.FloatBetween(-spread, spread);
    const targetY = hoop.rimY + Phaser.Math.FloatBetween(-spread * 0.4, spread * 0.4);

    this.ball.shoot(hand.x, hand.y, targetX, targetY);
    this.ball.lastShooter = actor;
    this.ball.ignorePlayer = actor;
    this.time.delayedCall(280, () => {
      if (this.ball.ignorePlayer === actor) this.ball.ignorePlayer = null;
    });
  }

  performBlock(defender, shooter) {
    if (this.ball.holder === shooter) {
      // todavía tiene la pelota en la mano: tapón limpio
      shooter.actionTimer = 0;
      shooter.actionType = null;
      this.ball.release();
      this.ball.vx = -shooter.facing * 120;
      this.ball.vy = -260;
      this.ball.ignorePlayer = shooter;
      this.time.delayedCall(250, () => {
        if (this.ball.ignorePlayer === shooter) this.ball.ignorePlayer = null;
      });
      sfx.bounce();
    } else if (!this.ball.holder) {
      // la pelota ya salió volando: si está cerca, se desvía
      const dx = this.ball.x - defender.x;
      const dy = this.ball.y - defender.y;
      if (Math.sqrt(dx * dx + dy * dy) < 46) {
        this.ball.vx *= -0.6;
        this.ball.vy = -220;
        sfx.bounce();
      }
    }
  }

  update(time, deltaMs) {
    const dt = Math.min(deltaMs / 1000, 1 / 30);

    this.input_.update();

    if (!this.paused) {
      this.humanActive.setMoveInput(this.input_.moveDir());
      if (this.input_.consumeJump()) this.humanActive.jump();
      if (this.input_.consumeAction()) this.resolveAction(this.humanActive);
      if (this.input_.consumeSwitch()) this.switchActivePlayer(this.humanTeamId);

      this.ai.update(dt);

      this.humanActive.update(dt, this.court);
      this.cpuActive.update(dt, this.court);

      this.updateBallAndScoring(dt);
      this.updateClock(dt);
    } else {
      // consumir igual los botones de flanco para que no se acumulen
      this.input_.consumeJump();
      this.input_.consumeAction();
      this.input_.consumeSwitch();
    }

    this.refreshHud();
  }

  updateBallAndScoring(dt) {
    const ball = this.ball;

    if (!ball.holder) {
      for (const p of [this.humanActive, this.cpuActive]) {
        if (ball.ignorePlayer === p) continue;
        const dx = ball.x - p.x;
        const dy = ball.y - (p.y - 50 * p.scale);
        if (Math.sqrt(dx * dx + dy * dy) < PICKUP_RADIUS) {
          ball.pickUp(p);
          break;
        }
      }
    }

    const prevY = ball.y;
    const prevVy = ball.vy;
    ball.update(dt, this.court);

    if (!ball.holder && prevVy > 0 && ball.vy >= 0) {
      this.checkScore('left', prevY, ball);
      this.checkScore('right', prevY, ball);
    }
  }

  checkScore(side, prevY, ball) {
    const hoop = this.court.hoops[side];
    const crossed = prevY < hoop.rimY && ball.y >= hoop.rimY;
    if (!crossed) return;
    if (Math.abs(ball.x - hoop.x) > hoop.rimHalfWidth) return;

    const scoringTeamId = this.hoopOwner[side];
    this.scores[scoringTeamId] += 2;
    sfx.score();
    this.refreshHud();

    ball.release();
    ball.ignorePlayer = null;
    ball.x = COURT_W / 2;
    ball.y = this.court.floorY - 170;
    ball.vx = 0;
    ball.vy = 0;
  }

  updateClock(dt) {
    this.clock -= dt;
    if (this.clock <= 0) {
      this.clock = 0;
      this.endQuarter();
    }
  }

  endQuarter() {
    sfx.buzzer();
    if (this.quarter >= TOTAL_QUARTERS) {
      this.finishMatch();
      return;
    }
    this.quarter += 1;
    this.clock = QUARTER_SECONDS;
    this.ball.release();
    this.ball.x = COURT_W / 2;
    this.ball.y = this.court.floorY - 170;
    this.ball.vx = 0;
    this.ball.vy = 0;
    this.showOverlay(`Fin del cuarto ${this.quarter - 1}\nArranca el cuarto ${this.quarter}`, 1400);
  }

  finishMatch() {
    this.paused = true;
    const homeScore = this.scores[this.humanTeamId];
    const awayScore = this.scores[this.cpuTeamId];
    let result = 'Empate';
    if (homeScore > awayScore) result = 'Ganaste';
    else if (homeScore < awayScore) result = 'Perdiste';

    saveMatchResult({
      homeShort: this.humanTeam.short,
      awayShort: this.cpuTeam.short,
      homeScore,
      awayScore,
      result,
    });

    this.time.delayedCall(900, () => {
      this.scene.start('Result', {
        humanTeam: this.humanTeam,
        cpuTeam: this.cpuTeam,
        homeScore,
        awayScore,
        result,
      });
    });
  }
}
