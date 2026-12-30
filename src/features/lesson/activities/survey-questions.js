import {face,ruler,draggable,tray,tile,bars,bins} from './survey-art.js';

export function surveyQuestions(t,guided){
  const age=t.kind==='party',v=t.values,n=t.names;
  const unit=age?' years old':' cm', unique=[...new Set(v)].sort((a,b)=>a-b);
  const records=v.map((x,i)=>tile(n[i],x+unit));
  const counts=unique.map(x=>v.filter(y=>y===x).length);
  const most=unique[counts.indexOf(Math.max(...counts))];
  const out=[];
  function ask(key,prompt,art,options,correct,hint,feedback,groups){
    out.push({key,prompt,art,options,correct,hint,feedback,groups});
  }
  const numbers=(x,i=0)=>[0,1,2].map(j=>x+(j+i)%3-1);
  if(!age&&t.bands){
    ask('zero','The first toy is on a block. Where should its feet be before we measure?',ruler(n[0],v[0],true),
      ['At 1 cm','At 0 cm','At 2 cm'],'At 0 cm','The floor is next to zero.','Block removed. Now the feet are at zero.');
  }
  v.forEach((x,i)=>{
    const record=tray(records.slice(0,i));
    const who=n[i];
    if(age){
      ask('ask','Find out how old '+who+' is. Tap Ask.',record+'<div class="friend">🎈 '+who+'</div>',['Ask'],'Ask','','');
      ask('record',who+' says, “I am '+x+' years old.” Which age goes on '+who+'’s card?',record+'<div class="friend">🎂 '+who+' · '+x+' years old</div>',[5,6,7],x,'Find the number that matches the answer.',who+' has one card.');
    }else{
      ask('measure','How tall is '+who+'? Choose the height in centimetres.',ruler(who,x)+record,numbers(x,i),x,'Look across from the top of the purple strip.',who+' is '+x+' cm tall.');
    }
  });
  const sort=(labels,places,skill)=>{
    const groups=labels.map(()=>[]);
    for(const [i,index] of places.entries()){
      ask(skill,'Group the cards. Tap the matching box or drag the card into it.',draggable(records[i]),labels,labels[index],
        skill==='band'?'Look at both numbers on each box. The height can be at either end or in between.':'Match the number on the card to the label.',n[i]+' belongs in the '+labels[index]+' group.',groups.map(g=>g.slice()));
      groups[index].push(records[i]);
    }
    return bins(labels,groups);
  };
  if(age){
    const labels=[5,6,7].map(x=>x+unit);
    const grouped=sort(labels,v.map(x=>x-5),'sort');
    if(!guided)ask('children','How many children answered?',grouped,[v.length-1,unique.length,v.length].filter((x,i,arr)=>arr.indexOf(x)===i),v.length,'Count each card once.','Each child has just one card.');
    ask('ages','How many different ages did we find?',grouped,[unique.length,v.length,unique.length-1],unique.length,'Count the boxes with cards. Count each box only once.',unique.length+' different ages!');
    unique.forEach((x,i)=>ask('count','How many children are '+x+' years old?',grouped,numbers(counts[i],i),counts[i],'Count only the cards in the '+x+' box.',counts[i]+' in this group.'));
    if(guided)ask('match','Which two groups have the same number of children?',grouped,['5 and 7','6 and 7','5 and 6'],'5 and 6','Match the cards in pairs.','Two children are five and two are six.');
    else ask('most','Which age group has the most children?',grouped,labels,most+unit,'Look for the box with the most cards.',counts[unique.indexOf(most)]+' children are '+most+' years old.');
  }else if(!t.bands){
    ask('wall','Which two children are the same height?',tray(records),['Bola and Ife','Ife and Umar','Bola and Umar'],'Ife and Umar','Find the two matching numbers.','Both are 98 cm tall.');
  }else{
    const labels=unique.map(x=>x+unit);
    const grouped=sort(labels,v.map(x=>unique.indexOf(x)),'sort');
    ask('most','Which height group has the most toys?',grouped,labels,most+unit,'Count the toys in each box.',most+' cm has the most toys.');
    const high=Math.max(...v),low=Math.min(...v);
    const view=bars(n.map((name,i)=>[name,v[i]]));
    ask('tall','What is the height of the tallest toy?',view,labels,high+unit,'Find the strip that reaches highest.',high+' cm is the tallest height.');
    ask('gap','How many centimetres taller is '+n[v.indexOf(high)]+' than '+n[v.indexOf(low)]+'?',view,numbers(high-low,1),high-low,
      'Start at '+low+'. Count up to '+high+'. Count the jumps.',high+' − '+low+' = '+(high-low)+' cm.');
    const ranges=t.bands.map(([a,b])=>a+' to '+b+' cm');
    const slots=v.map(x=>t.bands.findIndex(([a,b])=>a<=x&&x<=b));
    const sorted=sort(ranges,slots,'band');
    for(const j of [0,1]){
      const total=slots.filter(i=>i===j).length;
      ask('count','How many toys are in the '+ranges[j]+' group?',sorted,numbers(total,j),total,'Count the cards in just that box.',total+(total===1?' toy':' toys')+' in this group.');
    }
  }
  return out;
}
