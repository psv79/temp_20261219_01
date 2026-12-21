// ============================================================
//  TransportScene — Сцена 2: [ТРАНСПОРТ]. Пока заглушка-тизер
//  (полноценная сцена дописывается на следующем шаге проекта).
// ============================================================
import { BaseVnScene } from './BaseVnScene.js';

// Мини-сценарий поездки (тизер следующей главы)
const TRANSPORT_TEASER = {
  id: 'transport',
  start: 'start',
  nodes: {
    start: {
      bg: 'bg_bus', speaker: 'narration',
      text: '07:04. Подъезд. Воздух — как из выхлопной трубы, сдобренный утренним морозцем.\nТы идёшь к остановке, и в кармане вибрирует телефон.',
      next: 'vibro',
    },
    vibro: {
      speaker: 'igor_think',
      text: 'Слушай, ну кто пишет в такую рань. Опять эти рассылки из магазина, которых я не подписывался.',
      next: 'phone',
    },
    phone: {
      speaker: 'phone',
      text: 'СЕРГЕЙ: «шеф, я сегодня с ночи в цех заеду, заберу новую партию ручек. если проспишь — я не виноват 😏»',
      next: 'reaction',
    },
    reaction: {
      speaker: 'igor_think',
      text: 'Этот смайлик. Точно издевается. Хотя чего ему издеваться — он же не пишет, что я просплю. Или пишет?\nТак, не думай. Автобус идёт.',
      next: 'end_teaser',
    },
    end_teaser: {
      action: 'scene:factory',
    },
  },
};

export class TransportScene extends BaseVnScene {
  constructor() { super('TransportScene'); }

  async create() {
    super.create();
    this.ui.showHUD(true);
    await this.setBackground('bg_bus', { instant: true });
    this.startScript(TRANSPORT_TEASER, 'start');
  }

  async handleAction(action) {
    if (action === 'scene:factory') {
      if (this.engine) this.engine.stop();
      await this.ui.showCard({
        title: 'ДАЛЬШЕ — ЗАВОД',
        html: `<p>Следующая глава: <b>[ЗАВОД / СКЛАД]</b> — приёмка фурнитуры, накладные,
               вечно недовольный мастер и напарник <b>Сергей</b>.</p>
               <p style="font-size:15px;color:#9a948a">Эта сцена ещё не собрана в вертикальном срезе v0.1.</p>`,
        buttons: [{ label: 'В главное меню', value: 'menu' }],
      });
      await this.ui.fade(true);
      this.scene.start('MenuScene');
      return 'stop';
    }
    return super.handleAction(action);
  }
}
