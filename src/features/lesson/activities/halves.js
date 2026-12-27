const icon={grape:'🟣',berry:'🍓',counter:'🔵',button:'🟠'};
const many=item=>item==='berry'?'berries':item+'s';
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const button=(key,text,attrs='')=>'<button class="quiet" id="hf-'+key+'" data-half="'+key+'" '+attrs+'>'+text+'</button>';
const row=html=>'<div class="hf-row">'+html+'</div>';
const panel=(html,tools='')=>'<div class="hf-panel">'+html+(tools?row(tools):'')+'</div>';
const tokens=(n,item)=>'<span class="hf-tokens" role="img" aria-label="'+n+' '+(n===1?item:many(item))+'">'+repeat(n,()=>'<i aria-hidden="true">'+icon[item]+'</i>')+'</span>';
const plates=(counts,item,active=false,selected=-1)=>row(counts.map((n,i)=>{
  const content='<span class="hf-plate '+(selected===i?'hf-lit':'')+'">'+(n?tokens(n,item):'+')+'</span>';
  return active?button('plate-'+i,content,'data-basket="'+i+'" aria-label="Plate '+(i+1)+', '+n+' '+(n===1?item:many(item))+'"'):content;
}).join(''));
const fraction=part=>'<span class="hf-fraction" role="img" aria-label="One half"><b class="'+(part==='top'?'hf-lit':'')+'">1</b><b class="'+(part==='bottom'?'hf-lit':'')+'">2</b></span>';
function shape(name,cut=50,axis='vertical',mode=''){
  return '<span class="hf-shape hf-'+name+' '+axis+' '+mode+'" style="--cut:'+cut+'%">'+
    (cut?'<span class="hf-tint"></span><span class="hf-line"></span>':'')+'</span>';
}
function pieces(t,side,joined=false){
  const first=shape(t.shape,50,t.axis,side===0?'shaded':'');
  const second=shape(t.shape,50,t.axis,side===1?'reverse':'');
  return '<div class="hf-pieces '+t.axis+(joined?' joined':'')+'">'+first+second+'</div>';
}
function ribbon(n,flag,active=false,mode=''){
  const marks=repeat(n-3,i=>{
    const point=i+2;
    return button('mark-'+point,'•','style="left:'+point/n*100+'%" data-basket="'+point+'" aria-label="After '+point+' squares"');
  });
  return '<div class="hf-strip '+mode+'" style="--length:'+n+'">'+repeat(n,i=>'<i class="'+(i<flag?'hf-pink':'')+'"></i>')+
    (active?marks:'<span class="hf-flag" style="left:'+flag/n*100+'%"></span>')+'</div>';
}
function teachingArt(scene){
  switch(scene){
    case 'grapes':return panel(plates([4,4],'grape')+'<strong>4 + 4 = 8</strong>');
    case 'whole':return panel(shape('cake',0)+'<strong>1 whole cake</strong>');
    case 'fold':return panel(row(shape('cake',50,'vertical','crease')+' → '+shape('cake',50,'vertical','folded')));
    case 'shade':return panel(shape('cake',50,'vertical','shaded')+'<strong>1 half</strong>');
    case 'uneven':return panel(shape('cake',30,'vertical','shaded')+'<strong>One small piece and one big piece</strong>');
    case 'join':return panel(row(shape('cake',50,'vertical','shaded')+' → '+shape('cake',0))+'<strong>2 halves make 1 whole</strong>');
    case 'buttons':return panel(plates([4,4],'button')+'<strong>Half of 8 is 4</strong>');
    case 'top':case 'bottom':return panel(fraction(scene)+plates([4,4],'button',false,scene==='top'?0:-1));
    case 'fruit':return panel(shape('orange',50,'vertical','shaded')+'<strong>½ of an orange</strong>');
    case 'strip':return panel(ribbon(6,3)+'<strong>3 + 3 = 6</strong>');
    case 'off':return panel(ribbon(8,3)+'<strong>3 on the left · 5 on the right</strong>');
    case 'match':return panel(ribbon(8,4)+plates([4,4],'button',false,0)+'<strong>Half of 8 is 4</strong>');
  }
}

