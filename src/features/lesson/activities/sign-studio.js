import { mountDigitTracing } from './digit-tracing.js';
import { useWritingPad } from './writing-pad.js';

const canvas = (id, label) => `<canvas class="numeral-pad" id="${id}" width="360" height="180" aria-label="${label}"></canvas>`;
const action = (id, text) => `<button class="quiet" type="button" id="${id}" data-action="${id}">${text}</button>`;

export function createSignStudio({ activity, state, task, lesson, progress, visuals, narration, report, finishRound }) {
  let saved;
  let phase;
  let library;
  let libraryNumber;
  let ink;
  let paper;
  let revealed;
  const guided = () => state.stage === 'guided';
  const route = () => task().route;
  const current = () => guided() ? route()[saved.next] : task();
  const practicePhase = () => !current() ? 'ready' : saved.pause ? 'break' : 'trace';
  const number = () => library ? libraryNumber : (saved.retry ? current().alternate ?? current().number : current().number);
  const status = () => activity.querySelector('#sign-status');

  function remember() {
    progress.savePractice(lesson().id, saved);
  }

  function reset() {
    const stored = progress.readPractice(lesson().id);
    saved = {
      next: Number.isInteger(stored?.next) && stored.next >= 0 ? stored.next : 0,
      attempted: Array.isArray(stored?.attempted) ? stored.attempted : [],
      tricky: Array.isArray(stored?.tricky) ? stored.tricky : [],
      retry: Boolean(stored?.retry),
      pause: guided() && Boolean(stored?.pause),
    };
    phase = practicePhase();
    library = false;
    libraryNumber = 1;
    ink = paper = revealed = false;
  }

  function label() {
    const n = number();
    return n < 10 ? 'Digits 1–9' : n < 100 ? 'Numbers 10–99' : n < 198 ? 'Numbers 100–199' : 'Crossing to 200';
  }

  function prompt() {
    if (phase === 'library') return 'Pick any number from 1 to 200 to practise. Your next shop sign is saved.';
    if (phase === 'break') return 'You finished this set. Your place is saved. Start the next set when you’re ready.';
    if (phase === 'ready') return 'You finished the four sets. Try the final check or practise another sign.';
    if (phase === 'memory') return 'Write the number you just traced. The guide is hidden.';
    if (phase === 'trace') return `Say ${number()} aloud. Start at the green dot and trace one digit at a time.`;
    return 'You checked your sign. Ready for the next one?';
  }

  function board() {
    if (state.roundDone) return '<p class="frame-target">Number signs checked</p>';
    if (phase === 'library') {
      return `<form class="number-entry" id="sign-library-form"><label for="library-number">Number to practise</label>
        <input id="library-number" type="number" min="1" max="200" value="${libraryNumber}" required>
        <button class="primary" type="submit">Trace this number</button></form>
        <p>${saved.attempted.length} different numbers practised</p>
        ${saved.tricky.length ? `<p>Practise a tricky number</p><div class="choices">${saved.tricky.slice(-6).map(n =>
          `<button class="quiet" id="retry-sign-${n}" data-sign-library="${Number(n)}">${Number(n)}</button>`).join('')}</div>` : ''}
        ${action('resume-signs', 'Back to my sets')}`;
    }
    if (phase === 'ready') return `<div class="choices">${action('complete-signs', 'Go to the final check')}${action('open-sign-library', 'Practise any number')}</div>`;
    if (phase === 'break') return `<div class="choices">${action('start-next-set', 'Start the next set')}${action('open-sign-library', 'Practise any number')}</div>`;
    const n = number();
    const stageLabel = library ? `Library · ${label()}` : current().label;
    const picker = guided() ? action('open-sign-library', library ? 'Choose another number' : 'Practise any number') : '';
    const card = phase === 'memory' ? `${canvas('sign-memory', 'Write the number from memory')}
      <p id="sign-reference" class="frame-target" hidden>Compare with <strong>${n}</strong></p>
      <div class="choices">${action('clear-sign-memory', 'Start over')}${action('paper-memory', 'Use paper instead')}
      ${action('reveal-sign', 'Compare my writing')}</div>
      <div class="choices" id="sign-confirmation" hidden>${action('accept-sign', 'My number matches')}
      ${action('retry-sign', 'I need another try')}</div>`
      : `<p class="trace-target">Write <strong>${n}</strong></p>${canvas('sign-guide', 'Trace the number')}
        <div class="choices">${action('clear-sign-trace', 'Start tracing over')}${action('paper-guide', 'Use paper instead')}
        ${narration.available ? action('hear-sign', 'Hear the number') : ''}</div>
        <div id="sign-paper" hidden><p>Trace the number with your finger on a written example, or ask a grown-up to draw a guide.</p>
          ${action('paper-traced', 'I traced it on paper')}</div>`;
    return `<p class="sign-set">${stageLabel}</p>${card}<p id="sign-status" class="trace-status" role="status"></p>${picker}`;
  }

  function addTo(list, n) {
    if (!list.includes(n)) list.push(n);
  }

  function next() {
    addTo(saved.attempted, number());
    saved.tricky = saved.tricky.filter(n => n !== number());
    if (library) {
      remember();
      phase = 'library';
      return report('That sign is finished. Pick another number or return to your sets.', 'library-number');
    }
    if (!guided()) {
      remember();
      return finishRound('You checked the number you wrote.');
    }
    saved.next += 1;
    saved.retry = false;
    saved.pause = Boolean(current()?.setStart);
    remember();
    phase = practicePhase();
    return report(phase === 'ready' ? 'All four sets are ready for review.' : 'Sign saved.',
      phase === 'ready' ? 'complete-signs' : 'instruction');
  }

  function traced() {
    addTo(saved.attempted, number());
    remember();
    if (!library && !current().write) return next();
    phase = 'memory';
    ink = paper = revealed = false;
    return report('The guide is hidden. Try writing it now.', 'instruction');
  }

  function afterRender() {
    const guide = activity.querySelector('#sign-guide');
    if (guide) mountDigitTracing(guide, { numeral: number(), digitStrokes: visuals.digitStrokes, status: status(), onDone: traced });
    const memory = activity.querySelector('#sign-memory');
    if (memory) useWritingPad(memory, () => { ink = true; });
    activity.querySelector('#sign-library-form')?.addEventListener('submit', event => {
      event.preventDefault();
      openNumber(Number(activity.querySelector('#library-number').value));
    });
  }

  function openNumber(n) {
    if (!Number.isInteger(n) || n < 1 || n > 200) return;
    libraryNumber = n;
    library = true;
    phase = 'trace';
    return report('', 'instruction');
  }

  function handle(button) {
    if (state.roundDone) return;
    const { action: command, signLibrary } = button.dataset;
    if (signLibrary !== undefined) return openNumber(Number(signLibrary));
    if (command === 'start-next-set' && phase === 'break') {
      saved.pause = false;
      remember();
      phase = 'trace';
      return report('', 'instruction');
    }
    if (command === 'open-sign-library' || command === 'resume-signs') {
      library = false;
      phase = command === 'open-sign-library' ? 'library' : practicePhase();
      return report('', phase === 'library' ? 'library-number' : 'instruction');
    }
    if (command === 'complete-signs') return finishRound('You worked through all four number bands.');
    if (command === 'hear-sign') return narration.speak(String(number()));
    if (command === 'clear-sign-trace') return report('', button.id);
    if (command === 'paper-guide') {
      activity.querySelector('#sign-paper').hidden = false;
      return activity.querySelector('#paper-traced').focus();
    }
    if (command === 'paper-traced') return traced();
    if (command === 'clear-sign-memory') {
      ink = paper = revealed = false;
      return report('', button.id);
    }
    if (command === 'paper-memory') {
      paper = true;
      status().textContent = 'Write it on paper. Then tap “Compare my writing”.';
      return activity.querySelector('#reveal-sign').focus();
    }
    if (command === 'reveal-sign') {
      if (!ink && !paper) {
        status().textContent = 'Write the number before comparing.';
        return;
      }
      activity.querySelector('#sign-reference').hidden = false;
      activity.querySelector('#sign-confirmation').hidden = false;
      status().textContent = 'Check that each digit looks clear and is in the right place. A grown-up can help you check.';
      revealed = true;
      return activity.querySelector('#accept-sign').focus();
    }
    if (command === 'accept-sign' && revealed) return next();
    if (command === 'retry-sign' && revealed) {
      addTo(saved.tricky, number());
      if (!library) saved.retry = !saved.retry;
      remember();
      phase = 'trace';
      return report('Trace the next example slowly, then check your writing again.', 'instruction');
    }
  }

  function hint() {
    if (phase === 'memory') return (status().textContent = 'Recall the digits in order. Say hundreds, tens and ones if that helps.');
    if (phase === 'trace') return (status().textContent = 'Follow one line at a time. Lift your finger before moving to the next green dot.');
    return report('You can revisit an earlier number in the practice library.', 'hint');
  }

  return { reset, prompt, board, afterRender, handle, hint };
}
