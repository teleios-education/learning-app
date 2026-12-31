import { moneyLabel } from '../lesson/activities/money-models.js';
import { readBrowserJSON, writeBrowserJSON } from '../../integrations/browser-storage.js';

export function chooseVariants(slots, previous = [], random = Math.random) {
  return slots.map((variants, i) => {
    const choices = variants.map((_, j) => j).filter(j => j !== previous[i]);
    return choices[Math.floor(random() * choices.length)];
  });
}

export function drawAttempt(courseId, quiz) {
  const key = `teleios:recent-quiz:${courseId}:${quiz.id}`;
  const variants = chooseVariants(quiz.slots, readBrowserJSON(key) ?? []);
  writeBrowserJSON(key, variants);
  return variants.map((index, i) => {
    const item = quiz.slots[i][index];
    if (item.basket) {
      const items = [...item.basket.items];
      for (let j=items.length-1; j>0; j--) {
        const k = Math.floor(Math.random()*(j+1));
        [items[j],items[k]] = [items[k],items[j]];
      }
      return {...item,basket:{...item.basket,items}};
    }
    if (!item.options) return item;
    const pivot = Math.floor(Math.random() * item.options.length);
    return { ...item, options: [...item.options.slice(pivot), ...item.options.slice(0, pivot)] };
  });
}

export function matchesReviewAnswer(answer, expected) {
  if (/^\d+(,\d+)+$/.test(String(expected))) {
    return String(answer).trim().split(/[ ,]+/).join(',') === String(expected);
  }
  const normalise = value => String(value).trim().toLowerCase().replace(/\band\b/g, ' ').replace(/[-–]/g, ' ')
    .replace(/ *, */g, ',').replace(/\s+/g, ' ');
  return normalise(answer) === normalise(expected);
}

export function matchesMoneyBuild(answer, { code, values, target, ways }) {
  const labels = new Map(values.flatMap(value => [[String(value), value], [moneyLabel(code, value), value]]));
  const groups = String(answer).trim().toLowerCase().split(',').map(group => group.split('+')
    .map(piece => labels.get(piece.trim().replace(/\s+/g, ''))));
  if (groups.length !== ways || groups.some(group => group.some(value => value === undefined)
    || group.reduce((sum, value) => sum + value, 0) !== target)) return false;
  return new Set(groups.map(group => group.sort((a, b) => a - b).join('+'))).size === ways;
}
