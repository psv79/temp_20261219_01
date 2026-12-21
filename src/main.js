// ============================================================
//  Точка входа. Инициализирует Phaser и масштабирование сцены.
//  Канвас рисуется в дизайн-разрешении 1280x720, а весь #stage
//  масштабируется CSS-transform'ом => DOM-UI идеально совпадает с игрой.
// ============================================================
import { PreloadScene } from './scenes/PreloadScene.js';
import { MenuScene } from './scenes/MenuScene.js';
import { HomeScene } from './scenes/HomeScene.js';
import { TransportScene } from './scenes/TransportScene.js';

const Phaser = window.Phaser;
export const DESIGN = { W: 1280, H: 720 };

// --- Подгонка масштаба сцены под окно (без искажений пропорций) ---
function fitStage() {
  const s = Math.min(window.innerWidth / DESIGN.W, window.innerHeight / DESIGN.H);
  document.documentElement.style.setProperty('--s', String(s));
}
window.addEventListener('resize', fitStage);
fitStage();

// --- Аварийный баннер: чтобы новичку было видно ошибку, а не пустой экран ---
window.addEventListener('error', (e) => {
  console.error('[Ошибка]', e.error || e.message);
  showFatal(String((e.error && e.error.stack) || e.message));
});
window.addEventListener('unhandledrejection', (e) => {
  console.error('[Ошибка promise]', e.reason);
  showFatal(String((e.reason && e.reason.stack) || e.reason));
});

function showFatal(msg) {
  let el = document.getElementById('fatal');
  if (!el) {
    el = document.createElement('div');
    el.id = 'fatal';
    el.style.cssText =
      'position:fixed;inset:auto 0 0 0;z-index:99;background:#2a0d0a;color:#ffd9d3;' +
      'font:12px/1.5 Consolas,monospace;padding:12px 16px;max-height:40%;overflow:auto;' +
      'border-top:2px solid #e74c3c;white-space:pre-wrap';
    document.body.appendChild(el);
  }
  el.textContent = 'ОШИБКА ЗАПУСКА:\n' + msg;
}

// --- Запуск игры ---
export const GAME = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: DESIGN.W,
  height: DESIGN.H,
  backgroundColor: '#050506',
  scale: { mode: Phaser.Scale.NONE, width: DESIGN.W, height: DESIGN.H },
  render: { antialias: true, pixelArt: false, roundPixels: true },
  scene: [PreloadScene, MenuScene, HomeScene, TransportScene],
});
