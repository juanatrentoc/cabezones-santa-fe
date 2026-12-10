// IA simple de la CPU: una máquina de estados muy básica pero efectiva para
// partidos cortos y arcade. Usa las mismas acciones que el jugador humano
// (moverse, saltar, acción contextual) a través de `resolveAction` de MatchScene.

const STEAL_RANGE = 46;
const SHOOT_RANGE = 230;

export class SimpleAI {
  constructor(matchScene, cpuPlayer, hoopX) {
    this.scene = matchScene;
    this.player = cpuPlayer;
    this.hoopX = hoopX;
    this.decisionCooldown = 0;
    this.stealCooldown = 0;
  }

  update(dt) {
    const p = this.player;
    const ball = this.scene.ball;
    const human = this.scene.humanActivePlayer();

    this.decisionCooldown -= dt;
    this.stealCooldown -= dt;

    if (p.hasBall) {
      const dist = Math.abs(p.x - this.hoopX);
      if (dist < SHOOT_RANGE) {
        p.setMoveInput(0);
        if (this.decisionCooldown <= 0) {
          this.decisionCooldown = Phaser.Math.FloatBetween(0.25, 0.6);
          this.scene.resolveAction(p);
        }
      } else {
        p.setMoveInput(Math.sign(this.hoopX - p.x));
      }
      return;
    }

    if (ball.holder === human) {
      // Defender: marcar al rival con pelota
      const dx = human.x - p.x;
      p.setMoveInput(Math.abs(dx) > 6 ? Math.sign(dx) : 0);

      if (human.actionType === 'shoot' && Math.abs(dx) < STEAL_RANGE) {
        // intenta taponar si el rival está lanzando y está cerca
        if (this.stealCooldown <= 0) {
          p.jump();
          this.stealCooldown = 0.5;
          this.scene.time.delayedCall(90, () => this.scene.resolveAction(p));
        }
      } else if (Math.abs(dx) < STEAL_RANGE && this.stealCooldown <= 0) {
        this.stealCooldown = Phaser.Math.FloatBetween(0.5, 0.9);
        this.scene.resolveAction(p);
      }
      return;
    }

    // Pelota libre: ir a buscarla
    const dx = ball.x - p.x;
    p.setMoveInput(Math.abs(dx) > 6 ? Math.sign(dx) : 0);
    if (ball.y < p.y - 40 && p.grounded && Math.abs(dx) < 60) {
      p.jump();
    }
  }
}
