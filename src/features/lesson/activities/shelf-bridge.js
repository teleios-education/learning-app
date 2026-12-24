import { createNumberNotation, hundredChart, numberWord } from './number-notation.js';
import { sticks } from './stick-street.js';
import { lineCards } from './number-line.js';

const wrap=html=>'<section class="shop-bridge">'+html+'</section>';
const card=n=>'<div class="shelf-card">'+sticks(n)+'<strong>'+n+' · '+numberWord(n)+'</strong></div>';
const line=values=>'<div class="shelf-line">'+values.map(n=>'<b>'+n+'</b>').join('')+'</div>';
function teachingArt(scene) {
  switch(scene) {
    case 'four': return wrap(card(14)+card(40));
    case 'three': return wrap(card(13)+card(30));
    case 'six': return wrap('<strong>16 · sixteen &nbsp; 60 · sixty</strong>'+hundredChart([16,60],true));
    case 'chart': return wrap('<strong>25 → 26 ↓ 36</strong>'+hundredChart([25,26,36],true));
    case 'labels': return wrap([36,70,99].map(card).join(''));
    case 'hundred': return wrap(card(99)+'<b>↓ Add 1 stick</b>'+card(100));
    case 'across': return wrap('<strong>🌉 Count on</strong>'+line([99,100,101])+'<strong>Count back</strong>'+line([101,100,99]));
  }
}

export function createShelfBridge(context) {
  const {task,state,error,report,finishRound,narration}=context;
  const entry=createNumberNotation(context);
  let added;
  function reset() { added=false; entry.reset(); }
  function prompt() {
    const {kind,path,delivery}=task();
    if (kind==='make-hundred') return added?'How many sticks are there now?':'We have 99 sticks. What will one more make? Tap or drag the stick into the box.';
    if (kind==='dictation') return (delivery?'Label the last shelf. ':'')+
      (narration?.available?'Tap “Hear the number”.':'Read the number clue.')+' Write the shelf number in digits.';
    if (kind==='bridge') return 'Count '+(path[0]<path[1]?'forwards':'backwards')+' by 1. Write the next number on the bridge.';
    return entry.prompt();
  }
  function board() {
    const {kind,number}=task();
    if (kind==='make-hundred') {
      return wrap('<div class="stick-drop" data-basket="add">'+sticks(added?100:99)+'</div>'+
        (state.roundDone?'<strong>99 + 1 = 100</strong>':added?lineCards([101,100,99]):
          '<button class="primary" data-drag-icon="1" id="add-stick" data-action="add-stick">Add 1 stick</button>'));
    }
    const model=kind==='read' && (state.stage==='guided'||state.roundDone)?sticks(number):'';
    const tag=kind==='dictation'&&!state.roundDone?'<strong>🏷️ '+(task().delivery?'Last shelf':'Shop shelf')+'</strong>':'';
    return wrap(tag+model+entry.board());
  }
  function answer(n) {
    if (task().kind!=='make-hundred') return entry.answer(n);
    if (!added || state.roundDone) return;
    if (n!==100) return error('Count the bundles in tens. Each bundle holds 10 sticks.','answer-'+n);
    finishRound('10 bundles of 10 sticks make 100!');
  }
  function add() {
    if (added || state.roundDone || task().kind!=='make-hundred') return;
    added=true;
    report('The 10 loose sticks made a new bundle.','instruction');
  }
  function handle(button) {
    if (button.dataset.action==='add-stick') return add();
    if (button.dataset.action==='hear-number') return narration.speak(entry.spokenPrompt());
    const {kind,number}=task();
    if (kind==='read' && button.dataset.readWord!==undefined && Number(button.dataset.readWord)!==number) {
      return error(number<20?'One bundle and some loose sticks. Listen for a word ending in teen.':
        'The last digit is 0. There are no loose sticks. Listen for a word ending in ty.',button.id);
    }
    entry.handle(button);
  }
  function drop(source,target) {
    if (target!=='add') return;
    if (source.action==='add-stick') add();
    else if (source.answer!==undefined) answer(Number(source.answer));
  }
  function hint() {
    if (task().kind==='make-hundred') return report(added?'Count each bundle as 10.':'Move the stick into the box.','hint');
    if (task().kind==='dictation') return report(task().number===100?'One hundred has three digits. Start with 1.':'Say the number slowly. Write the tens first, then the ones.','number-response');
    if (task().kind==='read') return report(task().number<20?'The first digit is 1. The number is in the teens.':'The last digit is 0. Count in tens.','hint');
    entry.hint();
  }
  return {reset,teachingArt,prompt,board,afterRender:entry.afterRender,handle,answer,drop,hint,
    spokenPrompt:()=>task().kind==='dictation'?entry.spokenPrompt():prompt()};
}
