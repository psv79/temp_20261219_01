// ============================================================
//  BaseVnScene — общая база для «визуально-новелльных» сцен.
//  Рисует фон (Phaser) и прогоняет сценарий через DialogueEngine.
// ============================================================
import { UI } from '../core/UI.js';
import { State } from '../core/GameState.js';
import { DialogueEngine } from '../core/DialogueEngine.js';

const SCENE_KEYS = {
  menu: 'MenuScene',
  home: 'HomeScene',
  transport: 'TransportScene',
};

export class BaseVnScene extends Phaser.Scene {
  create() {
    this.ui = new UI(document.getElementById('ui'));
    this.ui.updateHUD(State.stats);
    this.ui.onSaveClick = () => { State.save(); this.ui.toast('Игра сохранена', 'up'); };
    this.ui.onMenuClick = () => this.quitToMenu();
    this.ui.showHUD(false);
    this.bgImage = null;
    this.engine = null;
  }

  // ---------- Фон с эффектом «наезда камеры» ----------
  async setBackground(key, { instant = false } = {}) {
    if (!this.textures.exists(key)) {
      console.warn('[Сцена] нет текстуры фона:', key);
      return;
    }
    const img = this.add.image(640, 360, key).setOrigin(0.5).setDepth(-10);
    this._cover(img);

    const prev = this.bgImage;
    this.bgImage = img;

    if (instant) {
      img.setAlpha(1);
      if (prev) prev.destroy();
      this._kenBurns(img);
      return;
    }

    img.setAlpha(0);
    if (prev) this.tweens.add({ targets: prev, alpha: 0, duration: 500, onComplete: () => prev.destroy() });
    await new Promise((r) => this.tweens.add({ targets: img, alpha: 1, duration: 500, onComplete: r }));
    this._kenBurns(img);
  }

  _cover(img) {
    const src = img.texture.getSourceImage();
    const scale = Math.max(1280 / src.width, 720 / src.height);
    img.setScale(scale);
  }

  _kenBurns(img) {
    const base = img.scaleX;
    img.setScale(base * 1.05);
    this.tweens.add({ targets: img, scale: base, duration: 14000, ease: 'Sine.easeInOut' });
  }

  // ---------- Запуск сценария ----------
  startScript(script, startId, { onNode } = {}) {
    this.engine = new DialogueEngine({
      ui: this.ui,
      script,
      onBackground: (key) => this.setBackground(key),
      onAction: (action, node) => this.handleAction(action, node),
      onEnd: () => this.onScriptEnd(),
      onNode: onNode || (() => {}),
    });
    this.engine.run(startId);
  }

  /** Действия вида "scene:transport", "end" и т.п. */
  async handleAction(action, node) {
    if (action.startsWith('scene:')) {
      const target = SCENE_KEYS[action.slice(6)];
      await this.ui.fade(true);
      if (target) this.scene.start(target);
      else console.warn('[Сцена] неизвестная цель перехода:', action);
      return 'stop';
    }
    return null;
  }

  onScriptEnd() { /* переопределяется в дочерних сценах */ }

  async quitToMenu() {
    if (this.engine) this.engine.stop();
    State.save();
    await this.ui.fade(true);
    this.scene.start('MenuScene');
  }
}
