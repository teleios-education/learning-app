import { panel, row, jar, pair, extras, teachingArt } from './capacity-art.js';

const button = (n,text,attrs='') => `<button class="quiet" id="answer-${n}" data-answer="${n}" ${attrs}>${text}</button>`;
const actions = content => '<div class="fm-actions">'+content+'</div>';
const labels = words => actions(words.map((word,i)=>button(i,word)).join(''));
const name = i => ['A','B','C'][i];
const fraction = part => part===4?'a quarter':'half';
const range = (n,step=1) => [n-step,n,n+step];

export function createCapacity({task,state,report,error,finishRound}){
  let phase,amount,records,order,guess;
  const target = () => task().sizes?.[records.length] ?? task().full;
  const goal = () => task().full/task().part;
  function reset(){
    const t=task();
    records=[];
    order=[];
    amount=t.start??0;
    guess=null;
    phase=t.kind==='measure'?'predict':t.kind==='build'&&state.stage==='guided'?'guess':t.kind;
  }
  function prompt(){
    const t=task();
    switch(phase){
      case 'level':return 'Which jar is '+t.name+'? Tap the jar.';
      case 'guess':return 'How many cups do you think make this jar '+fraction(t.part)+' full? Tap a number to guess.';
      case 'build':
        if(state.stage!=='guided')return 'Make the jar '+fraction(t.part)+' full. Tap Pour or drag the cup. Then tap Check.';
        return 'Make the jar '+fraction(t.part)+' full. '+(amount===goal()?'Tap Check.':amount>goal()?'Tap Pour back to take out one cup.':'Tap Pour or drag the cup to the jar.');
      case 'name':return 'How full is the jar now?';
      case 'whole':return 'How many cups does the whole jar hold?';
      case 'predict':return 'Which jug do you think holds the most? Tap a jug to guess.';
      case 'measure':return amount===target()?'Jug '+name(records.length)+' is full. How many scoops does it hold?':'Fill jug '+name(records.length)+'. Tap Pour or drag the scoop to the jug.';
      case 'order':return 'Arrange the jugs from the one that holds the least to the one that holds the most. Tap a jug.';
      case 'difference':return 'How many more scoops fit in the biggest jug than in the smallest?';
      case 'topUp':return 'How many scoops are in the jug now?';
      case 'fill':return amount===t.full?'How many scoops did you add to fill the jug?':'Fill the jug. Tap Pour or drag the scoop to the jug.';
      case 'glasses':return 'Which glass has more water? Tap Same amount if they are equal.';
      case 'ml':return 'How much water is in the jug? Tap the number of millilitres.';
    }
  }
  function numbers(n,step=1){
    const choices=range(n,step);
    const shift=(n/step+records.length+(state.alternate?1:0))%3;
    return actions(choices.map((_,i)=>{
      const value=choices[(i+shift)%3];
      return button(value,value+(step===50?' ml':''));
    }).join(''));
  }
  function pour(full,caption,cup=false){
    const min=phase==='fill'?task().start:0;
    return '<div class="pour-target" data-basket="water">'+jar(full,amount,{caption,groups:cup&&full===8&&state.stage==='guided'})+'</div>'+
      (state.roundDone?'':actions(
        (amount<full?button(90,(cup?'🥛':'🥄')+' Pour','data-drag-icon="'+(cup?'🥛':'🥄')+'"'):'')+
        (amount>min?button(91,'Pour back'):'')+
        (cup?button(92,'Check'):'')
      ));
  }
  function board(){
    const t=task();
    const done=state.roundDone;
    const show=content=>done?'':content;
    switch(phase){
      case 'level':return panel(row(t.amounts.map((a,i)=>button(i,jar(t.full,a),done?'disabled':'')).join('')));
      case 'guess':return panel(jar(t.full,amount,{caption:t.full+' cups when full'})+numbers(goal()));
      case 'build':return panel(pour(t.full,state.stage==='guided'?amount+' of '+t.full+' cups':amount+(amount===1?' cup inside':' cups inside'),true));
      case 'name':return panel(jar(t.full,amount)+show(labels(['Half full','A quarter full','Full'])));
      case 'whole':return panel(jar(t.full,amount,{caption:amount+' cups inside'})+show(numbers(t.full)));
      case 'predict':return panel(row(t.sizes.map((size,i)=>button(i,jar(size,0,{caption:name(i)}))).join('')));
      case 'measure':return panel(pour(target(),'Jug '+name(records.length))+(amount===target()?numbers(amount):''));
      case 'order':return panel(row(records.map((n,i)=>button(i,jar(n,n,{caption:name(i)+' · '+n}),order.includes(i)?'disabled':'')).join(''))+
        '<b>Least → Most</b><strong>'+records.map((_,i)=>name(order[i])??'＿').join(' → ')+'</strong>');
      case 'difference':{
        const a=Math.min(...records),b=Math.max(...records);
        return panel('<b>'+a+' scoops and '+b+' scoops</b>'+extras(a,b)+show(numbers(b-a)));
      }
      case 'topUp':return panel(jar(t.full,amount,{caption:t.full+' scoops when full'})+show(numbers(amount)));
      case 'fill':return panel(pour(t.full,'Started with '+t.start+(t.start===1?' scoop':' scoops'))+
        (amount===t.full&&!done?numbers(t.full-t.start):''));
      case 'glasses':return panel(pair(t.tall,t.wide)+show(labels(['Tall glass','Wide glass','Same amount'])));
      case 'ml':return panel(jar(5,t.amount/50,{ml:true})+show(numbers(t.amount,50)));
    }
  }
  function answer(i){
    if(state.roundDone)return;
    const t=task();
    const wrong=text=>error(text,'answer-'+i);
    const next=(step,text='')=>{phase=step;report(text,'instruction');};
    if(i===90||i===91){
      if(!['build','measure','fill'].includes(phase))return;
      amount=Math.min(target(),Math.max(phase==='fill'?t.start:0,amount+(i===90?1:-1)));
      return report('','instruction');
    }
    switch(phase){
      case 'level':{
        const a=t.amounts[i];
        const actual=a===0?'empty':a===t.full?'full':a<t.full/2?'nearly empty':'nearly full';
        return actual===t.name?finishRound('Yes! This jar is '+actual+'.'):wrong('That jar is '+actual+'. Look at the water at the bottom and the space at the top.');
      }
      case 'guess':guess=i;return next('build','Let’s try your guess of '+i+(i===1?' cup.':' cups.'));
      case 'build':{
        if(amount!==goal())return wrong('Count the equal spaces. '+(amount<goal()?'Pour in a little more.':'Pour some back.'));
        const text=amount+' of '+t.full+' cups make the jar '+fraction(t.part)+' full.';
        if(state.stage==='guided')return next('name',guess===amount?'Your guess matched!':'You checked your guess.');
        if(t.part===2)return next('whole',text);
        return finishRound(text);
      }
      case 'name':return i===(t.part===2?0:1)?finishRound(amount+' of '+t.full+' cups make the jar '+fraction(t.part)+' full.'):wrong('Half fills two of four equal parts. A quarter fills just one.');
      case 'whole':return i===t.full?finishRound('The full jar holds '+t.full+' cups.'):wrong('Count all the spaces, even the empty ones.');
      case 'predict':guess=i;return next('measure','Let’s check jug '+name(i)+' and the other jugs.');
      case 'measure':
        if(amount!==target()||i!==amount)return wrong('Count the filled spaces from the bottom.');
        records.push(i);
        amount=0;
        if(records.length<t.sizes.length)return next('measure','Jug '+name(records.length-1)+' holds '+i+' scoops.');
        return next('order','Start with the jug that holds the fewest scoops.');
      case 'order':{
        const sorted=[...records].sort((a,b)=>a-b);
        if(records[i]!==sorted[order.length])return wrong('Find the smallest number you have left.');
        order.push(i);
        if(order.length<records.length)return report('','instruction');
        return next('difference',(guess===i?'Your guess matched! ':'')+'Jug '+name(i)+' holds the most.');
      }
      case 'difference':return i===Math.max(...records)-Math.min(...records)?finishRound('The biggest jug holds '+i+' more scoops.'):wrong('Match the drops in each row. Count the extra drops.');
      case 'topUp':return i===t.start?next('fill','Now count each scoop you add.'):wrong('Count only the spaces filled with water.');
      case 'fill':return amount===t.full&&i===t.full-t.start?finishRound(t.start+' + '+i+' = '+t.full+'. The jug is full!'):wrong('Start at '+t.start+'. Count up to '+t.full+'. How many steps did you take?');
      case 'glasses':return i===(t.tall===t.wide?2:t.tall>t.wide?0:1)?finishRound(t.tall===t.wide?'Both have the same number of scoops.':'The glass with more scoops has more water.'):wrong('Look at the number of scoops under each glass. A tall glass can fool us.');
      case 'ml':return i===t.amount?finishRound('The water reaches '+i+' millilitres.'):wrong('Find the top of the blue water. Read the number beside that line.');
    }
  }
  function drop(source,target){
    if(target==='water'&&Number(source.answer)===90)answer(90);
  }
  function hint(){
    const clues={
      level:'Look for a little water or a little space at the top. Nearly means almost.',
      guess:'Make a guess. Then you can try it.',build:'Half reaches the middle. A quarter is halfway to the middle.',
      name:'Count the filled parts from the bottom.',whole:'Count every space up to the full line.',
      predict:'Which jug looks like it has the most room?',measure:'Each space holds one scoop.',
      order:'Start with the jug that holds the fewest scoops.',difference:'Count the drops with no partner.',
      topUp:'Look at the blue spaces.',fill:'Count only the scoops you put in.',
      glasses:'Compare the scoops, even if the glasses have different shapes.',ml:'Each line is 50 millilitres above the last one.',
    };
    report(clues[phase],'hint');
  }
  return {reset,prompt,board,answer,drop,hint,teachingArt};
}
