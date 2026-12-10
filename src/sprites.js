// Generación procedural de los sprites "cabezón" (sin usar imágenes externas).
// Cada jugador se arma como un muñeco de papel: torso+cabeza, 2 brazos, 2 piernas,
// cada parte es una textura dibujada una sola vez con Graphics y reutilizada como Image.

const SKIN = 0xe8b48c;
const SKIN_DARK = 0xc98f68; // sombra / contorno piel

// ---------------------------------------------------------------------------
// Texturas compartidas por equipo (piernas y brazos no cambian entre jugadores
// del mismo equipo, solo cambia el torso/cabeza que sí es personal).
// ---------------------------------------------------------------------------
export function ensureTeamLimbTextures(scene, team) {
  const legKey = `leg_${team.id}`;
  const armKey = `arm_${team.id}`;

  if (!scene.textures.exists(legKey)) {
    const g = scene.add.graphics();
    const w = 16;
    const h = 40;
    // cuff del short
    g.fillStyle(team.colors.shorts, 1);
    g.fillRoundedRect(1, 0, w - 2, 10, 4);
    // pierna (piel)
    g.fillStyle(SKIN, 1);
    g.fillRoundedRect(2, 7, w - 4, 22, 5);
    // zapatilla
    g.fillStyle(0x1a1a1a, 1);
    g.fillRoundedRect(0, 30, w, 10, 4);
    g.fillStyle(0xffffff, 1);
    g.fillRect(2, 33, w - 4, 2);
    g.generateTexture(legKey, w, h);
    g.destroy();
  }

  if (!scene.textures.exists(armKey)) {
    const g = scene.add.graphics();
    const w = 14;
    const h = 34;
    // manga
    g.fillStyle(team.colors.jersey, 1);
    g.fillRoundedRect(1, 0, w - 2, 9, 4);
    // brazo (piel)
    g.fillStyle(SKIN, 1);
    g.fillRoundedRect(2, 6, w - 4, 20, 5);
    // mano
    g.fillStyle(SKIN, 1);
    g.fillCircle(w / 2, 28, 6);
    g.generateTexture(armKey, w, h);
    g.destroy();
  }

  return { legKey, armKey };
}