export function createHalves({task,state,report,error,finishRound,nearbyChoices}){
  let phase,counts,history,side;
  const left=()=>task().count-counts[0]-counts[1];
  function reset(){
    const t=task();
    if(!t)return;
    phase=t.fold?'fold':t.kind;
    side=-1;
    counts=[0,0];
    history=[];
  }
  function prompt(){
    const t=task();
    switch(phase){
      case 'fold':return 'Can the two sides match? Tap “Fold” to see.';
      case 'open':return 'The edges match. Tap “Open” to see the fold.';
      case 'cut':return 'Which '+(t.shape==='paper'?'piece of paper':t.shape)+' is cut into two equal parts? Tap the picture.';
      case 'shade':return 'Colour one half. Tap either piece.';
      case 'ribbon':return 'Mark halfway along the ribbon. Tap a dot or drag the flag to it.';
      case 'length':return 'How many squares make half of this ribbon?';
      case 'share':return 'Share '+t.count+' '+many(t.item)+' equally. Tap a plate or drag a '+t.item+' to it.';
      case 'amount':return 'How many '+many(t.item)+' are on one plate?';
      case 'bottom':return 'We made two equal groups. Tap the number that tells us how many groups we made.';
      case 'top':return 'We chose one plate. Tap the number that tells us how many plates we chose.';
      case 'join':return t.kind==='share'?'Put both groups back together. How many '+many(t.item)+' will you have?':'Put the two halves together. Tap “Join halves”.';
    }
  }
  function board(){
    const t=task();

    if(state.roundDone){
      if(t.kind==='share')return panel(tokens(t.count,t.item)+'<strong>'+t.count/2+' + '+t.count/2+' = '+t.count+'</strong>');
      if(t.kind==='ribbon')return panel(ribbon(t.length,t.length/2,false,'joined')+'<strong>'+t.length/2+' + '+t.length/2+' = '+t.length+'</strong>');
      return panel(pieces(t,side,true)+'<strong>2 halves make 1 whole</strong>');
    }
    switch(phase){
      case 'fold':return panel(shape(t.shape,50,t.axis,'crease'),button('fold','Fold'));
      case 'open':return panel(shape(t.shape,50,t.axis,'folded'),button('open','Open'));
      case 'cut':{
        const cuts=[30,68];
        cuts.splice(t.position,0,50);
        return panel('<div class="hf-picks">'+cuts.map((n,i)=>button('cut-'+i,shape(t.shape,n,t.axis,'shaded'),
          'aria-label="Picture '+(i+1)+', cut '+n+' percent across the '+t.shape+'"')).join('')+'</div>');
      }
      case 'shade':return panel('<div class="hf-choose '+t.axis+'">'+shape(t.shape,50,t.axis)+
        button('side-0','','aria-label="'+(t.axis==='vertical'?'Left':'Top')+' piece"')+
        button('side-1','','aria-label="'+(t.axis==='vertical'?'Right':'Bottom')+' piece"')+'</div>');
      case 'ribbon':return panel(ribbon(t.length,0,true),button('flag','🚩 Flag','data-drag-icon="🚩"'));
      case 'length':return panel(ribbon(t.length,t.length/2),nearbyChoices(t.length/2));
      case 'share':return panel('<strong>'+left()+' left to share</strong>'+plates(counts,t.item,true),
        (left()?button('give',icon[t.item]+' Add 1 '+t.item,'data-drag-icon="'+icon[t.item]+'"'):'')+
        (history.length?button('undo','Undo'):''));
      case 'amount':return panel(plates(counts,t.item,false,0),nearbyChoices(t.count/2));
      case 'bottom':case 'top':return panel(plates(counts,t.item,false,phase==='top'?0:-1)+
        '<div class="hf-symbol">'+button('num-1','1')+button('num-2','2')+'</div>');
      case 'join':
        if(t.kind==='share')return panel(plates(counts,t.item,false,0),nearbyChoices(t.count));
        return panel(t.kind==='ribbon'?ribbon(t.length,t.length/2,false,'split'):pieces(t,side),button('join','Join halves'));
    }
  }
  function handle({dataset:{half:key}}){
    if(!key||state.roundDone)return;
    const t=task();
    if(phase==='fold'&&key==='fold')phase='open';
    else if(phase==='open'&&key==='open')phase='cut';
    else if(phase==='cut'&&key.startsWith('cut-')){
      if(key!=='cut-'+t.position)return error('One piece is bigger. Find two pieces that match in size.','instruction');
      phase='shade';
    }else if(phase==='shade'&&key.startsWith('side-')){
      side=Number(key.slice(-1));
      phase='join';
    }else if(phase==='ribbon'){
      if(key==='flag')return report('Tap the dot with the same number of squares on each side.','instruction');
      if(!key.startsWith('mark-'))return;
      const n=Number(key.slice(5));
      if(n!==t.length/2)return error(n+' squares on the left and '+(t.length-n)+' on the right. Move the flag '+(n<t.length/2?'right.':'left.'),'instruction');
      phase='length';
    }else if(phase==='share'){
      if(key==='give')return report('Tap a plate to put one there.','instruction');
      if(key==='undo' && history.length)counts[history.pop()]--;
      else if(key.startsWith('plate-')&&left()){
        const plate=Number(key.slice(-1));
        counts[plate]++;
        history.push(plate);
      }
      if(!left()){
        if(counts[0]!==counts[1])return error('One plate has more. Tap Undo. Give the next one to the plate with fewer.','instruction');
        phase='amount';
      }
    }else if(['bottom','top'].includes(phase)&&key.startsWith('num-')){
      if(phase==='bottom'&&key!=='num-2')return error('Count both plates. Look at the bottom number.','instruction');
      if(phase==='top'&&key!=='num-1')return error('We chose just one plate. Look at the top number.','instruction');
      phase=phase==='bottom'?'top':'join';
    }else if(phase==='join'&&key==='join'&&t.kind!=='share')return finishRound('The two halves fit together. You made a whole!');
    else return;
    report('','instruction');
  }
  function answer(n){
    if(state.roundDone)return;
    const t=task();
    if(phase==='join'&&t.kind==='share'){
      if(n!==t.count)return error('Count everything on both plates.','instruction');
      return finishRound('Half of '+t.count+' is '+t.count/2+'. Both halves make '+t.count+' again!');
    }
    if(!['length','amount'].includes(phase))return;
    if(n!==(t.count||t.length)/2)return error(phase==='length'?'Count the squares up to the flag.':'Count only the things on one plate.','instruction');
    phase=t.symbol?'bottom':'join';
    report('','instruction');
  }
  function hint(){
    const hints={fold:'Bring one edge to the other.',open:'Open it and look for the middle.',cut:'Imagine folding along each line. Would the edges meet?',shade:'Both pieces are the same size. Choose one.',ribbon:'Count the squares from each end. Stop where the counts match.',length:'Count from the left end to the flag.',share:'Give one to each plate. Keep taking turns.',amount:'Count just one plate.',bottom:'Count the equal groups.',top:'Look at the plate we chose.',join:'Put both halves together to make the whole.'};
    report(hints[phase],'hint');
  }
  return {reset,teachingArt,board,prompt,handle,answer,hint,drop(source,target){
    if(source.half==='give'&&phase==='share')handle({dataset:{half:'plate-'+target}});
    if(source.half==='flag'&&phase==='ribbon')handle({dataset:{half:'mark-'+target}});
  }};
}
