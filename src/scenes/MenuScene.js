// ============================================================
//  MenuScene — главное меню.
// ============================================================
import { BaseVnScene } from './BaseVnScene.js';
import { State } from '../core/GameState.js';

export class MenuScene extends BaseVnScene {
  constructor() { super('MenuScene'); }

  async create() {
    super.create();
    await this.setBackground('bg_title', { instant: true });
    this._buildMenu();
  }

  _buildMenu() {
    const menu = document.createElement('div');
    menu.className = 'menu clickable';
    const hasSave = State.hasSave();
    menu.innerHTML = `
      <div class="logo">ФУРНИТУРА</div>
      <div class="sub">ЖИЗНЬ И РАБОТА КЛАДОВЩИКА</div>
      <button class="b-new" type="button">НОВАЯ ИГРА</button>
      <button class="b-cont" type="button" ${hasSave ? '' : 'disabled'}>ПРОДОЛЖИТЬ</button>
      <button class="b-about" type="button">ОБ ИГРЕ</button>
      <div class="disc">18+ · ненормативная лексика · прототип</div>
      <div class="ver">v0.1 · вертикальный срез</div>
    `;
    this.ui.root.appendChild(menu);
    requestAnimationFrame(() => menu.classList.add('on'));

    menu.querySelector('.b-new').onclick = () => this._newGame();
    if (hasSave) menu.querySelector('.b-cont').onclick = () => this._continue();
    menu.querySelector('.b-about').onclick = () => this._about();
  }

  async _newGame() {
    State.reset();
    State.save();
    this.ui.root.querySelector('.menu')?.remove();
    await this.ui.fade(true);
    this.scene.start('HomeScene');
  }

  async _continue() {
    State.load();
    this.ui.root.querySelector('.menu')?.remove();
    await this.ui.fade(true);
    const map = { home: 'HomeScene', transport: 'TransportScene', menu: 'MenuScene' };
    this.scene.start(map[State.position.scene] || 'HomeScene');
  }

  async _about() {
    await this.ui.showCard({
      title: 'ОБ ИГРЕ',
      html: `
        <p>Сатирическая чёрная драмеди о кладовщике склада фурнитуры на заводе ПВХ-окон.</p>
        <p style="font-size:15px;color:#9a948a">Прототип v0.1 — вертикальный срез: утро Игоря дома.
        Далее по плану: транспорт, завод/склад, напарник Сергей.</p>
        <p style="font-size:13px;color:#6a6560">Управление: клик или пробел — дальше, клик по варианту — выбор.
        Прогресс сохраняется автоматически после каждой реплики.</p>`,
      buttons: [{ label: 'Понятно', value: 'ok' }],
    });
  }
}
