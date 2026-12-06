export function missingStep(path, count, options, clue) {
  return { path, count, options, clue };
}

export function neighbour(number, direction, options) {
  const count = number + direction;
  const path = Array.from({ length: 5 }, (_, i) => number + i - 2)
    .filter(n => n >= 0 && n <= 100).map(n => n === count ? null : n);
  return missingStep(path, count, options, `What is one ${direction > 0 ? 'more' : 'less'} than ${number}?`);
}
