import { COURT_W, COURT_H } from '../court.js';

export class ResultScene extends Phaser.Scene {
  constructor() {
    super('Result');
  }

  init(data) {
    this.data_ = data;
  }

  create() {
    const { humanTeam, cpuTeam, homeScore, awayScore, result } = this.data_;

    this.add.rectangle(0, 0, COURT_W, COURT_H, 0x0b0f1a).setOrigin(0);

    const color = result === 'Ganaste' ? '#4ade80' : result === 'Perdiste' ? '#f87171' : '#facc15';
    this.add
      .text(COURT_W / 2, 140, result.toUpperCase(), {
        fontSize: '52px',
        fontFamily: 'Arial Black, Arial',
        color,
      })
      .setOrigin(0.5);

    this.add
      .text(COURT_W / 2, 220, `${humanTeam.short}  ${homeScore}  -  ${awayScore}  ${cpuTeam.short}`, {
        fontSize: '30px',
        fontFamily: 'Arial Black, Arial',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.add
      .text(COURT_W / 2, 260, `${humanTeam.name} vs ${cpuTeam.name}`, {
        fontSize: '16px',
        fontFamily: 'Arial',
        color: '#8893a6',
      })
      .setOrigin(0.5);

    const btnStyle = {
      fontSize: '20px',
      fontFamily: 'Arial Black, Arial',
      color: '#0b0f1a',
      backgroundColor: '#ffffff',
      padding: { x: 22, y: 10 },
    };

    const revancha = this.add
      .text(COURT_W / 2 - 110, 340, 'REVANCHA', btnStyle)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    const menu = this.add
      .text(COURT_W / 2 + 110, 340, 'MENÚ', btnStyle)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    revancha.on('pointerdown', () => this.scene.start('Match', { humanTeamId: humanTeam.id }));
    menu.on('pointerdown', () => this.scene.start('TeamSelect'));
  }
}
