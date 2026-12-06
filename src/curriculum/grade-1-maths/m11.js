export const m11 = [
  {
    id: 'M11-L065', title: 'Kobo Coin Detective', short: 'Read values and trace a coin', art: ['🪙', '🔎', '🖍️'],
    intro: 'Look closely at Nigerian coins. Read the number and its unit, then trace around a coin model.',
    model: '1k means one kobo. ₦1 means one naira. Read the marked value, even when two coins look almost the same.',
    type: 'money-recognition',
    guided: [
      { kind: 'value', code: 'ng', value: '1k' }, { kind: 'unit', code: 'ng', value: '₦1' },
      { kind: 'pair', code: 'ng', value: '50k' }, { kind: 'trace', paper: 'brown', value: '50k', outline: 1 },
    ],
    check: [
      { kind: 'value', code: 'ng', value: '10k', angle: -12 }, { kind: 'value', code: 'ng', value: '50k', angle: 12 },
      { kind: 'value', code: 'ng', value: '₦1' }, { kind: 'value', code: 'ng', value: '₦2', angle: -12 },
      { kind: 'unit', code: 'ng', value: '10k' }, { kind: 'trace', paper: 'white', value: '₦2', outline: 2 },
    ],
    retry: [
      { kind: 'value', code: 'ng', value: '1k', angle: 12 }, { kind: 'value', code: 'ng', value: '₦2', angle: 12 },
      { kind: 'value', code: 'ng', value: '50k' }, { kind: 'unit', code: 'ng', value: '₦1' },
      { kind: 'trace', paper: 'brown', value: '50k', outline: 1 },
    ],
  },
  {
    id: 'M11-L066', title: 'The Kobo Till', short: 'Add play kobo up to 25k', art: ['🪙', '🧮', '🏪'],
    intro: 'Pay the exact price at the historical play shop. Count the value of the tokens.',
    model: 'Ten kobo and ten kobo make 20k. Add one old 5k play token to make 25k.',
    type: 'money-payment',
    guided: [{ kind: 'sum', price: 11 }, { kind: 'sum', price: 21 }],
    check: [{ kind: 'sum', price: 25 }, { kind: 'sum', price: 16 }],
    retry: [{ kind: 'sum', price: 20 }, { kind: 'sum', price: 22 }],
  },
  {
    id: 'M11-L067', title: 'Little Change Counter', short: 'Find change from 10k or less', art: ['🧾', '🪙', '↗️'],
    intro: 'Count from the price to what the shopper paid. Give back the difference as change.',
    model: 'The price is 6k and the shopper pays 10k. Count up four steps from 6 to 10. Check that 6k plus 4k is 10k.',
    type: 'kobo-change',
    guided: [{ price: 5, paid: 8 }, { price: 7, paid: 10 }],
    check: [{ price: 4, paid: 9 }, { price: 6, paid: 10 }],
    retry: [{ price: 3, paid: 7 }, { price: 8, paid: 10 }],
  },
  {
    id: 'M11-L068', title: 'Split the Kobo Pot', short: 'Find a half or quarter of kobo', art: ['🫙', '🪙', '¼'],
    intro: 'Share paper kobo tokens equally. Find how much is in one share, then check that the shares add back to the whole.',
    model: 'Four equal shares of 5k make 20k. One share of 5k is a quarter of 20k.',
    type: 'kobo-shares',
    guided: [{ total: 10, parts: 2 }, { total: 20, parts: 4 }, { total: 50, parts: 2 }],
    check: [{ total: 50, parts: 2 }, { total: 20, parts: 4 }],
    retry: [{ total: 30, parts: 2 }, { total: 12, parts: 4 }],
  },
];
