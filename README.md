# Cabezones Santa Fe — Básquet 2D

Juego de básquet 2D estilo "cabezones" (cabeza grande, cuerpo chico), con dos
clubes de básquet de Santa Fe capital:

- **Gimnasia y Esgrima** (azul) — Alfonso y Sabatini
- **Rivadavia** (rojo) — Cabré y Espichiani

1 vs 1 en cancha: elegís un equipo, controlás a uno de tus dos jugadores y
podés sustituirlo por el otro cuando quieras. La CPU controla al rival.

## Controles

**Teclado**
- `← →` moverse
- `↑` saltar
- `Z` acción contextual: lanzar (si tenés la pelota) / robar (si el rival la
  tiene y estás cerca) / tapón (si saltás cerca de un rival que está lanzando)
- `X` cambiar de jugador (sustitución con tu banco)

**Táctil (celular)** — mismos botones, como controles superpuestos en pantalla.

## Partido

4 cuartos de 30 segundos reales. Gana el que tiene más puntos al terminar el
último cuarto. Al final se guarda el resultado en el historial local del
navegador.

## Stack técnico

- **Phaser 3** (cargado desde CDN, sin paso de build) para escenas, input,
  texto y gráficos.
- **Física propia** (no Arcade Physics): un integrador simple de gravedad/
  velocidad, pensado para que el control del salto/lanzamiento sea predecible
  y fácil de ajustar.
- **Sprites 100% procedurales**: cada "cabezón" se dibuja por código con
  `Phaser.Graphics` (no hay imágenes externas), armado como un muñeco de
  papel (torso+cabeza, 2 brazos, 2 piernas) para poder animarlo corriendo,
  saltando y lanzando. Los colores de camiseta están inspirados en las
  camisetas reales de ambos clubes; los rasgos de cada jugador (pelo, barba,
  aro) salen de fotos de referencia que se usaron solo como guía de diseño
  (no se publican en el repo).
- **Sonidos sintetizados con Web Audio API** (rebote, canasta, bocina): nada
  de archivos de audio que haya que licenciar o descargar.
- **Historial de partidos en `localStorage`**: no hace falta backend ni base
  de datos. Es la opción más simple posible para un sitio 100% estático como
  este, aunque el historial queda guardado por navegador/dispositivo (no es
  un ranking global compartido entre jugadores). Si más adelante quisieran un
  ranking global de verdad, la opción más simple compatible con Vercel sería
  **Vercel KV** (Redis gestionado) con una función serverless liviana que
  lea/escriba el ranking.

## Estructura del proyecto

```
simon/
├── index.html          # entrada, canvas del juego + controles táctiles
├── style.css
├── src/
│   ├── main.js          # arranque de Phaser
│   ├── teams.js         # datos de equipos/jugadores (colores, rasgos)
│   ├── sprites.js        # generación procedural de las texturas "cabezón"
│   ├── entities.js       # Player y Ball (física propia + animación)
│   ├── court.js          # dibujo de la cancha y geometría de los aros
│   ├── ai.js             # IA simple de la CPU
│   ├── input.js          # teclado + botones táctiles unificados
│   ├── sound.js           # efectos de sonido sintetizados
│   ├── storage.js         # historial de partidos en localStorage
│   └── scenes/
│       ├── TeamSelectScene.js
│       ├── MatchScene.js
│       └── ResultScene.js
└── jugadores/            # fotos de referencia (no se versionan, ver .gitignore)
```

## Correr en local

Como usa ES modules, hay que servirlo por HTTP (no sirve abrir el
`index.html` directo con doble clic). Cualquiera de estas opciones funciona:

```bash
# Con Node (si lo tenés instalado)
npx serve .

# Con Python
python -m http.server 8080
```

Y abrís `http://localhost:8080` (o el puerto que te diga la herramienta).

## Subir a GitHub

```bash
cd simon
git init
git add .
git commit -m "Primera versión del juego"
```

Después, en GitHub.com creá un repositorio nuevo vacío (sin README, sin
.gitignore) y conectalo:

```bash
git remote add origin https://github.com/<tu-usuario>/<nombre-repo>.git
git branch -M main
git push -u origin main
```

## Desplegar en Vercel

1. Entrá a [vercel.com](https://vercel.com) e iniciá sesión con tu cuenta de
   GitHub.
2. "Add New..." → "Project" → elegí el repositorio que acabás de subir.
3. En "Framework Preset" dejá **Other** (no hace falta build command ni
   output directory: es un sitio estático, Vercel sirve `index.html` tal
   cual).
4. "Deploy". En un minuto te da una URL pública (`tu-proyecto.vercel.app`)
   para jugar desde la compu o el celular.

Cada vez que hagas `git push` a `main`, Vercel vuelve a desplegar
automáticamente.
