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
