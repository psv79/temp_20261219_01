// ============================================================
//  Персонажи и стили реплик.
//  Ключ = значение поля node.speaker в сценарии.
// ============================================================

export const CHARACTERS = {
  // Речь от автора / описания
  narration: {
    name: '',
    cls: 'narr',
    portrait: null,
    italic: true,
  },
  // Внутренний монолог Игоря
  igor_think: {
    name: 'Игорь (про себя)',
    cls: 'think',
    portrait: 'port_igor',
    italic: true,
  },
  // Игорь вслух
  igor: {
    name: 'Игорь',
    cls: '',
    portrait: 'port_igor',
    italic: false,
  },
  // Игорь вслух, раздражён
  igor_angry: {
    name: 'Игорь',
    cls: '',
    portrait: 'port_igor_angry',
    italic: false,
  },
  // Сергей (появляется позже, но задел уже есть)
  sergey: {
    name: 'Сергей',
    cls: '',
    portrait: 'port_sergey',
    italic: false,
  },
  // Голос из телефона / объявление
  phone: {
    name: 'Телефон',
    cls: 'narr',
    portrait: null,
    italic: false,
  },
};

export function getSpeaker(key) {
  return CHARACTERS[key] || CHARACTERS.narration;
}
