import { TEAMS } from '../teams.js';
import { ensureTeamLimbTextures, ensurePlayerTorsoTexture } from '../sprites.js';
import { getHistory } from '../storage.js';
import { COURT_W, COURT_H } from '../court.js';

export class TeamSelectScene extends Phaser.Scene {
  constructor() {
    super('TeamSelect');
  }

  create() {
    this.add.rectangle(0, 0, COURT_W, COURT_H, 0x0b0f1a).setOrigin(0);

    this.add
      .text(COURT_W / 2, 48, 'CABEZONES SANTA FE', {
        fontSize: '38px',
        fontFamily: 'Arial Black, Arial',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add
      .text(COURT_W / 2, 86, 'Elegí tu equipo (1 vs 1, con suplente para cambiar)', {
        fontSize: '16px',
        fontFamily: 'Arial',
        color: '#b9c2d0',
      })
      .setOrigin(0.5);

    this.buildTeamCard(TEAMS.gimnasia, COURT_W * 0.27, 0x16213e);
    this.buildTeamCard(TEAMS.rivadavia, COURT_W * 0.73, 0x3a1016);

    this.buildHistoryPanel();
  }

  buildTeamCard(team, cx, bgColor) {
    const panelW = 320;
    const panelH = 340;
    const panelY = 240;

    const panel = this.add.rectangle(cx, panelY, panelW, panelH, bgColor, 0.9).setStrokeStyle(3, 0xffffff, 0.5);
    panel.setInteractive({ useHandCursor: true });

    this.add
      .text(cx, panelY - panelH / 2 + 28, team.name, {
        fontSize: '24px',
        fontFamily: 'Arial Black, Arial',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    ensureTeamLimbTextures(this, team);
    team.players.forEach((p, i) => {
      const key = ensurePlayerTorsoTexture(this, team, p);
      const px = cx + (i === 0 ? -70 : 70);
      const py = panelY + 30;
      this.add.image(px, py, key).setScale(1.6).setOrigin(0.5, 0.8);
      this.add
        .text(px, py + 80, p.name, {
          fontSize: '15px',
          fontFamily: 'Arial',
          color: '#ffffff',
        })
        .setOrigin(0.5);
    });

    const playBtn = this.add
      .text(cx, panelY + panelH / 2 - 30, 'JUGAR', {
        fontSize: '20px',
        fontFamily: 'Arial Black, Arial',
        color: '#0b0f1a',
        backgroundColor: '#ffffff',
        padding: { x: 18, y: 8 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    const start = () => this.scene.start('Match', { humanTeamId: team.id });
    panel.on('pointerdown', start);
    playBtn.on('pointerdown', start);
  }

  buildHistoryPanel() {
    const history = getHistory();
    if (history.length === 0) return;

    this.add
      .text(COURT_W / 2, 430, 'Últimos resultados', {
        fontSize: '14px',
        fontFamily: 'Arial',
        color: '#8893a6',
      })
      .setOrigin(0.5);

    const lines = history.slice(0, 3).map((h) => {
      return `${h.homeShort} ${h.homeScore} - ${h.awayScore} ${h.awayShort}  (${h.result})`;
    });

    this.add
      .text(COURT_W / 2, 455, lines.join('\n'), {
        fontSize: '13px',
        fontFamily: 'Arial',
        color: '#b9c2d0',
        align: 'center',
      })
      .setOrigin(0.5, 0);
  }
}
