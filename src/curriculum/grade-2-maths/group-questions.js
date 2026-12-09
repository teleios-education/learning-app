import { as, compute, written } from './practice.js';

export const groupingHint = 'Count the groups and the number in each group separately.';
export const sharingHint = 'Start with the total. Check whether the answer names the number of groups or the amount in one group.';
export const inverseHint = 'Use a multiplication fact with the same three numbers.';
export const model = (kind, data) => as('group-workshop', { kind, ...data });
export const multiply = (rows, size, support) => compute(`${rows} × ${size} = □`, rows * size, groupingHint, support);
export const divide = (total, size, support) => compute(`${total} ÷ ${size} = □`, total / size, inverseHint, support);

export function writeFact(prompt, first, operator, second, result, hint) {
  const altOperators = operator === '×' ? ['x', '*'] : ['/'];
  return written(`${prompt} You can type ${altOperators[0]} for ${operator}.`, '', `${first}${operator}${second}=${result}`, hint, {
    also: altOperators.map(mark => `${first}${mark}${second}=${result}`),
  });
}

export const groupBuild = (rows, size, group = 'rows', item = 'rolls', icon = '🥐', start) => model('build', { rows, size, group, item, icon, start });
export const pack = (total, size, group = 'bags', item = 'snacks', icon = '🍓') => model('pack', { total, size, group, item, icon });
export const share = (total, size, item = 'snacks', icon = '🍓') => model('share', { total, size, item, icon });
