// ============================================================
//  Манифест ассетов. Ключ -> путь к файлу.
//  Используется и Phaser (preload), и DOM-оверлеем (портреты).
// ============================================================

export const IMAGES = {
  // Фоны локаций
  bg_title:       'assets/img/bg_title.jpg',
  bg_home_room:   'assets/img/bg_home_room.jpg',
  bg_home_kitchen:'assets/img/bg_home_kitchen.jpg',
  bg_home_hall:   'assets/img/bg_home_hall.jpg',
  bg_bus:         'assets/img/bg_bus.jpg',

  // Портреты персонажей
  port_igor:       'assets/img/port_igor.jpg',
  port_igor_angry: 'assets/img/port_igor_angry.jpg',
  port_sergey:     'assets/img/port_sergey.jpg',
};

export function imgUrl(key) {
  return IMAGES[key] || '';
}
