// ============================================================
//  Манифест ассетов. Ключ -> путь к файлу.
//  Используется и Phaser (preload), и DOM-оверлеем (портреты).
//  Растровые фоны — JPG, новые фоны/портреты — векторные SVG
//  (загружаются через this.load.svg, см. PreloadScene.js).
// ============================================================

export const IMAGES = {
  // Фоны локаций (растр)
  bg_title:         'assets/img/bg_title.jpg',
  bg_home_room:     'assets/img/bg_home_room.jpg',
  bg_home_kitchen:  'assets/img/bg_home_kitchen.jpg',
  bg_home_hall:     'assets/img/bg_home_hall.jpg',
  bg_bus:           'assets/img/bg_bus.jpg',

  // Фоны новых событий (вектор)
  bg_kitchen_fridge:'assets/img/bg_kitchen_fridge.svg',
  bg_stop:          'assets/img/bg_stop.svg',
  bg_bus_interior:  'assets/img/bg_bus_interior.svg',
  bg_factory_gate:  'assets/img/bg_factory_gate.svg',

  // Портреты персонажей
  port_igor:        'assets/img/port_igor.jpg',
  port_igor_angry:  'assets/img/port_igor_angry.svg',
  port_sergey:      'assets/img/port_sergey.svg',
};

// Размеры для векторных текстур (Phaser рендерит SVG в заданный буфер)
export const SVG_SIZES = {
  bg_kitchen_fridge: { width: 1280, height: 720 },
  bg_stop:           { width: 1280, height: 720 },
  bg_bus_interior:   { width: 1280, height: 720 },
  bg_factory_gate:   { width: 1280, height: 720 },
  port_igor_angry:   { width: 512, height: 512 },
  port_sergey:       { width: 512, height: 512 },
};

export function imgUrl(key) {
  return IMAGES[key] || '';
}
