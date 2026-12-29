const names = {
  '1p': 'one penny', '2p': 'two pence', '5p': 'five pence', '10p': 'ten pence',
  '20p': 'twenty pence', '50p': 'fifty pence', '£1': 'one pound', '£2': 'two pounds',
  '£5': 'five pounds', '£10': 'ten pounds', '£20': 'twenty pounds', '£50': 'fifty pounds',
  '₦5': 'five naira', '₦10': 'ten naira', '₦20': 'twenty naira',
};
const coins = ['1p','2p','5p','10p','20p','50p','£1','£2'];
const notes = ['£5','£10','£20','£50'];
const teach = (title, text, values, reveal, spoken = text) => ({
  title, text, spoken: title + '. ' + spoken,
  scene: { cards: values.map(value => ({ value, name: names[value] })), reveal },
});

function pick(value, choices, item) {
  const name = names[value];
  const prompt = item ? 'The ' + item + ' costs ' + value + '. Choose the money that matches the price.'
    : 'Find ' + name + '. Tap the ' + (notes.includes(value) ? 'note.' : 'coin.');
  return { kind: item ? 'price' : 'find', value, name, choices, item, prompt,
    speech: item ? prompt.replace(value, name) : prompt };
}

function find(values, retry = false) {
  return values.map((value, i) => {
    const other = values.filter(v => v !== value);
    const near = { '2p':'£2', '£2':'2p', '£1':'1p', '1p':'£1' }[value];
    const a = near || other[(i + Number(retry)) % other.length];
    const rest = other.filter(v => v !== a);
    const choices = [a, rest[(i + Number(retry)) % rest.length]];
    choices.splice((i * 2 + 1 + Number(retry)) % 3, 0, value);
    return pick(value, choices);
  });
}

export const m12 = [
  {
    id: 'M12-L069', title: 'Pounds and Pence Match', short: 'Pounds and Pence Match',
    type: 'british-money', art: ['🪙','🇬🇧','🔎'],
    intro: 'People in Britain use pounds and pence.', model: 'One pound is worth 100 pence.',
    teaching: [
      teach('Meet the coins', 'In Britain, 1p means one penny. For more than one, we say pence. Look for the little p. 10p is worth more than 5p because 10 is bigger than 5.',
        coins.slice(0,6), null, 'In Britain, one p means one penny. Here are two pence, five pence, ten pence, twenty pence and fifty pence. Ten pence is worth more than five pence because ten is bigger than five.'),
      teach('Look for the pound sign', '£ means pounds. One pound is worth 100 pence. Look at 2p and £2. Which coin is two pounds?',
        ['£1','2p','£2'], '£2', 'One pound is worth a hundred pence. Which coin is two pounds? Look for the pound sign before the two.'),
    ],
    guided: [pick('10p',['5p','10p','1p']),pick('£1',['£1','1p','£2'])],
    check: find(coins), retry: find(coins,true),
  },
  {
    id: 'M12-L070', title: 'Note Detective', short: 'Note Detective', type: 'british-money', art: ['💷','✉️','🔍'],
    intro: 'Here are four Bank of England notes.', model: 'Look for the number beside the pound sign.',
    teaching: [
      teach('Meet the notes', 'These play notes show the four Bank of England amounts. Look at £10. The 10 tells us it is worth ten pounds.',
        notes, null, 'Bank of England notes are worth five, ten, twenty or fifty pounds. The ten beside the pound sign means ten pounds.'),
      teach('A different picture', 'The picture on a note can change. Which note is worth twenty pounds?', ['£20','£10'], '£20'),
    ],
    guided: [pick('£5',['£50','£10','£5'])],
    check: find(notes), retry: find(notes,true),
  },
  {
    id: 'M12-L071', title: 'Two Pretend Shops', short: 'Two Pretend Shops', type: 'british-money', art: ['🛒','🇳🇬','🇬🇧'],
    intro: 'Let’s buy a toy.', model: 'Match the sign and the number on the price tag.',
    teaching: [
      teach('A toy in Nigeria', 'This toy costs ₦5. The ₦ sign means naira. Here is the five naira note.', ['₦5'], null,
        'The toy costs five naira. The naira sign comes before the five. Here is the five naira note.'),
      teach('A toy in Britain', 'This toy costs £5. Which note has the same sign and number as the price?', ['₦5','£5'], '£5',
        'This toy costs five pounds. Which note has the same sign and number as the price?'),
    ],
    guided: [pick('£2',['2p','£2','£1'],'toy car'),pick('₦10',['₦10','£10','₦20'],'book')],
    check: [pick('50p',['£50','20p','50p'],'apple'),pick('₦20',['₦20','£20','₦10'],'pencil'),pick('£5',['₦5','£5','5p'],'bear')],
    retry: [pick('20p',['20p','£20','10p'],'pear'),pick('₦5',['£5','₦10','₦5'],'sweet'),pick('£10',['£10','10p','₦10'],'bag')],
  },
];
