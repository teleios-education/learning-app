const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const button=(key,label,attrs='')=>'<button class="quiet" id="qt-'+key+'" data-qt="'+key+'" '+attrs+'>'+label+'</button>';
const row=content=>'<div class="qt-row">'+content+'</div>';
const panel=(body,tools='')=>'<div class="qt-panel">'+body+(tools?row(tools):'')+'</div>';
const strip=shape=>['paper','ribbon'].includes(shape);
const corners=['top left','top right','bottom right','bottom left'];
const icon=item=>item==='button'?'🟠':'🔵';

function picture(shape,selected=[],options={}){
  const {unequal=false,active=false,parts=4,length=0,mode=''}=options;
  const classes=['qt-picture','qt-'+shape,strip(shape)?'bar':'grid',unequal?'unequal':'',mode];
  if(parts===2)classes.push('halved');
  const tiles=repeat(parts,i=>{
    const label=strip(shape)?'Strip '+(i+1):parts===2?['Left','Right'][i]:corners[i];
    const colour=selected.includes(i)?'purple':'';
    const fill=length?repeat(length/4,()=>'<i></i>'):'';
    if(active)return button('piece-'+i,fill,'aria-label="'+label+'" aria-pressed="'+selected.includes(i)+'"');
    return '<span class="'+colour+'">'+fill+'</span>';
  });
  return '<span class="'+classes.join(' ')+'">'+tiles+'</span>';
}

function plates(counts,item,active=false,lit=0){
  return '<div class="qt-plates">'+counts.map((n,i)=>{
    const dots=n?repeat(n,()=>'<i>'+icon(item)+'</i>'):'+';
    const attrs='data-basket="'+i+'" aria-label="Plate '+(i+1)+', '+n+' '+item+(n===1?'':'s')+'"';
    return active?button('plate-'+i,dots,attrs):'<span class="'+(i<lit?'lit':'')+'">'+dots+'</span>';
  }).join('')+'</div>';
}
const fraction=(parts,focus)=>'<span class="qt-number"><b class="'+(focus==='top'?'lit':'')+'">1</b><b class="'+(focus==='bottom'?'lit':'')+'">'+parts+'</b></span>';
const sequence=(start,count)=>'<div class="qt-sequence">'+repeat(count,i=>(i?' → ':'')+picture('square',[(start+i)%4]))+'</div>';
const fold=stage=>picture('map',[],{mode:'fold-'+stage});
function teachingArt(scene){
  switch(scene){
    case 'square':return panel(row(fold(0)+' → '+fold(1)));
    case 'twice':return panel(row(fold(1)+' → '+fold(2)));
    case 'open':return panel(picture('map',[0])+'<strong>1 quarter</strong>');
    case 'turn':return panel(row(picture('map',[0])+' → '+picture('map',[1])));
    case 'unequal':return panel(picture('paper',[0],{unequal:true})+'<strong>Different sizes</strong>');
    case 'equal':return panel(picture('paper',[0])+picture('square',[0]));
    case 'share':return panel(plates([3,3,3,3],'button',false,1)+'<strong>¼ of 12 is 3</strong>');
    case 'double':return panel(plates([3,3,3,3],'button',false,2)+'<strong>3 + 3 = 6</strong>');
    case 'strip':return panel(picture('ribbon',[0,1],{length:8})+'<strong>2 quarters = 1 half</strong>');
    case 'fruit':return panel(row(picture('orange',[],{parts:2})+' → '+picture('orange',[0])));
    case 'bottom':case 'top':return panel(row(picture('square',[0],{parts:2})+fraction(2,scene))+row(picture('square',[0])+fraction(4,scene)));
    case 'pattern':return panel(sequence(0,3));
  }
}

