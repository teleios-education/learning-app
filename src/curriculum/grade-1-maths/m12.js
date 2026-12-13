const britishValues = ['1p', '2p', '5p', '10p', '20p', '50p', '£1', '£2'];
const noteValues = ['£5', '£10', '£20', '£50'];

export const m12 = [
  {
    id: 'M12-L069', title: 'Pounds and Pence Match', short: 'Name British coin values', art: ['🪙', '🇬🇧', '🔎'],
    intro: 'Read the value on each British coin model. Is the value in pence or pounds?',
    model: '20p means twenty pence. £2 means two pounds. Look for p for pence or £ for pounds.',
    type: 'money-recognition',
    guided: [
      { kind: 'unit', code: 'gb', value: '20p' }, { kind: 'value', code: 'gb', value: '£1', angle: -12 },
      { kind: 'unit', code: 'gb', value: '£2' }, { kind: 'value', code: 'gb', value: '50p', angle: 12 },
    ],
    check: britishValues.map((value, i) => ({ kind: 'value', code: 'gb', value, angle: i % 2 ? -14 : 14 })),
    retry: [...britishValues].reverse().map((value, i) => ({ kind: 'value', code: 'gb', value, angle: i % 2 ? -8 : 8 })),
  },
  {
    id: 'M12-L070', title: 'Note Detective', short: 'Name Bank of England note values', art: ['💷', '✉️', '🔍'],
    intro: 'Sort four kinds of play notes for the toy bank. Look for the number beside the pound sign.',
    model: 'Bank of England notes come in £5, £10, £20 and £50. The person in the picture may change. Look for £ and the number to tell how much the note is worth.',
    type: 'money-recognition',
    guided: noteValues.map((value, i) => ({ kind: 'note', value, portrait: i % 2 ? 'queen' : 'king' })),
    check: [
      ...[...noteValues].reverse().map((value, i) => ({ kind: 'note', value, portrait: i % 2 ? 'queen' : 'king', angle: i % 2 ? 8 : -8 })),
      { kind: 'note-price', value: '£10' },
    ],
    retry: [
      ...noteValues.map((value, i) => ({ kind: 'note', value, portrait: i % 2 ? 'queen' : 'king', angle: i % 2 ? 12 : -12 })),
      { kind: 'note-price', value: '£20' },
    ],
  },
  {
    id: 'M12-L071', title: 'Two Pretend Shops', short: 'Choose a wallet and pay exactly', art: ['🛒', '🇳🇬', '🇬🇧'],
    intro: 'Look for ₦ or £ on the price tag. Choose the wallet with the same sign, then pay the exact price.',
    model: 'Pay £3 with £1 and £2 in the pounds shop. Pay ₦3 with ₦1 and ₦2 in the naira shop.',
    type: 'money-payment',
    guided: [{ kind: 'shop', price: 3, code: 'gb', product: ['🖍️', 'Crayon'] }, { kind: 'shop', price: 3, code: 'ng', product: ['📒', 'Notebook'] }],
    check: [{ kind: 'shop', price: 4, code: 'gb', product: ['🧸', 'Bear'] }, { kind: 'wallet', price: 3, code: 'ng', product: ['🍌', 'Banana'] }],
    retry: [{ kind: 'shop', price: 5, code: 'ng', product: ['🚗', 'Toy car'] }, { kind: 'wallet', price: 6, code: 'gb', product: ['📕', 'Storybook'] }],
  },
];
