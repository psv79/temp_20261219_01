// ============================================================
//  UI — весь текстовый интерфейс делается через DOM поверх канваса.
//  Так текст остаётся "настоящим" (шрифты, переносы, скролл) и легко
//  стилизуется CSS, а Phaser отвечает только за картинку.
// ============================================================
import { getSpeaker } from '../data/characters.js';
import { STAT_META } from './GameState.js';
import { imgUrl } from '../data/assets.js';

export class UI {
  constructor(root = document.getElementById('ui')) {
    this.root = root;
    this._typeTimer = null;
    this.typeSpeed = 16; // мс на два символа
    // Внешние обработчики кнопок HUD (назначит сцена)
    this.onSaveClick = null;
    this.onMenuClick = null;
    this._build();
  }

  // ---------- Сборка статичного каркаса ----------
  _build() {
    this.root.innerHTML = '';

    // HUD
    this.hudEl = document.createElement('div');
    this.hudEl.className = 'hud';
    this.hudEl.innerHTML = `
      <div class="chip day">ДЕНЬ <b class="day-num">1</b></div>
      <div class="route" aria-hidden="true">
        <span class="r-step" data-step="home"><i></i>ДОМ</span>
        <span class="r-arrow">→</span>
        <span class="r-step" data-step="transport"><i></i>ТРАНСПОРТ</span>
        <span class="r-arrow">→</span>
        <span class="r-step" data-step="factory"><i></i>ЗАВОД</span>
        <span class="r-arrow">→</span>
        <span class="r-step" data-step="evening"><i></i>ДОМ</span>
      </div>
      <div class="chip">Энергия <div class="bar energy"><i></i></div></div>
      <div class="chip">Нервы <div class="bar nerves"><i></i></div></div>
      <div class="chip">Сытость <div class="bar food"><i></i></div></div>
      <div class="chip">Касса <b class="money">0 ₽</b></div>
      <div class="spacer"></div>
      <button class="btn save-btn">Сохранить</button>
      <button class="btn menu-btn">Меню</button>
    `;
    this.root.appendChild(this.hudEl);

    this.routeEl = this.hudEl.querySelector('.route');
    this.dayEl = this.hudEl.querySelector('.day-num');
    this.moneyEl = this.hudEl.querySelector('.money');
    this.bars = {
      energy: this.hudEl.querySelector('.bar.energy > i'),
      nerves: this.hudEl.querySelector('.bar.nerves > i'),
      food:   this.hudEl.querySelector('.bar.food > i'),
    };
    this.hudEl.querySelector('.save-btn').addEventListener('click', () => this.onSaveClick && this.onSaveClick());
    this.hudEl.querySelector('.menu-btn').addEventListener('click', () => this.onMenuClick && this.onMenuClick());

    // Тосты
    this.toastsEl = document.createElement('div');
    this.toastsEl.className = 'toasts';
    this.root.appendChild(this.toastsEl);

    // Диалоговое окно
    this.dialogueEl = document.createElement('div');
    this.dialogueEl.className = 'dialogue clickable';
    this.dialogueEl.innerHTML = `
      <div class="portrait hidden"><img alt="" /></div>
      <div class="body">
        <div class="speaker"></div>
        <div class="text"></div>
        <div class="hint">далее <b>▶</b> &nbsp;<span class="skip-hint">(клик / пробел)</span></div>
      </div>
    `;
    this.root.appendChild(this.dialogueEl);
    this.portraitEl = this.dialogueEl.querySelector('.portrait');
    this.portraitImg = this.dialogueEl.querySelector('.portrait img');
    // Если картинка-портрет не найдётся — просто прячем рамку, реплика останется.
    this.portraitImg.addEventListener('error', () => this.portraitEl.classList.add('hidden'));
    this.speakerEl = this.dialogueEl.querySelector('.speaker');
    this.textEl = this.dialogueEl.querySelector('.text');

    // Выборы
    this.choicesEl = document.createElement('div');
    this.choicesEl.className = 'choices';
    this.root.appendChild(this.choicesEl);

    // Затемняющий оверлей (переходы между сценами)
    this.faderEl = document.createElement('div');
    this.faderEl.className = 'fader';
    this.root.appendChild(this.faderEl);
  }

  // ---------- HUD ----------
  showHUD(on = true) { this.hudEl.classList.toggle('on', on); }

  /** Индикатор маршрута дня: home → transport → factory → evening */
  setRoute(step) {
    const order = ['home', 'transport', 'factory', 'evening'];
    const idx = order.indexOf(step);
    this.routeEl.classList.toggle('on', idx >= 0);
    this.routeEl.querySelectorAll('.r-step').forEach((el) => {
      const i = order.indexOf(el.dataset.step);
      el.classList.toggle('active', i === idx);
      el.classList.toggle('passed', i >= 0 && i < idx);
    });
  }

  updateHUD(stats) {
    this.dayEl.textContent = stats.day;
    for (const key of ['energy', 'nerves', 'food']) {
      const meta = STAT_META[key];
      const pct = ((stats[key] - meta.min) / (meta.max - meta.min)) * 100;
      this.bars[key].style.width = Math.max(0, Math.min(100, pct)) + '%';
    }
    this.moneyEl.textContent = stats.money + ' ₽';
  }

  /** Короткий баннер с названием локации (появляется и исчезает сам). */
  locationBanner(title, subtitle = '') {
    const el = document.createElement('div');
    el.className = 'loc-banner';
    el.innerHTML = `<div class="loc-title"></div>${subtitle ? '<div class="loc-sub"></div>' : ''}`;
    el.querySelector('.loc-title').textContent = title;
    if (subtitle) el.querySelector('.loc-sub').textContent = subtitle;
    this.root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    setTimeout(() => {
      if (!el.isConnected) return;
      el.classList.remove('on');
      setTimeout(() => el.remove(), 600);
    }, 2000);
  }

