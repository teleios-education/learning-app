export const ask = (prompt, answer, hint, options) => ({ prompt, answer, hint, options });

export const withPicture = (question, kind, picture) => ({ ...question, [kind]: picture });

export const then = (question, followUp) => ({ ...question, followUp });

export function countCards(question, rows, cards) {
  return withPicture(question, 'dataFigure', { kind: 'cards', rows, cards });
}

export function orderNumbers(numbers, hint = 'Start with the smallest number. Compare each number that is left.') {
  const sorted = [...numbers].sort((a, b) => a - b);
  const answer = sorted.join(', ');
  const nextOutOfOrder = [sorted[1], sorted[0], ...sorted.slice(2)].join(', ');
  return ask(`Which list puts ${numbers.join(', ')} in order from smallest to biggest?`,
    answer, hint, [answer, nextOutOfOrder, [...sorted].reverse().join(', ')]);
}

export const missing = (equation, answer, hint) => ask(`What number goes in the box? ${equation}`, answer, hint);

export const arrangeNumbers = numbers => ({
  ...ask('Arrange the numbers from smallest to biggest. Tap each number in order.',
    [...numbers].sort((a,b) => a-b).join(', '), 'Start with the smallest number.'),
  numbers,
});
