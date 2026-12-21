// ============================================================
//  HomeScene — Сцена 1: [ДОМ]. Утро Игоря.
// ============================================================
import { BaseVnScene } from './BaseVnScene.js';
import { State, STAT_META } from '../core/GameState.js';
import { HOME_SCRIPT } from '../data/script_home.js';

export class HomeScene extends BaseVnScene {
  constructor() { super('HomeScene'); }

  async create() {
    super.create();
    this._summarized = false;
    this.ui.showHUD(true);
    this.ui.setRoute('home');
    this.ui.locationBanner('ДОМ', '06:10 · утро начинается');
    this.startScript(HOME_SCRIPT, this._resumeNode());
  }

  _resumeNode() {
    const pos = State.position;
    if (pos.scene === 'home' && pos.node && HOME_SCRIPT.nodes[pos.node]) return pos.node;
    return HOME_SCRIPT.start;
  }

  async handleAction(action, node) {
    if (action === 'end:home') { await this._morningSummary(); return 'stop'; }
    return super.handleAction(action, node);
  }

  onScriptEnd() { this._morningSummary(); }

  // Итоги утра + переход к транспорту
  async _morningSummary() {
    if (this._summarized) return;
    this._summarized = true;
    if (this.engine) this.engine.stop();

    const deltas = (this.engine && this.engine.deltas) || {};
    const keys = ['energy', 'nerves', 'food', 'money'];
    const rows = keys.map((k) => {
      const meta = STAT_META[k];
      const d = deltas[k] || 0;
      const cls = d > 0 ? 'up' : (d < 0 ? 'down' : '');
      const sign = d > 0 ? '+' : '';
      const txt = d === 0 ? '—' : `${sign}${d}${meta.unit || ''}`;
      return `<div class="row"><span>${meta.label} — <b>${State.stats[k]}${meta.unit || ''}</b></span><span class="${cls}">${txt}</span></div>`;
    }).join('');

    const late = State.hasFlag('late_risk');

    await this.ui.showCard({
      title: 'УТРО ЗАКОНЧЕНО',
      html: `
        <p>${late ? 'Ты вышел позже, чем надо. Автобус ждать не будет.' : 'Ты успел собраться без паники. Пока что.'}</p>
        <div class="summary">${rows}</div>`,
      buttons: [{ label: 'Выйти из дома →', value: 'go' }],
    });

    await this.ui.fade(true);
    this.scene.start('TransportScene');
  }
}