// ---------------------------------------------------------------------------
// Torso + cabeza: acá vive toda la identidad visual de cada jugador
// (franjas del equipo, peinado, barba, aro, etc.)
// ---------------------------------------------------------------------------
export function ensurePlayerTorsoTexture(scene, team, player) {
  const key = `torso_${player.id}`;
  if (scene.textures.exists(key)) return key;

  const w = 76;
  const h = 92;
  const cx = w / 2;
  const g = scene.add.graphics();

  const headR = 21;
  const headCy = 24;
  const shoulderY = 48;
  const waistY = 72;
  const hipY = h; // ancla inferior (cadera) = borde inferior del canvas

  // ---- Torso (jersey) ----
  const topHalf = 23;
  const waistHalf = 17;
  g.fillStyle(team.colors.jersey, 1);
  g.beginPath();
  g.moveTo(cx - topHalf, shoulderY);
  g.lineTo(cx + topHalf, shoulderY);
  g.lineTo(cx + waistHalf, waistY);
  g.lineTo(cx - waistHalf, waistY);
  g.closePath();
  g.fillPath();

  // Franja (si el equipo tiene, ej. Gimnasia)
  if (team.colors.stripe) {
    const stripeY1 = shoulderY + 10;
    const stripeY2 = shoulderY + 20;
    const halfAtStripe = topHalf - ((topHalf - waistHalf) * 10) / (waistY - shoulderY);
    g.fillStyle(team.colors.stripe, 1);
    g.fillRect(cx - halfAtStripe, stripeY1, halfAtStripe * 2, stripeY2 - stripeY1);
    g.fillStyle(team.colors.stripeLine, 1);
    g.fillRect(cx - halfAtStripe, stripeY1, halfAtStripe * 2, 2);
    g.fillRect(cx - halfAtStripe, stripeY2 - 2, halfAtStripe * 2, 2);
  }

  // Ribete (cuello y sisas)
  g.lineStyle(2, team.colors.trim, 1);
  if (team.neckStyle === 'v') {
    g.beginPath();
    g.moveTo(cx - 9, shoulderY);
    g.lineTo(cx, shoulderY + 10);
    g.lineTo(cx + 9, shoulderY);
    g.strokePath();
  } else {
    g.strokeCircle(cx, shoulderY + 2, 10);
  }
  g.beginPath();
  g.moveTo(cx - topHalf, shoulderY);
  g.lineTo(cx - topHalf + 6, shoulderY + 10);
  g.moveTo(cx + topHalf, shoulderY);
  g.lineTo(cx + topHalf - 6, shoulderY + 10);
  g.strokePath();

  // ---- Short ----
  g.fillStyle(team.colors.shorts, 1);
  g.fillRect(cx - waistHalf - 2, waistY, (waistHalf + 2) * 2, hipY - waistY);
  g.fillStyle(team.colors.shortsTrim, 1);
  g.fillRect(cx - waistHalf - 2, waistY, 3, hipY - waistY);
  g.fillRect(cx + waistHalf - 1, waistY, 3, hipY - waistY);

  // ---- Cuello (piel) ----
  g.fillStyle(SKIN, 1);
  g.fillRect(cx - 7, shoulderY - 10, 14, 14);

  // ---- Cabeza ----
  g.fillStyle(SKIN, 1);
  g.fillCircle(cx, headCy, headR);
  g.lineStyle(1.5, SKIN_DARK, 0.6);
  g.strokeCircle(cx, headCy, headR);

  // Orejas
  g.fillStyle(SKIN, 1);
  g.fillCircle(cx - headR + 1, headCy + 6, 4);
  g.fillCircle(cx + headR - 1, headCy + 6, 4);

  // Aro (earring)
  if (player.earring) {
    g.fillStyle(0xd4af37, 1);
    g.fillCircle(cx - headR + 1, headCy + 10, 2);
  }

  // Barba
  if (player.beard) {
    g.fillStyle(player.hair, 1);
    g.beginPath();
    g.moveTo(cx - headR + 3, headCy + 2);
    g.lineTo(cx - 10, headCy + 18);
    g.lineTo(cx, headCy + 22);
    g.lineTo(cx + 10, headCy + 18);
    g.lineTo(cx + headR - 3, headCy + 2);
    g.lineTo(cx + headR - 6, headCy - 2);
    g.lineTo(cx, headCy + 6);
    g.lineTo(cx - headR + 6, headCy - 2);
    g.closePath();
    g.fillPath();
    // vuelve a pintar un óvalo de piel para la boca/mejillas, asi no queda todo tapado
    g.fillStyle(SKIN, 1);
    g.fillEllipse(cx, headCy + 7, 16, 10);
  }

  // Ojos
  g.fillStyle(0x222222, 1);
  g.fillCircle(cx - 7, headCy - 2, 2.2);
  g.fillCircle(cx + 7, headCy - 2, 2.2);

  // Cejas
  g.lineStyle(2, player.hair, 1);
  g.beginPath();
  g.moveTo(cx - 11, headCy - 8);
  g.lineTo(cx - 4, headCy - 9);
  g.moveTo(cx + 4, headCy - 9);
  g.lineTo(cx + 11, headCy - 8);
  g.strokePath();

  // Sonrisa
  g.lineStyle(2, 0x7a3b2e, 1);
  g.beginPath();
  g.arc(cx, headCy + 4, 8, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160));
  g.strokePath();

  // Pelo según estilo
  g.fillStyle(player.hair, 1);
  if (player.hairStyle === 'swept') {
    g.beginPath();
    g.moveTo(cx - headR + 1, headCy - 6);
    g.lineTo(cx - headR + 4, headCy - headR + 2);
    g.lineTo(cx - 6, headCy - headR - 2);
    g.lineTo(cx + 10, headCy - headR + 1);
    g.lineTo(cx + headR - 2, headCy - 4);
    g.lineTo(cx + headR - 6, headCy - 10);
    g.lineTo(cx + 4, headCy - headR + 5);
    g.lineTo(cx - headR + 7, headCy - 9);
    g.closePath();
    g.fillPath();
  } else if (player.hairStyle === 'messy') {
    const spikes = 7;
    g.beginPath();
    g.moveTo(cx - headR + 1, headCy - 2);
    for (let i = 0; i <= spikes; i++) {
      const t = i / spikes;
      const ang = Phaser.Math.DegToRad(200 - t * 200);
      const r = headR + (i % 2 === 0 ? 7 : 2);
      g.lineTo(cx + Math.cos(ang) * r, headCy + Math.sin(ang) * r);
    }
    g.lineTo(cx + headR - 1, headCy - 2);
    g.closePath();
    g.fillPath();
  } else {
    // 'short': casquete prolijo
    g.beginPath();
    g.arc(cx, headCy - 2, headR - 1, Phaser.Math.DegToRad(182), Phaser.Math.DegToRad(358), false);
    g.closePath();
    g.fillPath();
  }

  g.generateTexture(key, w, h);
  g.destroy();

  return key;
}

export function ensureBallTexture(scene) {
  const key = 'ball';
  if (scene.textures.exists(key)) return key;
  const r = 11;
  const g = scene.add.graphics();
  g.fillStyle(0xe8742c, 1);
  g.fillCircle(r, r, r);
  g.lineStyle(1.5, 0x4a2a10, 1);
  g.strokeCircle(r, r, r);
  g.beginPath();
  g.moveTo(0, r);
  g.lineTo(r * 2, r);
  g.moveTo(r, 0);
  g.lineTo(r, r * 2);
  g.strokePath();
  g.generateTexture(key, r * 2, r * 2);
  g.destroy();
  return key;
}

export const RIG_LAYOUT = {
  torsoW: 76,
  torsoH: 92,
  shoulderOffsetY: -48, // desde la cadera (ancla) hasta el hombro
  shoulderOffsetX: 20,
  legOffsetX: 7,
};
