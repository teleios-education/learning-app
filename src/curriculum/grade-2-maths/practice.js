export function written(prompt, display, answer, hint, model = {}) {
  return { prompt, display, answer, hint, ...model };
}

export function pick(prompt, display, answer, options, hint) {
  return written(prompt, display, answer, hint, { options });
}

export const together = (...steps) => ({ steps });
export const as = (activityType, task) => ({ activityType, ...task });
export const path = (stops, options = {}) => ({ path: stops, ...options });
export const columns = (a, operation, b, showModel = false) => ({ a, operation, b, showModel });
export const compute = (display, answer, hint, model) => written('Work out the missing number. Write your answer.', display, answer, hint, model);
export const additionHint = 'Start with the first amount. Add the tens, then the ones.';
export const subtractionHint = 'Start with the whole. Take away the tens, then the ones.';
