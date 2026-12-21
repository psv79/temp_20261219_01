// ============================================================
//  TransportScene — Сцена 2: [ТРАНСПОРТ]. Остановка и автобус.
// ============================================================
import { BaseVnScene } from './BaseVnScene.js';
import { State, STAT_META } from '../core/GameState.js';
import { TRANSPORT_SCRIPT } from '../data/script_transport.js';

export class TransportScene extends BaseVnScene {
  constructor() { super('TransportScene'); }

  async create() {
    super.create();
    this._finished = false;
    this.ui.showHUD(true);
    this.ui.setRoute('transport');
    await this.setBackground('bg_stop', { instant: true });
    this.ui.locationBanner('ТРАНСПОРТ', '07:04 · остановка → автобус → завод');
    this.startScript(TRANSPORT_SCRIPT, this._resumeNode(), {
      onNode: (id) => {
        if (id === 'bus_arrive' || id === 'interior' || id === 'arrival_stop') this.ui.shake();
      },
    });
  }

  _resumeNode() {
    const pos = State.position;
    if (pos.scene === 'transport' && pos.node && TRANSPORT_SCRIPT.nodes[pos.node]) return pos.node;
    return TRANSPORT_SCRIPT.start;
  }

  async handleAction(action, node) {
    if (action === 'end:transport') { await this._arrivalSummary(); return 'stop'; }
    return super.handleAction(action, node);
  }

  onScriptEnd() { this._arrivalSummary(); }

  // Итоги дороги + переход к заводу
  async _arrivalSummary() {
    if (this._finished) return;
    this._finished = true;
    if (this.engine) this.engine.stop();
    this.ui.hideDialogue();

    const deltas = (this.engine && this.engine.deltas) || {};
    const rows = ['energy', 'nerves', 'food', 'money'].map((k) => {
      const meta = STAT_META[k];
      const d = deltas[k] || 0;
      const cls = d > 0 ? 'up' : (d < 0 ? 'down' : '');
      const sign = d > 0 ? '+' : '';
      const txt = d === 0 ? '—' : `${sign}${d}${meta.unit || ''}`;
      return `<div class="row"><span>${meta.label} — <b>${State.stats[k]}${meta.unit || ''}</b></span><span class="${cls}">${txt}</span></div>`;
    }).join('');

    const late = State.hasFlag('late_risk');
    const gaveSeat = State.hasFlag('gave_seat');

    await this.ui.showCard({
      title: 'ВЫ У ЗАВОДА',
      html: `
        <p>${late ? 'Ты всё-таки успел на автобус. С запасом в ноль минут.' : 'Дорога прошла без потерь. Если не считать нервов.'}
        ${gaveSeat ? ' Даже место бабушке уступил — можно заносить в анналы.' : ''}</p>
        <div class="summary">${rows}</div>`,
      buttons: [{ label: 'Войти на завод →', value: 'go' }],
    });

    await this.ui.fade(true);
    this.scene.start('MenuScene');
  }
}
