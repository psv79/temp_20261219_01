// ============================================================
//  Состояние игры: статы, флаги, позиция в сценарии, сохранение.
//  Всё хранится в localStorage. Один слот сохранения.
// ============================================================

const SAVE_KEY = 'furnitura_save_v1';
const SETTINGS_KEY = 'furnitura_settings_v1';

// Метаданные статов: используются в HUD и тостах.
export const STAT_META = {
  energy: { label: 'Энергия', min: 0, max: 100, bar: true },
  nerves: { label: 'Нервы', min: 0, max: 100, bar: true },
  food:   { label: 'Сытость', min: 0, max: 100, bar: true },
  money:  { label: 'Деньги', min: 0, max: 99999, bar: false, unit: '₽' },
};

const DEFAULT_STATE = () => ({
  version: 1,
  createdAt: Date.now(),
  stats: {
    day: 1,
    energy: 78,
    nerves: 64,
    food: 40,
    money: 2400,
  },
  flags: {},
  // Текущая позиция для «Продолжить»
  scene: 'home',
  node: 'start',
});

class GameStateClass {
  constructor() {
    this.data = DEFAULT_STATE();
    this.settings = this._loadSettings();
  }

  // ---------- Статы ----------
  get stats() { return this.data.stats; }

  /** Возвращает реально применённую дельту (с учётом зажима в min/max). */
  addStat(key, delta) {
    const meta = STAT_META[key];
    if (!meta) return 0;
    const cur = this.data.stats[key] ?? 0;
    const next = Math.max(meta.min, Math.min(meta.max, cur + delta));
    const applied = next - cur;
    this.data.stats[key] = next;
    return applied;
  }

  setStat(key, value) { this.data.stats[key] = value; }

  // ---------- Флаги ----------
  flag(name, value = true) { this.data.flags[name] = value; }
  hasFlag(name) { return !!this.data.flags[name]; }
  getFlag(name, def = null) { return name in this.data.flags ? this.data.flags[name] : def; }

  // ---------- Позиция в сценарии ----------
  setPosition(scene, node) { this.data.scene = scene; this.data.node = node; }
  get position() { return { scene: this.data.scene, node: this.data.node }; }

  // ---------- Сохранение ----------
  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
      return true;
    } catch (e) {
      console.warn('Не удалось сохранить', e);
      return false;
    }
  }

  hasSave() {
    try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      this.data = Object.assign(DEFAULT_STATE(), parsed);
      this.data.stats = Object.assign(DEFAULT_STATE().stats, parsed.stats || {});
      this.data.flags = parsed.flags || {};
      return true;
    } catch (e) {
      console.warn('Сохранение повреждено', e);
      return false;
    }
  }

  clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch {}
  }

  reset() { this.data = DEFAULT_STATE(); }

  // ---------- Настройки (пока только звук, задел на будущее) ----------
  _loadSettings() {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || { sound: true }; }
    catch { return { sound: true }; }
  }
  saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings)); } catch {}
  }
}

export const State = new GameStateClass();
