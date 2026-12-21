// ============================================================
//  PreloadScene — загрузка ассетов + аварийные заглушки.
//  JPG грузятся через load.image, SVG — через load.svg с явным
//  размером буфера (SVG_SIZES из assets.js).
// ============================================================
import { IMAGES, SVG_SIZES } from '../data/assets.js';

export class PreloadScene extends Phaser.Scene {
  constructor() { super('PreloadScene'); }

  preload() {
    const boot = document.getElementById('boot');
    const bar = boot ? boot.querySelector('.boot-bar > i') : null;
    this.load.on('progress', (v) => { if (bar) bar.style.width = Math.round(v * 100) + '%'; });
    this.load.on('loaderror', (file) => console.warn('[Загрузка] не найден ассет:', file.key, file.src));

    for (const [key, path] of Object.entries(IMAGES)) {
      if (key in SVG_SIZES) {
        const { width, height } = SVG_SIZES[key];
        this.load.svg(key, path, { width, height });
      } else {
        this.load.image(key, path);
      }
    }
  }

  create() {
    // Если какой-то картинки нет — рисуем заглушку, чтобы игра не падала.
    for (const key of Object.keys(IMAGES)) {
      if (!this.textures.exists(key)) this._fallback(key);
    }
    const boot = document.getElementById('boot');
    if (boot) { boot.classList.add('gone'); setTimeout(() => boot.remove(), 700); }
    this.scene.start('MenuScene');
  }

  _fallback(key) {
    const w = 1280, h = 720;
    const tex = this.textures.createCanvas(key, w, h);
    const ctx = tex.getContext();
    ctx.fillStyle = '#141217';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#4a3f44';
    ctx.font = '44px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('[' + key + ']', w / 2, h / 2);
    tex.refresh();
  }
}
