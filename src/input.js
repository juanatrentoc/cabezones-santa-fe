// Entradas unificadas: teclado (desktop) + botones táctiles (celular).
// La escena del partido solo consulta este objeto, sin importarle el origen.

export class InputManager {
  constructor(scene) {
    const kb = scene.input.keyboard;
    this.keyLeft = kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
    this.keyRight = kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
    this.keyUp = kb.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    this.keyAction = kb.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.keySwitch = kb.addKey(Phaser.Input.Keyboard.KeyCodes.X);

    this.touchLeft = false;
    this.touchRight = false;
    this._jumpEdge = false;
    this._actionEdge = false;
    this._switchEdge = false;
    this._boundListeners = []; // para poder desengancharlos en destroy()

    this._bindHold('btn-left', (down) => (this.touchLeft = down));
    this._bindHold('btn-right', (down) => (this.touchRight = down));
    this._bindPress('btn-jump', () => (this._jumpEdge = true));
    this._bindPress('btn-action', () => (this._actionEdge = true));
    this._bindPress('btn-switch', () => (this._switchEdge = true));
  }

  _bindHold(id, onChange) {
    const el = document.getElementById(id);
    if (!el) return;
    const down = (e) => {
      e.preventDefault();
      onChange(true);
    };
    const up = (e) => {
      e.preventDefault();
      onChange(false);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('pointercancel', up);
    this._boundListeners.push(
      { el, type: 'pointerdown', fn: down },
      { el, type: 'pointerup', fn: up },
      { el, type: 'pointerleave', fn: up },
      { el, type: 'pointercancel', fn: up },
    );
  }

  _bindPress(id, onPress) {
    const el = document.getElementById(id);
    if (!el) return;
    const fn = (e) => {
      e.preventDefault();
      onPress();
    };
    el.addEventListener('pointerdown', fn);
    this._boundListeners.push({ el, type: 'pointerdown', fn });
  }

  /** Desengancha todos los listeners de los botones táctiles (llamar al salir de la escena). */
  destroy() {
    this._boundListeners.forEach(({ el, type, fn }) => el.removeEventListener(type, fn));
    this._boundListeners = [];
  }

  moveDir() {
    const left = this.keyLeft.isDown || this.touchLeft;
    const right = this.keyRight.isDown || this.touchRight;
    if (left && !right) return -1;
    if (right && !left) return 1;
    return 0;
  }

  /** Llamar una vez por frame, antes de consumir los botones de flanco. */
  update() {
    if (Phaser.Input.Keyboard.JustDown(this.keyUp)) this._jumpEdge = true;
    if (Phaser.Input.Keyboard.JustDown(this.keyAction)) this._actionEdge = true;
    if (Phaser.Input.Keyboard.JustDown(this.keySwitch)) this._switchEdge = true;
  }

  consumeJump() {
    const v = this._jumpEdge;
    this._jumpEdge = false;
    return v;
  }

  consumeAction() {
    const v = this._actionEdge;
    this._actionEdge = false;
    return v;
  }

  consumeSwitch() {
    const v = this._switchEdge;
    this._switchEdge = false;
    return v;
  }
}
