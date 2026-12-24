import { bondPicture, summary } from './two-plates.js';

export function createNumberParts({ state, task, lesson, choices, report, error, finishRound, progress }) {
  let left;
  const found = new Set();
  const guided = () => state.stage === 'guided';
  const save = next => progress?.savePractice(lesson().id, { next });

  function reset() {
    left = task().left;
    found.clear();
    if (task().mode === 'all') found.add(left);
  }
  function resumeGuided() {
    const next = progress?.readPractice(lesson().id)?.next;
    return Number.isInteger(next) && lesson().guided[next] ? next : 0;
  }
  function finish(message) {
    if (guided()) save((state.round + 1) % lesson().guided.length);
    finishRound(message);
  }
  const picture = (...args) => `<div class="big-parts">${bondPicture(...args)}</div>`;
  function teachingArt(scene) {
    return picture(scene, scene.left, { reveal: scene.key === 'hide8' }) + summary(scene.left, scene.total);
  }
  function board() {
    const t = task();
    const ready = !state.roundDone;
    const art = picture(t, left, {
      movable: ready && ['all','empty'].includes(t.mode), covered: ready && t.mode === 'hidden',
    });
    if (t.mode === 'all') {
      const pairs = Array.from({length:t.total + 1}, (_, i) => t.total-i).filter(i => found.has(i));
      return art + (ready ? '<button class="quiet" id="swap-parts" data-action="swap-parts">Swap plates</button>' : '') +
        `<div class="pair-book"><strong>${found.size} of ${t.total+1} ways</strong>
        <div>${pairs.map(i => summary(i,t.total)).join('')}</div></div>`;
    }
    if (!ready) return art + summary(left,t.total);
    if (t.mode === 'predict') return art + `<div class="mini-actions">${[3,4,6].map(n =>
      `<button id="answer-${n}" data-answer="${n}" class="quiet">${summary(n,8)}</button>`).join('')}</div>`;
    if (t.mode === 'hidden') return art + choices(t.options);
    return art + '<button id="check-parts" data-action="check-parts" class="primary">Check</button>';
  }
  function move(next) {
    const t = task();
    if (state.roundDone || !['all','empty'].includes(t.mode) || next < 0 || next > t.total) return;
    left = next;
    if (t.mode === 'empty') return report('', 'instruction');
    if (found.has(left)) return report('You found that pair already. Try another way.', 'instruction');
    found.add(left);
    if (found.size === t.total + 1) return finish('You found every pair for ' + t.total + '!' +
      (guided() ? ' Your place is saved.' : ''));
    report(left + ' and ' + (t.total-left) + ' make ' + t.total + '.', 'instruction');
  }
  function drop({ piece }, target) {
    if (piece === '0' && target === '1') move(left-1);
    if (piece === '1' && target === '0') move(left+1);
  }
  function handle({ dataset: d }) {
    if (state.roundDone) return;
    if (d.piece !== undefined) return drop(d, d.piece === '0' ? '1' : '0');
    if (d.action === 'swap-parts' && task().mode === 'all') return move(task().total-left);
    if (d.action !== 'check-parts' || task().mode !== 'empty') return;
    if (left !== 0 && left !== task().total) return error('One plate needs zero. Move everything to the other plate.', 'check-parts');
    finish('One plate has ten. The other has zero!');
  }
  function answer(n) {
    if (state.roundDone) return;
    const t = task();
    if (t.mode === 'predict') {
      if (n !== left - 1) return error('Blue loses one. Orange gets one. Start with five on blue.', 'answer-' + n);
      left = n;
      return finish('Four on each plate. You still have eight!');
    }
    if (t.mode !== 'hidden') return;
    if (left+n !== t.total) return error('Start at ' + left + '. Count on to ' + t.total + '. How many more did you say?', 'answer-' + n);
    finish(left + ' and ' + n + ' make ' + t.total + '!');
  }
  function hint() {
    const t = task();
    const missing = Array.from({length:t.total+1}, (_,i) => i).filter(i => !found.has(i))
      .sort((a,b) => Math.abs(a-left)-Math.abs(b-left))[0];
    report({ all: 'Try putting ' + missing + ' on the blue plate.',
      empty: 'Choose one plate. Move everything off it.',
      hidden: 'Start at ' + left + '. Count on to ' + t.total + '. Hold up one finger for each step.',
      predict: 'The first number is for blue. What is one less than five?' }[t.mode], 'hint');
  }
  return { teachingArt, reset, resumeGuided, board, prompt: () => lesson().speech[task().line], handle, drop, answer, hint };
}
