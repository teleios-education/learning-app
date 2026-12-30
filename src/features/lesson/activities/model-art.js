import {panel,tools} from './shape-art.js';
export const button=(key,label,attrs='')=>'<button class="quiet" id="mm-'+key+'" data-model="'+key+'" '+attrs+'>'+label+'</button>';
export const strip=(content)=>'<div class="mm-strip">'+content+'</div>';
export const marks=(icon,n)=>'<span class="mm-marks">'+icon.repeat(n)+'</span>';
export function dots(a,delta,icon='●'){
  return strip(marks(icon,a+Math.min(0,delta))+(delta<0?'<s>'+marks(icon,-delta)+'</s>':'<em>'+marks(icon,delta)+'</em>'));
}
export function line(start,delta,backwards=delta<0){
  const first=Math.min(start,start+delta),last=Math.max(start,start+delta);
  const left=Math.max(0,Math.min(first-1,start-(backwards?5:1)));
  const right=Math.max(last,Math.min(left+6,12));
  const pos=i=>20+260*(i-left)/(right-left);
  let path='';
  for(let i=left;i<=right;i++){
    const x=pos(i);
    path+='<circle cx="'+x+'" cy="64" r="15" fill="'+(i===start?'#5735cf':i===start+delta?'#08785f':'#eae5ff')+'"/><text x="'+x+'" y="69" fill="'+(i===start||i===start+delta?'white':'#31275b')+'">'+i+'</text>';
  }
  for(let j=0;j<Math.abs(delta);j++){
    const from=start+Math.sign(delta)*j,x=pos(from),y=pos(from+Math.sign(delta));
    path+='<path d="M'+x+' 44 Q'+(x+y)/2+' 4 '+y+' 44 l'+(-7*Math.sign(delta))+' -5 m'+(7*Math.sign(delta))+' 5 l'+(2*Math.sign(delta))+' -8" fill="none" stroke="#08785f" stroke-width="3"/>';
  }
  return '<svg class="mm-line" viewBox="0 0 300 88" role="img" aria-label="Start at '+start+'. '+Math.abs(delta)+' jumps '+(delta<0?'back':'forwards')+'."><g text-anchor="middle" font-size="16">'+path+'</g></svg>';
}
export function pairs(icon,a,b){
  return '<div class="mm-pairs">'+Array.from({length:a},(_,i)=>'<span>'+icon+'<br>'+(i<b?icon:'·')+'</span>').join('')+'</div>';
}
export function demo(scene,show=false){
  const shells=n=>marks('🐚',n);
  const bags=Array.from({length:3},(_,i)=>'<div class="mm-bag '+(scene==='each'&&show&&!i?'mm-picked':'')+'">👜 '+shells(show||scene==='each'?2:0)+'</div>').join('');
  const [art,caption,label]={
    oranges:[strip(marks('🍊',5)+' + '+marks('🍊',3))+(show?dots(5,3):''),'5 + 3 = 8 oranges','Show dots'],
    forward:[line(5,show?3:0),'5 is the start. Count 6, 7, 8. That’s 3 jumps!','Show 3 jumps'],
    cross:[strip(marks('🐦',show?5:7))+dots(7,show?-2:0),'7 − 2 = 5 birds left','Fly away'],
    back:[line(7,show?-2:0,true),'7 − 2 = 5. The first jump lands on 6.','Jump back twice'],
    invent:[dots(7,-2,show?'🎈':'🍎'),'I had 7 balloons. 2 popped. I have 5 left.','Try balloons'],
    join:[show?dots(4,3,'🐚'):strip(shells(4)+' + '+shells(3)),'4 + 3 = 7 shells','Join the shells'],
    take:[dots(7,show?-2:0,'🐚'),'7 − 2 = 5 shells left','Give away 2'],
    compare:[show?pairs('🐚',7,5):strip('Me '+shells(7))+strip('Ada '+shells(5)),'5 pairs. I have 2 more. 7 − 5 = 2.','Match the shells'],
    groups:[bags,'2 + 2 + 2 = 6 shells in all','Fill the bags'],
    share:[(show?'':strip(shells(6)))+bags,'6 shells shared equally. Each friend gets 2.','Share the shells'],
    each:[bags,'Just one bag holds 2 shells.','Show one share']
  }[scene];
  return panel(art+(show?'<p>'+caption+'</p>':'')+tools(button('demo',show?'Show again':label)));
}
