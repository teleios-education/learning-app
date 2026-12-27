const icons={sticker:'⭐',shell:'🐚',roll:'🥖',orange:'🍊',block:'🧊',bead:'🟣',apple:'🍎',button:'🔘',biscuit:'🍪',dot:'●'};
const words=(n,item)=>n+' '+item+(n===1?'':'s');
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pieces=(n,item)=>'<span class="pb-items" role="img" aria-label="'+words(n,item)+'">'+repeat(n,()=>'<i aria-hidden="true">'+icons[item]+'</i>')+'</span>';
const bag=(n,item)=>'<div class="pb-bag">'+pieces(n,item)+'</div>';
const row=body=>'<div class="pb-row">'+body+'</div>';
const bags=(count,n,item)=>row(repeat(count,()=>bag(n,item)));
const rings=(count,n)=>repeat(count,()=>'<span class="pb-ring">'+pieces(n,'dot')+'</span>');
const button=(id,label,attrs='')=>'<button class="quiet" id="pb-'+id+'" data-pb="'+id+'" '+attrs+'>'+label+'</button>';
const panel=(body,tools='')=>'<div class="pb-panel">'+body+(tools?row(tools):'')+'</div>';
const equation=({total,size})=>total+' ÷ '+size+' = '+total/size;

function packingArt(scene) {
  switch(scene) {
    case 'first':return panel(pieces(6,'sticker')+bags(1,2,'sticker')+'<strong>1 full bag · 6 left</strong>');
    case 'pairs':return panel(bags(4,2,'sticker')+'<strong>8 ÷ 2 = 4 bags</strong>');
    case 'dots':return panel(row(rings(4,2))+'<strong>4 rings · 4 bags</strong>');
    case 'fix':return panel(bags(3,2,'sticker')+'<strong>2 left</strong>'+pieces(2,'sticker')+'↓'+bags(1,2,'sticker')+'<strong>3 + 1 = 4 bags</strong>');
    case 'shells':return panel(bags(3,2,'shell')+'<strong>6 ÷ 2 = 3 · 3 bags</strong>');
  }
}

export function createPartyBags({task,state,report,error,finishRound,nearbyChoices}) {
  let phase,filled,current;
  function reset(){
    filled=current=0;
    phase=({ring:'ring',predict:'predict'})[task()?.kind] || 'pack';
  }
  function prompt(){
    const {size,total,item}=task();
    switch(phase){
      case 'ring':return 'Make groups of '+size+'. Tap the last dot in the next group to draw a ring.';
      case 'predict':return 'We used 4 bags for 8 stickers in pairs. If we put 4 in each bag, will we need more bags or fewer bags?';
      case 'pack':
        if(filled && !current)return 'Fill another bag. Tap “Pack another '+size+'” to put '+size+' in it.';
        return 'Put '+words(size,item)+' in each bag. Tap the '+item+' or drag it to the bag.';
      case 'close':return 'Check the bag. Does it have '+words(size,item)+'? Tap “Close bag” when it is ready.';
      case 'count':return 'How many full bags did you make?';
      case 'meaning':return 'What does '+filled+' count in this story?';
      case 'inside':return 'Look inside one bag. How many '+item+'s are in it?';
    }
  }
  function board(){
    const {total,size,item}=task();
    const left=total-filled*size-current;
    const full=bags(filled,size,item);
    if(state.roundDone)return panel(full+'<strong>'+equation(task())+' · '+words(filled,'bag')+'</strong>');
    if(phase==='predict')return panel(bags(4,2,item),button('more','More bags')+button('fewer','Fewer bags'));
    if(phase==='ring')return panel(row(rings(filled,size))+row(repeat(left,i=>button('dot-'+(i+1),'●','aria-label="Dot '+(i+1)+'"'))));
    if(phase==='count')return panel((item==='roll'||task().kind==='ring'?row(rings(filled,size)):'')+full,nearbyChoices(filled));
    if(phase==='meaning')return panel(full,button('inside',icons[item]+' '+item+'s in one bag')+button('bags','🛍️ Full bags'));
    if(phase==='inside')return panel(bags(1,size,item),nearbyChoices(size));
    const supply=left?button('add',icons[item]+' Add 1 '+item,'data-drag-icon="'+icons[item]+'"'):'';
    const target=button('target',current?pieces(current,item):'Empty bag','data-basket="open"');
    const copy=filled && !current?button('copy','Pack another '+size):'';
    const tools=(current?button('undo','Take 1 out'):'')+copy+(current?button('close','Close bag'):'');
    return panel('<strong>'+words(left,item)+' left</strong>'+row(supply+target)+row(tools)+full);
  }
  function completeBag(){
    const {total,size,item}=task();
    if(current!==size)return error('This bag has '+current+'. '+(current<size?'Add '+(size-current)+' more.':'Take out '+(current-size)+'.'),'instruction');
    filled++;
    current=0;
    phase=filled*size===total?(item==='roll'?'ring':'count'):'pack';
    if(phase==='ring')filled=0;
    report(phase==='ring'?'Now show the same groups with dots.':'','instruction');
  }
  function handle({dataset:{pb}}){
    if(state.roundDone||!pb)return;
    const {size,total}=task();
    if(phase==='predict'){
      if(pb!=='fewer')return error('A bigger group uses more stickers. Will you fill as many bags?','instruction');
      phase='pack';
      return report('Let’s pack them to check.','instruction');
    }
    if(phase==='ring' && pb.startsWith('dot-')){
      if(Number(pb.slice(4))!==size)return error('Start with the first dot left. Count '+size+' dots.','instruction');
      filled++;
      if(filled*size===total)phase='count';
      return report('','instruction');
    }
    if(phase==='meaning'){
      if(pb!=='bags')return error('You counted the bags you filled. Look at all the bags.','instruction');
      phase='inside';
      return report('','instruction');
    }
    if(!['pack','close'].includes(phase))return;
    if(pb==='close')return completeBag();
    if(pb==='copy' && filled && !current){current=size;return completeBag();}
    if(pb==='undo' && current)current--;
    if(['add','target'].includes(pb)&&current+filled*size<total)current++;
    phase=current>=size?'close':'pack';
    report('',phase==='close'?'pb-close':'pb-add');
  }
  function answer(n){
    if(state.roundDone)return;
    if(phase==='count'){
      if(n!==filled)return error('Point to each bag once. Count the bags.','instruction');
      phase='meaning';
      return report('','instruction');
    }
    if(phase!=='inside')return;
    if(n!==task().size)return error('Count the things in this bag.','instruction');
    finishRound('You filled '+filled+' bags with '+n+' in each!');
  }
  function hint(){
    const {size}=task();
    report(({predict:'Imagine putting two pairs together in one bag.',ring:'Count '+size+' dots from the left.',count:'Count each bag once.',meaning:'Did you count bags or what is inside one bag?',inside:'Point to each thing inside this bag.'})[phase]||'Put '+size+' in one bag. Then tap “Close bag”.','hint');
  }
  return {reset,board,prompt,answer,handle,hint,teachingArt:packingArt,drop(source,target){
    if(source.pb==='add'&&target==='open')handle({dataset:source});
  }};
}
function picture({total,size,item,kind},label=true){
  const share=kind==='share';
  const n=total/size;
  const title=share?(size===1?'1 child':size+' children'):words(size,item)+' per bag';
  const group=share?row(repeat(size,i=>'<div class="pb-child">'+(i%2?'👧🏽':'👦🏿')+pieces(n,item)+'</div>')):bags(n,size,item);
  return '<div class="pb-picture"><b>'+title+'</b>'+group+
    (label?'<strong>'+(share?words(n,item)+' each':words(n,'bag'))+'</strong>':'')+'</div>';
}
function comparisonArt(scene){
  const children={one:1,all:10,five:5}[scene];
  const t=children?{total:10,size:children,item:'bead'}:{total:12,size:3,item:'biscuit'};
  const share=picture({...t,kind:'share'});
  const pack=picture(t);
  return panel('<div class="pb-compare">'+(scene==='children'||scene==='five'||scene==='all'?share:scene==='bags'||scene==='mistake'?pack:share+pack)+'</div><strong>'+equation(t)+'</strong>');
}

