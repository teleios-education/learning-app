import {chart,objects} from './picture-art.js';

export function graphStories(t){
  const out=[];
  const ask=(key,prompt,art,options,correct,hint,feedback,extra={})=>out.push({key,prompt,art,options,correct,hint,feedback,...extra});
  const {items,counts}=t;
  const full=chart(t,counts);
  const total=counts.reduce((a,b)=>a+b,0);
  const high=Math.max(...counts),low=Math.min(...counts);
  const big=items[counts.indexOf(high)],small=items[counts.indexOf(low)];
  const gap=high-low;
  if(t.kind==='repair'){
    const original=objects(t);
    const fix=(key,prompt,initial,hint,feedback)=>ask(key,prompt,original,[],null,hint,feedback,{edit:{kind:'repair',data:t,initial,target:counts}});
    const [a,b,...rest]=counts;
    fix('missing','One dot is missing. Use + to put it back. Tap Check.',[a,b-1,...rest],'Match the dots to the pictures above. Which picture has no dot?','Each picture has a dot.');
    fix('duplicate','One picture was counted twice. Use − to remove the extra dot. Tap Check.',[a+1,b,...rest],'Match each picture with one dot. Which dot has no partner?','You removed just the extra dot.');
    fix('misplaced','One dot is in the wrong group. Use − to take it out. Use + to put it back where it belongs. Tap Check.',[a-1,b+1,...rest],
      'Find the group with an extra dot. Then look for the group that needs one.',total+' dots before and after the move.');
    const hole=items.length-1;
    ask('label','Which label belongs under the question mark?',original+chart(t,counts,{vertical:true,missing:hole}),items,items[hole],
      'Match the pictures above to the dots. Which picture still needs a label?','Now every group has a name.');
    ask('key','What should one dot stand for?',original+chart(t,counts,{key:'● means ?'}),['One child','One '+t.unit,'Two '+t.unit+'s'],'One '+t.unit,
      'Look at what you counted. Each picture has one dot.','One dot means one '+t.unit+'.');
    ask('size','How many dots are in the '+items[1]+' group?',chart(t,counts,{large:true}),[b+1,b,b-1],b,
      'Count every dot once, even the bigger ones.','Big and small dots each count as one.');
  }else if(t.kind==='books'){
    const pair={...t,items:[big,small]};
    const compare=chart(pair,[high,low]);
    ask('most','Who read the most books?',full,items,big,'Find the row with the most dots.',big+' read '+high+' books.');
    ask('least','Who read the fewest books?',full,items,small,'Find the row with the fewest dots.',small+' read '+low+(low===1?' book.':' books.'));
    ask('total','How many books did all three friends read altogether?',full,[high+low,total,total+1],total,'Count every dot in all three rows.',counts.join(' + ')+' = '+total+' books.');
    ask('more','How many more books did '+big+' read than '+small+'?',compare,[gap,high,high+low],gap,
      'Match one dot in each row. Count the extra dots.',high+' − '+low+' = '+gap+' more books.');
    ask('fewer','How many fewer books did '+small+' read than '+big+'?',chart(pair,[high,low],{matched:low}),[high+low,high,gap],gap,
      'Look at the same extra dots. How many are there?',small+' read '+gap+' fewer books.');
    ask('catch','How many more books does '+small+' need to read to catch up with '+big+'?',compare,[high,gap,high+low],gap,
      'Count from '+low+' up to '+high+'. Count the jumps.',low+' + '+gap+' = '+high+' books.');
  }else{
    const [a,b]=items,half=total/2;
    const tied=chart(t,[half,half]);
    ask('votes','How many friends voted for a picnic snack?',full,[total-1,total+1,total],total,'Count both rows. Each friend voted once.',high+' + '+low+' = '+total+' votes.');
    ask('lead','How many more votes does '+a+' have than '+b+'?',full,[high,low+high,gap],gap,'Count the extra dots in the longer row.',a+' has '+gap+' more votes.');
    ask('predict','One friend changes from '+a+' to '+b+'. What will happen?',full,[a+' wins','A tie',b+' wins'],'A tie',
      'Take one away from the top row. Add one to the bottom row.','Let’s try it.');
    ask('switch','Move one vote from '+a+' to '+b+'. Use − and +. Tap Check.','',[],null,
      'Only one friend changed their mind. Move one dot.','A tie! Each snack has '+half+' votes.',{edit:{kind:'switch',data:t,initial:counts,target:[half,half]}});
    ask('same','How many friends have voted now?',tied,[total,total+1,total-1],total,'The same friends are here. Count all the dots.',half+' + '+half+' = '+total+'. The total stayed the same.');
    ask('why','Why did the total stay the same?',tied,['A new friend voted','One friend changed snacks','One friend left'],'One friend changed snacks',
      'Did anyone join or leave?','One vote moved. Nobody joined or left.');
    ask('new','A new friend votes for '+b+'. How many votes are there now?',chart(t,[half,half+1]),[total,total+1,total-1],total+1,
      'A new friend adds a vote.',total+' + 1 = '+(total+1)+' votes.');
  }
  return out;
}