export function createQuarters({task,state,report,error,finishRound,nearbyChoices}){
  let phase,selected,counts,history;
  const left=()=>task().count-history.length;
  function reset(){
    const t=task();
    if(!t)return;
    phase=t.fold?'first':t.kind;
    selected=[];
    counts=[0,0,0,0];
    history=[];
  }
  function prompt(){
    const {shape,count,item}=task();
    switch(phase){
      case 'first':return 'Make quarters for four friends. Tap “Fold in half”.';
      case 'second':return 'You have folded the map once. Tap “Fold again”.';
      case 'open':return 'Tap “Open the map” to see the pieces.';
      case 'cut':return 'Find four equal parts. Tap the '+(shape==='paper'?'piece of paper':shape)+' with four pieces of the same size.';
      case 'shade':return 'Show one quarter. Tap any one of the four equal pieces.';
      case 'turn':return 'Will the purple piece still be a quarter when we turn the map?';
      case 'turned':return 'The map turned. How many equal pieces are there now?';
      case 'length':return 'Count the little squares in one purple strip. How many make one quarter?';
      case 'pair':return 'Make one half. Tap another quarter to colour it purple too.';
      case 'half':return 'Two quarters are purple. How many little squares are purple now?';
      case 'set':return 'Share '+count+' '+item+'s equally among 4 friends. Tap a plate or drag a '+item+' to it.';
      case 'one':return 'One plate holds a quarter. How many '+item+'s are on one plate?';
      case 'two':return 'Two plates hold half. How many '+item+'s are on the two yellow plates together?';
      case 'notation':return 'Tap the denominator. It is the number that tells us how many equal parts there are.';
      case 'top':return 'Tap the numerator. It tells us how many parts we chose.';
      case 'name':return 'What do we call the purple part?';
      case 'pattern':return 'Follow the purple piece around the square. Tap where it will go next on the big square.';
      case 'join':return 'Put all four pieces back together. Tap “Make a whole”.';
    }
  }
  function board(){
    const t=task();
    const art=(active=false,mode='')=>picture(t.shape,selected,{active,mode,length:t.length});
    if(state.roundDone){
      if(t.kind==='set')return panel(plates(counts,t.item,false,2)+'<strong>¼ of '+t.count+' is '+t.count/4+' · ½ is '+t.count/2+'</strong>');
      if(t.kind==='pattern')return panel(sequence(t.start,3));
      if(t.kind==='notation')return panel(row(picture(t.shape,[0],{parts:t.parts})+fraction(t.parts)));
      return panel(art(false,'joined')+'<strong>4 quarters make 1 whole</strong>');
    }
    switch(phase){
      case 'first':return panel(fold(0),button('fold','Fold in half'));
      case 'second':return panel(fold(1),button('fold','Fold again'));
      case 'open':return panel(fold(2),button('open','Open the map'));
      case 'cut':return panel('<div class="qt-options '+(strip(t.shape)?'bars':'')+'">'+repeat(2,i=>
        button('cut-'+i,picture(t.shape,[],{unequal:i!==t.correct}),'aria-label="Picture '+(i+1)+', '+(i===t.correct?'matching sizes':'one piece is bigger')+'"'))+'</div>');
      case 'shade':case 'pair':return panel(art(true));
      case 'turn':return panel(art(),button('yes','Yes')+button('no','No'));
      case 'turned':return panel(art(false,'turned'),nearbyChoices(4));
      case 'length':case 'half':return panel(art(),nearbyChoices(t.length/(phase==='length'?4:2)));
      case 'join':return panel(art(false,'apart'),button('join','Make a whole'));
      case 'set':return panel('<strong>'+left()+' left to share</strong>'+plates(counts,t.item,true),
        (left()?button('give',icon(t.item)+' Give 1','data-drag-icon="'+icon(t.item)+'"'):'')+
        (history.length?button('undo','Undo'):''));
      case 'one':case 'two':return panel(plates(counts,t.item,false,phase==='one'?1:2),nearbyChoices(t.count/(phase==='one'?4:2)));
      case 'notation':case 'top':return panel(picture(t.shape,[0],{parts:t.parts})+
        '<div class="qt-number">'+button('top','1')+button('bottom',t.parts)+'</div>');
      case 'name':return panel(picture(t.shape,[0],{parts:t.parts}),button('half','One half')+button('quarter','One quarter'));
      case 'pattern':return panel(sequence(t.start,2)+picture('square',[],{active:true}));
    }
  }
  function handle({dataset:{qt:key}}){
    if(!key||state.roundDone)return;
    const t=task();
    const i=Number(key.split('-')[1]);
    if(phase==='first'&&key==='fold')phase='second';
    else if(phase==='second'&&key==='fold')phase='open';
    else if(phase==='open'&&key==='open')phase='shade';
    else if(phase==='cut'&&key.startsWith('cut-')){
      if(i!==t.correct)return error('One piece is bigger. Look for four pieces of the same size.','instruction');
      phase='shade';
    }else if(key.startsWith('piece-')&&i>=0&&i<4){
      if(phase==='pattern'){
        if(i!==(t.start+2)%4)return error('Start with the second picture. Move one corner around like a clock.','instruction');
        return finishRound('You found the next corner. The purple piece is still one quarter!');
      }
      if(!['shade','pair'].includes(phase))return;
      if(selected.includes(i))return report('Choose a different piece to go with the purple one.','instruction');
      selected.push(i);
      phase=phase==='pair'?'half':t.length?'length':t.shape==='map'?'turn':'join';
    }else if(phase==='turn'){
      if(key!=='yes')return error('Turning changes where the piece is. Does it change its size?','instruction');
      selected=[(selected[0]+1)%4];
      phase='turned';
    }else if(phase==='set'){
      if(key==='give')return report('Tap a plate to give one to that friend.','instruction');
      if(key==='undo'&&history.length)counts[history.pop()]--;
      else if(key.startsWith('plate-')&&i>=0&&i<4&&left()){
        counts[i]++;
        history.push(i);
      }
      if(!left()){
        if(!counts.every(n=>n===counts[0]))return error('The plates do not match. Tap Undo and give one to a friend with fewer.','instruction');
        phase='one';
      }
    }else if(phase==='notation'){
      if(key!=='bottom')return error('Count all the equal pieces. Look at the bottom number.','instruction');
      phase='top';
    }else if(phase==='top'){
      if(key!=='top')return error('We chose just one piece. Look at the top number.','instruction');
      phase='name';
    }else if(phase==='name'){
      if(key!==(t.parts===2?'half':'quarter'))return error('Count all the equal pieces. Are there two or four?','instruction');
      return finishRound(t.parts===2?'One of two equal parts is one half!':'One of four equal parts is one quarter!');
    }else if(phase==='join'&&key==='join')return finishRound('All four quarters fit together!');
    else return;
    report('','instruction');
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(phase==='turned'){
      if(n!==4)return error('Count every part, including the purple one.','instruction');
      phase='join';
    }else if(['length','half','one','two'].includes(phase)){
      const single=phase==='one'||phase==='length';
      if(n!==(t.length||t.count)/(single?4:2))return error(t.length?'Count just the purple squares.':'Count only what is on the yellow plates.','instruction');
      if(phase==='two')return finishRound('Two quarters make a half. Half of '+t.count+' is '+n+'!');
      phase=({one:'two',length:'pair',half:'join'})[phase];
    }else return;
    report('','instruction');
  }
  function hint(){
    const tips={first:'Bring the left edge to the right edge.',second:'Fold the top down to the bottom.',open:'Open both folds.',cut:'Imagine stacking the pieces. Would they all match?',shade:'Pick just one piece.',turn:'The piece moves but stays the same size.',turned:'Count all four corners.',length:'Count the squares inside the purple part.',pair:'Choose a piece that is still light.',half:'Count both purple parts together.',set:'Give one to each friend before you go round again.',one:'Count just one plate.',two:'Add the two yellow groups together.',notation:'Look below the line.',top:'Look above the line.',name:'Two equal parts make halves. Four make quarters.',pattern:'Move around like the hands of a clock.',join:'All four pieces make the whole.'};
    report(tips[phase],'hint');
  }
  return {reset,teachingArt,board,prompt,answer,handle,hint,drop(source,target){
    if(source.qt==='give'&&phase==='set')handle({dataset:{qt:'plate-'+target}});
  }};
}