  /** Короткая тряска сцены (автобус, будильник и т.п.). */
  shake() {
    const stage = document.getElementById('stage');
    if (!stage) return;
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
    setTimeout(() => stage.classList.remove('shake'), 600);
  }

  // ---------- Тосты ----------
  toast(text, dir = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + dir;
    el.textContent = text;
    this.toastsEl.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  // ---------- Реплика ----------
  _renderLine(node) {
    const sp = getSpeaker(node.speaker || 'narration');
    this.dialogueEl.classList.toggle('think', sp.cls === 'think');
    this.dialogueEl.classList.toggle('narr', sp.cls === 'narr');
    this.dialogueEl.classList.toggle('phone', node.speaker === 'phone');

    const portraitKey = ('portrait' in node) ? node.portrait : sp.portrait;
    if (portraitKey) {
      this.portraitImg.src = imgUrl(portraitKey);
      this.portraitEl.classList.remove('hidden');
    } else {
      this.portraitEl.classList.add('hidden');
    }

    this.speakerEl.textContent = sp.name || '';
    this.speakerEl.style.color = sp.cls === 'think' ? '#93b3c9' : (sp.cls === 'narr' ? '#9a948a' : '#e0a83c');
  }

  /**
   * Показать реплику.
   * @param {object} node  узел сценария (speaker/text/portrait)
   * @param {object} opts  { wait: true } — ждать клика; false — только напечатать
   */
  async playLine(node, { wait = true } = {}) {
    this._renderLine(node);
    this.dialogueEl.classList.add('on', 'waiting');

    const full = node.text || '';
    let typing = true;
    let resolveLine;
    const lineDone = new Promise((r) => (resolveLine = r));

    clearInterval(this._typeTimer);
    this.textEl.textContent = '';

    const typeDone = new Promise((r) => {
      if (!full) { typing = false; this.dialogueEl.classList.remove('waiting'); r(); return; }
      let i = 0;
      this._typeTimer = setInterval(() => {
        i += 2;
        this.textEl.textContent = full.slice(0, i);
        if (i >= full.length) {
          clearInterval(this._typeTimer);
          typing = false;
          this.dialogueEl.classList.remove('waiting');
          r();
        }
      }, this.typeSpeed);
    });

    const finishTyping = () => {
      if (!typing) return;
      clearInterval(this._typeTimer);
      this.textEl.textContent = full;
      typing = false;
      this.dialogueEl.classList.remove('waiting');
    };

    const advance = () => {
      if (typing) { finishTyping(); if (!wait) resolveLine(); return; }
      resolveLine();
    };
    const onClick = () => advance();
    const onKey = (e) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); advance(); }
    };

    this.dialogueEl.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);

    if (!wait) {
      typeDone.then(() => setTimeout(resolveLine, 150));
    }

    await lineDone;

    this.dialogueEl.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  }

  hideDialogue() { this.dialogueEl.classList.remove('on'); }

  // ---------- Выборы ----------
  /**
   * @param {Array<{text:string, tag?:string, disabled?:boolean}>} list
   * @returns {Promise<number>} индекс выбранного пункта в списке
   */
  showChoices(list, { title = 'Что делать?' } = {}) {
    return new Promise((resolve) => {
      this.choicesEl.innerHTML = '';
      const t = document.createElement('div');
      t.className = 'title';
      t.textContent = title;
      this.choicesEl.appendChild(t);

      list.forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        const span = document.createElement('span');
        span.textContent = c.text;
        b.appendChild(span);
        if (c.tag) {
          const tg = document.createElement('span');
          tg.className = 'tag';
          tg.textContent = c.tag;
          b.appendChild(tg);
        }
        if (c.disabled) {
          b.classList.add('locked');
          b.disabled = true;
        } else {
          b.onclick = () => { this.hideChoices(); resolve(i); };
        }
        this.choicesEl.appendChild(b);
      });
      this.choicesEl.classList.add('on');
    });
  }

  hideChoices() {
    this.choicesEl.classList.remove('on');
    this.choicesEl.innerHTML = '';
  }

  // ---------- Переходы ----------
  fade(on) {
    this.faderEl.classList.toggle('on', on);
    return new Promise((r) => setTimeout(r, 530));
  }

  /** Карточка по центру с кнопками. Возвращает value нажатой кнопки. */
  showCard({ title = '', html = '', buttons = [{ label: 'OK', value: 'ok' }] } = {}) {
    return new Promise((resolve) => {
      const card = document.createElement('div');
      card.className = 'center-card clickable';

      if (title) {
        const h = document.createElement('h2');
        h.textContent = title;
        card.appendChild(h);
      }
      if (html) {
        const body = document.createElement('div');
        body.className = 'card-body';
        body.innerHTML = html;
        card.appendChild(body);
      }
      buttons.forEach((b, i) => {
        const btn = document.createElement('button');
        btn.textContent = b.label;
        btn.onclick = () => {
          card.classList.remove('on');
          setTimeout(() => card.remove(), 400);
          resolve(b.value !== undefined ? b.value : i);
        };
        card.appendChild(btn);
      });

      this.root.appendChild(card);
      requestAnimationFrame(() => card.classList.add('on'));
    });
  }

  /** Убрать все временные всплывающие элементы (карточки, выборы). */
  clearTransient() {
    this.hideChoices();
    this.hideDialogue();
    this.root.querySelectorAll('.center-card').forEach((el) => el.remove());
    this.root.querySelectorAll('.menu').forEach((el) => el.remove());
  }
}
