// ============================================================
//  DialogueEngine — проигрывает граф сценария (узлы + выборы).
//  Сценарий — чистые данные (см. src/data/script_*.js), движок их
//  только исполняет. Так контент легко писать и дописывать.
// ============================================================
import { State, STAT_META } from './GameState.js';

export class DialogueEngine {
  /**
   * @param {object} o
   * @param {UI}     o.ui
   * @param {object} o.script            — { id, start, nodes }
   * @param {Function} [o.onBackground]  — колбэк смены фона (key)
   * @param {Function} [o.onAction]      — колбэк спец-действий (action, node)
   * @param {Function} [o.onEnd]         — конец сценария
   * @param {Function} [o.onNode]        — на каждый узел (id, node)
   */
  constructor({ ui, script, onBackground, onAction, onEnd, onNode }) {
    this.ui = ui;
    this.script = script;
    this.onBackground = onBackground || (() => {});
    this.onAction = onAction || null;
    this.onEnd = onEnd || (() => {});
    this.onNode = onNode || (() => {});
    this.deltas = {};   // накопленные изменения статов за прохождение сцены
    this.stopped = false;
  }

  stop() { this.stopped = true; }

  async run(startId = this.script.start) {
    let id = startId;
    while (id && !this.stopped) {
      const node = this.script.nodes[id];
      if (!node) { console.warn('[Движок] нет узла:', id); break; }

      State.setPosition(this.script.id, id);
      this.onNode(id, node);

      if (node.bg) await this.onBackground(node.bg);

      this._applyEffects(node);

      // Произвольный код-хук узла (для особых сцен)
      if (typeof node.run === 'function') {
        const r = await node.run({ ui: this.ui, state: State, engine: this });
        if (r === 'stop') return;
      }

      // Спец-действие (уход в другую сцену и т.п.)
      if (node.action) {
        if (this.onAction) {
          const r = await this.onAction(node.action, node);
          if (r === 'stop') return;
        }
        if (node.action === 'end') { this.ui.hideDialogue(); return; }
      }

      if (node.choices) {
        // Текст-подводка (без ожидания клика) + меню выбора
        if (node.text) await this.ui.playLine(node, { wait: false });

        const prepared = node.choices.map((c, i) => ({
          c, i, ok: c.onlyIf ? !!c.onlyIf(State) : true,
        }));
        const shown = prepared.filter((p) => p.ok || p.c.showLocked);
        const list = shown.map((p) => ({
          text: typeof p.c.text === 'function' ? p.c.text(State) : p.c.text,
          tag: p.c.tag,
          disabled: !p.ok,
        }));

        const picked = await this.ui.showChoices(list, { title: node.choiceTitle || 'Что делать?' });
        const chosen = shown[picked];
        this._applyEffects(chosen.c);
        id = typeof chosen.c.goto === 'function' ? chosen.c.goto(State) : chosen.c.goto;
      } else {
        if (node.text) await this.ui.playLine(node, { wait: node.wait !== false });
        if (node.end) { this.ui.hideDialogue(); return; }
        id = typeof node.next === 'function' ? node.next(State) : node.next;
      }
    }
    if (!this.stopped) this.onEnd();
  }

  _applyEffects(obj) {
    if (obj.set) {
      for (const [key, val] of Object.entries(obj.set)) {
        if (key === 'day') { State.stats.day += val; continue; }
        if (!(key in STAT_META)) continue;
        const applied = State.addStat(key, val);
        this.deltas[key] = (this.deltas[key] || 0) + applied;
        if (applied !== 0) {
          const meta = STAT_META[key];
          const sign = applied > 0 ? '+' : '';
          this.ui.toast(`${sign}${applied}${meta.unit || ''} ${meta.label}`, applied > 0 ? 'up' : 'down');
        }
      }
    }
    if (obj.flags) {
      for (const [k, v] of Object.entries(obj.flags)) State.flag(k, v);
    }
    State.save();
  }
}
