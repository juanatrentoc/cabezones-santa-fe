// Dibuja la cancha (vista de costado) y devuelve la geometría que necesita
// el resto del juego: piso, paredes/tableros y la posición de cada aro.

export const COURT_W = 960;
export const COURT_H = 540;

export function buildCourt(scene) {
  const floorY = 460;
  const leftWallX = 46;
  const rightWallX = COURT_W - 46;
  const rimY = 258;
  const rimHalfWidth = 20;

  const g = scene.add.graphics();

  // Fondo (gimnasio)
  g.fillStyle(0x0d2238, 1);
  g.fillRect(0, 0, COURT_W, COURT_H);
  g.fillStyle(0x123049, 1);
  g.fillRect(0, 0, COURT_W, floorY - 90);

  // Graderías simples (franjas)
  for (let i = 0; i < 6; i++) {
    g.fillStyle(i % 2 === 0 ? 0x16314a : 0x133046, 1);
    g.fillRect(0, 30 + i * 18, COURT_W, 18);
  }

  // Piso de parquet
  g.fillStyle(0xb5793f, 1);
  g.fillRect(0, floorY, COURT_W, COURT_H - floorY);
  g.lineStyle(1, 0x8a5a2c, 0.6);
  for (let x = 0; x < COURT_W; x += 24) {
    g.lineBetween(x, floorY, x, COURT_H);
  }
  g.lineStyle(3, 0xf2e9da, 1);
  g.lineBetween(0, floorY, COURT_W, floorY);

  // Línea y círculo central
  g.lineStyle(3, 0xf2e9da, 0.85);
  g.lineBetween(COURT_W / 2, floorY, COURT_W / 2, floorY - 230);
  g.strokeCircle(COURT_W / 2, floorY - 40, 45);

  // --- Aros ---
  drawHoop(g, leftWallX, rimY, floorY, 1);
  drawHoop(g, rightWallX, rimY, floorY, -1);

  return {
    floorY,
    leftWallX,
    rightWallX,
    hoops: {
      left: { x: leftWallX + 26, rimY, rimHalfWidth },
      right: { x: rightWallX - 26, rimY, rimHalfWidth },
    },
  };
}

function drawHoop(g, wallX, rimY, floorY, dir) {
  // dir = 1 (tablero a la izquierda, aro mirando a la derecha) / -1 (al revés)
  const boardW = 10;
  const boardH = 110;
  const boardX = dir === 1 ? wallX : wallX - boardW;

  g.fillStyle(0xe7e7e7, 0.95);
  g.fillRect(boardX, rimY - boardH / 2 - 10, boardW, boardH);
  g.lineStyle(2, 0x9aa0a6, 1);
  g.strokeRect(boardX, rimY - boardH / 2 - 10, boardW, boardH);

  const rimX = dir === 1 ? wallX + 26 : wallX - 26;

  // Soporte
  g.lineStyle(4, 0xcccccc, 1);
  g.lineBetween(dir === 1 ? wallX : wallX, rimY, rimX, rimY);

  // Aro (naranja)
  g.lineStyle(4, 0xff6a2b, 1);
  g.lineBetween(rimX - 20, rimY, rimX + 20, rimY);

  // Red
  g.lineStyle(1.5, 0xffffff, 0.75);
  for (let i = -16; i <= 16; i += 8) {
    g.lineBetween(rimX + i, rimY, rimX + i * 0.4, rimY + 34);
  }
  g.lineBetween(rimX - 20, rimY, rimX - 8, rimY + 34);
  g.lineBetween(rimX + 20, rimY, rimX + 8, rimY + 34);
  g.strokeLineShape(new Phaser.Geom.Line(rimX - 8, rimY + 34, rimX + 8, rimY + 34));
}
