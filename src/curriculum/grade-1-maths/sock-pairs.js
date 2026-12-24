const pile = (n, item = 'sock') => ({ n, item });
const shoes = n => pile(n, 'shoe');
const count = (from, pairs) => ({ from, pairs });

export const socks = {
  id: 'M04-L089', type: 'sock-pairs', title: 'Every sock needs a partner', short: 'Even and odd', art: ['🧦','🐚','🧦'],
  intro: 'Help me put the socks away in pairs.',
  model: 'Two socks make a pair. If every sock has a partner, the number is even. If one sock is left over, the number is odd.',
  teaching: [
    { scene: 4, title: 'Two socks make a pair', text: 'Here are 4 socks. Put 2 socks together. Put the other 2 together too. Every sock has a partner. We call 4 even.' },
    { scene: 5, title: 'One sock is left over', text: 'Add one more sock. Now we have 5. The new sock has no partner. We call 5 odd.' },
    { scene: 6, title: 'A partner for the last sock', text: 'Add one more sock. It goes with the sock that was alone. Now all 6 socks have partners. 6 is even.' },
    { scene: 0, title: 'What about zero?', text: 'The basket is empty. There are no socks left without a partner. That makes 0 even too.' },
  ],
  guided: [pile(2), pile(3), pile(0)],
  check: [pile(9,'button'), pile(10,'shell')],
  retry: [pile(7,'shell'), pile(8,'button')],
};

export const patrol = {
  id: 'M04-L014', type: 'pair-patrol', title: 'Pair Patrol', short: 'Count in twos', art: ['👟','👟','2'],
  intro: 'Help pack the shoes for a trip.',
  model: 'Each pair has two shoes. Count in twos as you pack each pair. Two, four, six.',
  teaching: [
    { scene: 'pack', title: 'Count two shoes at a time', text: 'The first pair has 2 shoes. Add another pair and you have 4. Add one more pair and you have 6. Say it with me. 2, 4, 6.' },
    { scene: 'more', title: 'Keep counting from 6', text: 'We packed 6 shoes. The next pair makes 8. One more pair makes 10. Each pair adds 2.' },
    { scene: 'compare', title: 'Who needs a partner?', text: 'With 5 shoes, one shoe is alone. 5 is odd. Give it a partner. Now all 6 shoes are in pairs. 6 is even.' },
  ],
  guided: [shoes(4), shoes(5), shoes(6), count(2,2), count(6,2)],
  check: [count(0,6), shoes(7), shoes(8)],
  retry: [count(0,5), shoes(9), shoes(10)],
};
