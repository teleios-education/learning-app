import {button,choices,panel,tools} from './shape-art.js';

const colours=['#ffbe37','#8967ef','#31cbb2','#ff786e'];
const labels=['Triangle','Circle','Long rectangle','Square'];
const layouts={
  pair:[[0,0],[1,0]],tall:[[0,0],[0,1]],four:[[0,0],[1,0],[0,1],[1,1]],
  diagonal:[[0,0,0],[0,0,2]],other:[[0,0,1],[0,0,3]],halves:[[0,0,0],[0,0,2]],
};
const clips=['0 0,100% 0,0 100%','0 0,100% 0,100% 100%','100% 0,100% 100%,0 100%','0 0,100% 100%,0 100%'];
const triangle=name=>['diagonal','other'].includes(name);
const angle=(name,i)=>layouts[name][i][2]||0;
export function fits(name,turn,slot){
  return layouts[name][slot][2]===undefined||turn%4===angle(name,slot);
}
function tile(name,turn,index){
  const d=triangle(name)?'M0 0H100L0 100Z':name==='halves'?'M50 0A50 50 0 0 0 50 100Z':'M0 0H100V100H0Z';
  return '<svg class="play-toy" aria-hidden="true" viewBox="0 0 100 100"><path d="'+d+'" transform="rotate('+turn*90+' 50 50)" stroke="#44346a" stroke-width="2.6" fill="'+(colours[index]||'#fafaff')+'" '+(index===undefined?'stroke-dasharray="5 4"':'')+'/></svg>';
}
function puzzle(name,placed,apart=false,highlight=false,turn=false){
  const w=name==='pair'||name==='four'?2:1,h=name==='tall'||name==='four'?2:1;
  const slots=layouts[name].map(([x,y,a],i)=>{
    const filled=placed[i]!==undefined;
    const mask=triangle(name)?'polygon('+clips[a]+')':name==='halves'?'inset(0 '+(i?'0 0 50%':'50% 0 0')+')':'none';
    const dx=w===2?x:i;
    const shiftX=apart&&name!=='tall'?(dx?14:-14):0;
    const shiftY=turn?(i?14:-14):apart&&name==='tall'?(y?14:-14):0;
    const style='left:'+x*100/w+'%;top:'+y*100/h+'%;width:'+100/w+'%;height:'+100/h+'%;transform:translate('+shiftX+'%,'+shiftY+'%)'+(turn?' scale(.54)':'')+';clip-path:'+(turn&&!i?'none':mask);
    const art=tile(name,(a||0)+(turn&&!i?1:0),placed[i]);
    return filled?'<span style="'+style+'">'+art+'</span>':'<button aria-label="Space '+(i+1)+'" style="'+style+'" data-basket="'+i+'">'+art+'</button>';
  }).join('');
  return '<div class="lab-puzzle" style="aspect-ratio:'+w+'/'+h+';width:min(78%, '+(w/h>=2?310:w<h?98:174)+'px);'+(highlight?'outline:5px solid #222053':'')+'">'+slots+'</div>';
}
const full=name=>layouts[name].map((_,i)=>i);
function demo(scene,phase=0){
  const name=['turn','split'].includes(scene)?'diagonal':scene;
  const text={split:'Pull apart',turn:phase?'Slide':'Turn',pair:'Slide',four:'Show the outside',halves:'Join'}[scene];
  const end=phase===(scene==='turn'?2:1);
  const apart=scene==='split'?end:scene!=='four'&&!end;
  if(scene==='four'&&phase===2){
    const triangles=colours.map((fill,i)=>'<path d="M0 0H120L60 60Z" transform="rotate('+90*i+' 60 60)" fill="'+fill+'" stroke="#332464" stroke-width="2"/>').join('');
    return panel('<div class="lab-puzzle" style="width:70%"><svg viewBox="0 0 120 120">'+triangles+'</svg></div>Four triangles can make a square too!'+tools('<button class="quiet" data-phase="0">Show again</button>'));
  }
  if(scene==='four'&&phase===1)return panel(puzzle(name,full(name),false,true)+tools('<button class="quiet" data-phase="2">Try four triangles</button>'));
  return panel(puzzle(name,full(name),apart,false,scene==='turn'&&!phase)+
    tools('<button class="quiet" data-phase="'+(end?0:phase+1)+'">'+(end?'Show again':text)+'</button>'));
}
export function createShapeBuilder({state,lesson,activity,task,error,report,finishRound}){
  let selected,placed,angles,name;
  function reset(){
    const t=task();
    name=t.layout;selected=0;placed=[];
    angles=t.turns?.map((q,i)=>(angle(name,i)+q)%4);
  }
  function board(){
    const t=task();
    if(t.kind==='predict')return panel(puzzle(t.pieces,full(t.pieces),true)+(state.roundDone?'':choices(labels)));
    const art=puzzle(name,placed,t.split&&state.roundDone);
    if(state.roundDone)return panel(art);
    if(selected===-1)return panel(art+'Look for the line where the pieces meet.'+tools(button('lab-split','Pull apart')));
    const tray=angles.map((a,i)=>placed.includes(i)?'':'<button aria-label="Piece '+(i+1)+'" aria-pressed="'+(selected===i)+'" id="piece-'+i+'" data-drag-icon="◆" data-piece="'+i+'">'+tile(name,a,i)+'</button>').join('');
    return panel(art+'Drag a piece into a space. Or tap a piece, then tap its space.'+tools(tray)+
      (layouts[name][0][2]===undefined?'':tools(button('lab-turn','Turn')+(triangle(name)&&!placed.length?button('lab-flip','Change the line'):''))));
  }
  function place(i,j){
    if(state.roundDone||placed.includes(i)||placed[j]!==undefined)return;
    selected=i;
    if(!fits(name,angles[i],j))return error('Try another space or tap Turn. Match the straight sides.','piece-'+i);
    placed[j]=i;
    selected=angles.findIndex((_,k)=>!placed.includes(k));
    if(selected!==-1)return report('It fits! Now place another piece.','piece-'+selected);
    if(task().split)return report('You made a rectangle! Tap Pull apart.','instruction');
    finishRound(name==='halves'?'Two half circles make a circle!':'You made a square. All four sides are equal!');
  }
  function handle(b){
    const {piece,basket,action,phase}=b.dataset;
    if(phase!==undefined){
      activity.querySelector('.shape-lab').outerHTML=demo(lesson().teaching[state.round].scene,Number(phase));
      activity.querySelector('[data-phase]').focus({preventScroll:true});
      return;
    }
    if(piece!==undefined)selected=Number(piece);
    if(basket!==undefined)return place(selected,Number(basket));
    if(action==='lab-split')return finishRound('There are your two squares again!');
    if(action==='lab-turn')angles[selected]=(angles[selected]+1)%4;
    if(action==='lab-flip')name=name==='other'?'diagonal':'other';
    report('Find the space that fits the highlighted piece.','piece-'+selected);
  }
  function answer(i){
    if(labels[i]!==task().answer)return error('Imagine the straight sides touching. Look around the outside.','answer-'+i);
    finishRound(task().answer==='Circle'?'The curves make a circle.':'Two squares side by side make a long rectangle.');
  }
  return {reset,teachingArt:scene=>demo(scene),board,answer,handle,prompt:()=>task().prompt,
    hint:()=>report(task().pieces?'Imagine pushing the pieces together. Look at the outside.':triangle(name)?'Turn a triangle until its long side follows the sloping line.':'Match the straight sides. Leave no gaps.','hint'),
    drop:(source,target)=>place(Number(source.piece),Number(target))};
}