export function createDivisionStories({task,state,report,error,finishRound,nearbyChoices}){
  let phase;
  function reset(){phase='choose';}
  function story(){
    const {total,size,item,kind}=task();
    return kind==='share'?'Share '+words(total,item)+' equally among '+(size===1?'1 child':size+' children')+'.':
      'Pack '+words(total,item)+'. Put '+words(size,item)+' in each bag.';
  }
  function prompt(){
    const {item,kind,total,size}=task();
    if(phase==='choose')return story()+' Which picture shows the story?';
    if(phase==='count')return story()+(kind==='share'?' How many '+item+'s does one child get?':' How many full bags are there?');
    return 'What does '+total/size+' mean in this story?';
  }
  function board(){
    const t=task();
    const n=t.total/t.size;
    if(state.roundDone)return panel(picture(t)+'<strong>'+equation(t)+'</strong>');
    if(phase==='choose'){
      const options=['share','bags'].map(kind=>button(kind,picture({...t,kind},false)));
      if((t.total+t.size)%2)options.reverse();
      return panel('<div class="pb-compare">'+options.join('')+'</div>');
    }
    if(phase==='count')return panel(picture(t,false),nearbyChoices(n));
    const each=button('each','👧🏽 '+words(n,t.item)+' each');
    const bagsAnswer=button('full','🛍️ '+words(n,'bag'));
    return panel(picture(t,false),n%2?each+bagsAnswer:bagsAnswer+each);
  }
  function handle({dataset:{pb}}){
    if(state.roundDone)return;
    const t=task();
    const share=t.kind==='share';
    if(phase==='choose'){
      if(pb!==t.kind)return error(share?'Find the children who share the '+t.item+'s.':'Look for bags with '+t.size+' in each.','instruction');
      phase='count';
      return report('','instruction');
    }
    if(phase!=='label')return;
    if(pb!==(share?'each':'full'))return error(share?'You counted what one child got.':'You counted all the full bags.','instruction');
    finishRound(share?'Each child gets '+words(t.total/t.size,t.item)+'!':'You filled '+words(t.total/t.size,'bag')+'!');
  }
  function answer(n){
    if(state.roundDone||phase!=='count')return;
    const {total,size,kind}=task();
    if(n!==total/size)return error(kind==='share'?'Look at one child. Count just their share.':'Point to each bag once as you count.','instruction');
    phase='label';
    report('','instruction');
  }
  function hint(){
    report(task().kind==='share'?'Find the children. Look at what one child gets.':'Find the bags. Count all the bags you filled.','hint');
  }
  return {reset,board,prompt,answer,handle,hint,teachingArt:comparisonArt};
}
