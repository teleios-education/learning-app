import {chart,objects,mixed} from './picture-art.js';

export function pictureQuestions(t){
  const out=[];
  const ask=(key,prompt,art,options,correct,hint,feedback,extra={})=>out.push({key,prompt,art,options,correct,hint,feedback,...extra});
  const match=t.kind==='match', {items,counts}=t;
  const order=mixed(counts);
  const data=match?t:{...t,key:'● means one child'};
  const empty=counts.map(()=>0);
  if(match){
    ask('marks','Put one dot on each object. Tap an object or drag a dot to it. Tap Check.','',[],null,
      'Look for an object with no dot. Tap again to remove a dot.','Every object has a dot.',{edit:{kind:'marks',data,initial:order.map(()=>0),target:order.map(()=>1)}});
  }else{
    const votes=objects(t);
    ask('title','Each friend chose one '+(items.includes('Blue')?'colour':'fruit')+'. Which title tells us about these votes?',votes,['Favourite games',t.title,'Our heights'],t.title,'Look at what the friends chose.','The title tells us what the graph shows.');
    ask('key','Each child has one vote. What does one dot mean?',votes,['One child','Two children','Three children'],'One child','Match each vote to just one child.','One dot means one child.');
    const hole=counts.indexOf(0);
    ask('label','Which label is missing? Keep a place for every choice.',chart(data,empty,{missing:hole}),items,items[hole],
      'Which choice has no label yet?','Every choice now has a label.');
  }
  const filled=empty.slice();
  for(const [j,i] of order.entries()){
    ask('place',match?'Put a dot beside the matching label. Tap the group or drag the toy.':
      'Add this vote to the graph. Tap its '+(t.vertical?'column':'row')+' or drag the card there.','',items,items[i],
      'Find the matching picture beside the name.',(j+1)+' of '+order.length+' recorded.',{plot:{data,index:i,counts:filled.slice()}});
    filled[i]++;
  }
  const full=chart(data,counts);
  if(match){
    const n=counts[0];
    ask('space','The dots are farther apart. How many still belong to '+items[0]+'?',chart(data,counts,{spread:true}),[n+1,n-1,n],n,'Count the dots. Leave out the label.','Moving the dots does not change how many there are.');
    const marks=order.map(()=>1);
    const double=order.length-2;
    marks[double]=2;
    ask('double','One object has two dots. Tap that object.',objects(t,marks,true),order.map((_,i)=>i),double,'Look for two dots on the same object.','One object only needs one dot.',{pickMark:true});
  }else{
    const hole=counts.indexOf(0);
    ask('empty','Which choice got no votes?',full,items,items[hole],'Look for a label with no dots.','An empty group means zero votes.');
    const rotated={...data,vertical:!t.vertical};
    ask('rotate','Show the same votes in '+(t.vertical?'rows':'columns')+'. Use + and − to change the dots. Tap Check.',objects(t),[],null,
      'Count the cards for each choice. Leave the group with no votes empty.','The votes stay the same.',{edit:{kind:'draw',data:rotated,initial:empty,target:counts}});
  }
  ask('rebuild',match?'Pack the objects shown by the dots. Use + or −. Tap Check.':'Make the vote cards again. Use + or − for each choice. Tap Check.',full,[],null,
    'Make one card for every dot. The label does not count.',match?'You packed every object!':'You made all the votes again!',{edit:{kind:'rebuild',data,initial:empty,target:counts}});
  return out;
}
