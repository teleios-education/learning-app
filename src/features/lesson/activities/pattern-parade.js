const places=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth'];
const extras={red:'🔴',blue:'🔵',diamond:'◆',heart:'♥'};
const wrap=body=>'<section class="parade-studio">'+body+'</section>';
const repeat=(group,length=group.length*2)=>Array.from({length},(_,i)=>group[i%group.length]);
const flag=from=>'<strong class="parade-start '+from+'">'+(from==='right'?'← Start 🏁':'🏁 Start →')+'</strong>';

export function createPatternParade({ state, task, report, error, finishRound, visuals }) {
  const icon=p=>extras[p]??visuals.shapeTiles[p]??visuals.toys[p].icon;
  const label=p=>visuals.toys[p]?.label??p;
  const building=()=>!!task().size;
  const missedBuild=new Set();
  let pieces,phase,repair,position;

  function reset() {
    const {size,kind,group,options,from}=task();
    if (state.stage==='guided') missedBuild.clear();
    repair=-1;
    position=kind==='position'?(from==='right'?7:2):kind==='hidden'?4:3;
    if (building()) {
      // Only a position was missed. Give a fresh banner without repeating construction.
      const justPosition=state.alternate&&!missedBuild.has(kind);
      phase=justPosition?(kind==='shapes'?'describe':'find'):'build';
      pieces=justPosition?repeat(options.slice(0,size)):[];
    } else {
      pieces=repeat(group,kind==='position'?10:6);
      phase=kind==='position'?'find':'hidden';
    }
  }

  function prompt() {
    const {size,from='left'}=task();
    if (phase==='describe') return 'Count from the left. Choose the fourth shape to finish the sentence.';
    if (phase==='hidden') return 'Which colour is hiding in fifth place? Tap a bead or drag it to the gap.';
    if (phase==='find') return 'Start at the flag on the '+from+'. Tap the '+(building()?'fourth picture':'third toy')+'.';
    if (repair>=0) return 'Fix the empty space. Which picture goes here?';
    if (pieces.length===size*2) return 'Do the two groups match? Tap “Check the pattern”.';
    if (pieces.length>=size) return 'Make the same group again. Put the pictures in the same order.';
    if (size===2) return 'Choose 2 different objects for your group. Tap or drag each one to the banner.';
    return 'Choose 3 shapes for your group. Use at least 2 different shapes.';
  }

  function tile(p) {
    return '<span class="parade-icon tile-'+p+'" role="img" aria-label="'+label(p)+'">'+icon(p)+'</span>';
  }
  function strip(items,{size,active=-1,mark=-1,numbered=false,select=false}={}) {
    const cells=items.map((p,i)=>{
      const tag=select?'button':'span';
      const attrs=select?'type="button" id="flag-'+i+'" data-flag="'+i+'"':'';
      const target=i===active?'data-basket="parade"':'';
      const value=p?tile(p):i===active?'?':'·';
      return '<'+tag+' '+attrs+' '+target+' class="parade-flag '+(mark===i?'marked':'')+'">'+value+
        (numbered?'<small>'+(i+1)+(['st','nd','rd'][i]||'th')+'</small>':'')+'</'+tag+'>';
    });
    const blocks=size?[cells.slice(0,size),cells.slice(size)]:[cells];
    return '<div class="parade-banner '+(items.length===10?'long':'')+'">'+blocks.map(block=>
      '<div class="parade-part">'+block.join('')+'</div>').join('')+'</div>';
  }

  function teachingArt(scene) {
    if (scene==='beads') return wrap(strip(repeat(['red','blue','blue']),{size:3})+'<strong>Red, blue, blue · Red, blue, blue</strong>');
    if (scene==='shapes') return wrap(flag('left')+strip(repeat(['triangle','triangle','square']),{size:3,mark:3,numbered:true})+'<strong>4th · triangle</strong>');
    if (scene==='repair') return wrap(strip(['bear','kite','bear','bear'],{size:2,mark:3})+'<strong>↓ Change the last bear</strong>'+strip(['bear','kite','bear','kite'],{size:2,mark:3}));
    if (scene==='places') {
      const row=repeat(['bear','kite','car'],10);
      return wrap(flag('left')+strip(row,{mark:2,numbered:true})+flag('right')+strip(row,{mark:7})+'<strong>3rd from the right · 🪁</strong>');
    }
    const beads=repeat(['blue','red','red']);
    return wrap(flag('left')+strip(beads.map((p,i)=>i===4?null:p),{size:3,active:4,numbered:true})+
      '<strong>↓ The fifth bead is red.</strong>'+strip(beads,{size:3,mark:4}));
  }

  function board() {
    const {from='left',size,options=['red','blue']}=task();
    const done=state.roundDone;
    const choosing=phase==='find';
    const full=building()&&pieces.length===size*2&&repair<0;
    const rows=building()?Array.from({length:size*2},(_,i)=>pieces[i]):pieces.slice();
    if (phase==='hidden'&&!done) rows[position]=null;
    const target=phase==='hidden'?position:repair>=0?repair:pieces.length;
    let html=flag(from)+strip(rows,{size:size??(phase==='hidden'?3:undefined),
      active:done||choosing?-1:target,mark:done?position:-1,select:choosing&&!done});
    if (done||choosing) return wrap(html);
    if (phase==='describe') html+='<strong>The fourth shape is a <span class="parade-blank" data-basket="parade">?</span></strong>';
    if (!full||phase==='describe') html+='<div class="parade-tray">'+options.map(p=>
      '<button class="quiet" id="parade-'+p+'" data-parade-piece="'+p+'" data-drag-icon="'+icon(p)+'">'+tile(p)+'<small>'+label(p)+'</small></button>').join('')+'</div>';
    if (phase==='build'&&repair<0) {
      if (phase==='describe') html+='<strong>The fourth shape is a <span class="parade-blank" data-basket="parade">?</span></strong>';
    if (!full||phase==='describe') html+='<small>Tap a picture or drag it to the question mark.</small>';
      html+='<div class="mini-actions"><button class="quiet" id="undo-parade" data-action="undo-parade" '+(pieces.length?'':'disabled')+'>Undo</button>'+
        (full?'<button class="primary" id="check-parade" data-action="check-parade">Check the pattern</button>':'')+'</div>';
    }
    return wrap(html);
  }

  function miss(text,id) {
    if (state.stage==='check' && phase==='build') missedBuild.add(task().kind);
    error(text,id);
  }
  function check() {
    const {size}=task();
    if (phase!=='build'||pieces.length!==size*2) return;
    const first=pieces.slice(0,size);
    const wrong=first.findIndex((p,i)=>p!==pieces[i+size]);
    if (wrong>=0) {
      repair=size+wrong;
      pieces[repair]=null;
      return miss('Look at the '+places[wrong]+' picture in the first box. Put the same picture in the second box.','instruction');
    }
    repair=-1;
    phase=task().kind==='shapes'?'describe':'find';
    report('Your groups match!','instruction');
  }
  function put(piece) {
    const {size,options=['red','blue']}=task();
    if (state.roundDone||!options.includes(piece)||phase==='find') return;
    if (phase==='describe') {
      if (piece!==pieces[position]) return miss('Count the shapes from the flag. The fourth shape starts the second box.','instruction');
      return finishRound('The fourth shape is a '+label(piece)+'!');
    }
    if (phase==='hidden') {
      if (piece!==pieces[position]) return miss('Find the second bead in the first box. The next box follows the same order.','instruction');
      return finishRound('The fifth bead is '+piece+'. It is second in the next group.');
    }
    if (repair>=0) {
      pieces[repair]=piece;
      return check();
    }
    if (pieces.length>=size*2) return;
    if (pieces.length===size-1&&pieces.every(p=>p===piece)) return miss('Try a different picture to finish your first group.','instruction');
    pieces.push(piece);
    report('',pieces.length===size*2?'check-parade':'parade-'+piece);
  }
  function handle({dataset:d}) {
    if (state.roundDone) return;
    if (d.paradePiece) return put(d.paradePiece);
    if (d.flag!==undefined && phase==='find') {
      const from=task().from??'left';
      const place=building()?'fourth':'third';
      if (Number(d.flag)!==position) return miss('Count from the '+from+'. Say first, second, third'+(building()?', fourth':'')+'.','instruction');
      return finishRound('The '+place+' picture from the '+from+' is the '+label(pieces[position])+'.');
    }
    if (d.action==='check-parade') return check();
    if (d.action==='undo-parade'&&phase==='build'&&repair<0) {
      pieces.pop();
      report('','instruction');
    }
  }
  function drop(source,target) {
    if (target==='parade') put(source.paradePiece);
  }
  function hint() {
    if (phase==='describe') return report('Say first, second, third, fourth. Which shape starts the second box?','hint');
    if (phase==='find') return report('The picture by the flag is first. Count one picture at a time.','hint');
    if (phase==='hidden') return report('The fourth bead starts the group again. Which colour comes next?','hint');
    report(pieces.length<task().size?'Choose two different pictures for the first box.':
      'Say the pictures in the first box out loud. Say them again as you fill the second box.','hint');
  }
  return {reset,teachingArt,prompt,board,handle,drop,hint};
}
