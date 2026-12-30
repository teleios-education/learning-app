import {tray,draggable} from './survey-art.js';
import {tools} from './shape-art.js';
const icons={Ball:'⚽',Car:'🚗',Doll:'🪆',Drum:'🥁',Truck:'🚚',Cup:'☕',Spoon:'🥄',Mango:'🥭',Pear:'🍐',Apple:'🍎',Banana:'🍌',Orange:'🍊',Blue:'🔵',Green:'🟢',Red:'🔴',Book:'📘',Bus:'🚌',Bike:'🚲',Boat:'⛵',Train:'🚂',Plane:'✈️',Van:'🚐',Cat:'🐱',Dog:'🐶',Fish:'🐠',Ada:'👧🏾',Tobi:'👦🏿',Amaka:'👧🏽',Bisi:'👧🏿',Ife:'🧒🏾',Musa:'👦🏾',Rice:'🍚',Corn:'🌽',Yam:'🍠'};
const icon=name=>icons[name]||'';
const token=(i,mark='●')=>'<i class="graph-dot tone-'+i+'">'+mark+'</i>';
export function mixed(counts){
  const order=[];
  for(let n=0;n<Math.max(...counts);n++)counts.forEach((v,i)=>{if(v>n)order.push(i);});
  return order;
}
export function objects(t,marks=[],interactive=false){
  return tray(mixed(t.counts).map((i,j)=>{
    const dots=token(i).repeat(marks[j]||0);
    const inside=icon(t.items[i])+'<span>'+dots+'</span>';
    return interactive?'<button class="mark-object" aria-label="'+t.items[i]+' '+(j+1)+', '+(marks[j]||0)+' dots" data-mark="'+j+'" id="mark-'+j+'" data-basket="'+j+'">'+inside+'</button>':'<div class="mark-object">'+inside+'</div>';
  }));
}
export function chart(t,counts,opts={}){
  const {active=false,vertical=t.vertical,missing=-1,matched=0,large=false,spread=false,mark='●'}=opts;
  const title=opts.title??t.title;
  const key=opts.key??t.key;
  const cells=counts.map((n,i)=>{
    const label=missing===i?'?':'<span>'+icon(t.items[i])+'</span> '+t.items[i];
    const dots=Array.from({length:n},(_,j)=>'<span class="'+(j<matched?'dot-paired':large&&j%2?'dot-large':'')+'">'+token(i,mark)+'</span>').join('');
    const content='<b>'+label+'</b><span class="dot-line">'+dots+'</span>';
    return active?'<button class="plot-cell" id="answer-'+i+'" data-answer="'+i+'" data-basket="'+i+'">'+content+'</button>':'<div class="plot-cell">'+content+'</div>';
  });
  return '<div class="picture-chart">'+(title?'<strong>'+title+'</strong>':'')+'<div class="plot '+(vertical?'upright':'')+(spread?' spaced':'')+'">'+cells.join('')+'</div>'+(key?'<small>'+key+'</small>':'')+'</div>';
}
export function sortView(q,done){
  const {data:t,counts,index}=q.plot;
  const filled=counts.slice();
  if(done)filled[index]++;
  return (done?'':draggable('<strong>'+icon(t.items[index])+' '+t.items[index]+'</strong>'))+chart(t,filled,{active:!done});
}
export function editor(q,values,done){
  const {data:t,kind}=q.edit;
  if(done)return kind==='marks'?objects(t,values):kind==='rebuild'?objects({...t,counts:values}):chart(t,values);
  const check='<button class="quiet" id="picture-check" data-picture="check">Check</button>';
  if(kind==='marks')return objects(t,values,true)+tools('<span class="loose-dot" data-drag-icon="🟣">●</span>'+check);
  const adjusting=t.items.map((item,i)=>'<div class="adjust-row"><b>'+icon(item)+' '+item+'</b>'+
    '<button aria-label="Remove one '+item+'" data-minus="'+i+'" id="minus-'+i+'">−</button><strong>'+values[i]+'</strong><button aria-label="Add one '+item+'" data-plus="'+i+'" id="plus-'+i+'">+</button></div>').join('');
  return q.art+(kind==='rebuild'?objects({...t,counts:values}):chart(t,values))+
    '<div class="adjust-list">'+adjusting+'</div>'+tools(check);
}
export function pictureDemo(scene,shown){
  const toys={items:['Ball','Car'],counts:[3,2]};
  const poll={items:['Mango','Banana','Orange'],counts:[3,2,0],title:'Favourite fruits',key:'● means one child'};
  const all=[1,1,1,1,1];
  switch(scene){
    case 'cover':return [objects(toys,shown?all:[]),shown?'Five toys. Five dots.':'Count the toys first.','Add dots'];
    case 'lines':return [shown?chart(toys,toys.counts):objects(toys,all),'One dot for each toy.','Move dots'];
    case 'spread':return [chart({items:['Ball']},[3],{spread:shown}),shown?'Still three! We only moved them.':'How many dots?','Spread out'];
    case 'extra':return [objects(toys,shown?all:[1,2,1,0,1]),shown?'Every toy has one dot.':'Look at the cars.','Fix the dots'];
    case 'unpack':return [chart(toys,toys.counts)+(shown?objects(toys):''),'The dots tell us what to pack.','Unpack'];
    case 'votes':return [shown?objects(poll):tray(Array(5).fill('🧒🏾')),shown?'Five children. Five choices.':'Choose once each.','Collect votes'];
    case 'title':return [objects(poll)+chart(poll,[0,0,0],{key:''}),'The title is Favourite fruits.'];
    case 'key':return [objects(poll)+chart(poll,shown?[3,0,0]:[0,0,0]),'Each dot stands for one child.','Add mango votes'];
    case 'rows':return [chart(poll,shown?poll.counts:[3,0,0]),shown?'Orange has zero votes.':'Two banana votes to add.','Add banana votes'];
    case 'columns':return [chart(poll,poll.counts,{vertical:shown}),'Mango has one more vote than banana.','Turn the graph'];
    case 'restore':return [chart(poll,poll.counts,{vertical:true})+(shown?objects(poll):''),'3 + 2 = 5 votes','Show votes'];
  }
}

export function storyDemo(scene,shown){
  const shelf={items:['Book'],title:'On the shelf',counts:[4],key:'● means one book'};
  const toys={items:['Car','Ball'],title:'Toy box',counts:[2,1],key:'● means one toy'};
  const books={items:['Ada','Tobi'],title:'Books we read',key:shelf.key};
  const votes={items:['Mango','Pear'],title:'Picnic votes',key:'● means one vote'};
  switch(scene){
    case 'missing':return [objects(shelf)+chart(shelf,[shown?4:3]),shown?'Four books. Four dots.':'One book has no dot.','Add a dot'];
    case 'duplicateDot':return [objects(toys)+chart(toys,[shown?2:3,1]),shown?'Now each car has one dot.':'Which row has an extra dot?','Remove a dot'];
    case 'wrongPlace':return [objects(toys)+chart(toys,shown?[2,1]:[1,2]),'There are three toys in all.','Move the dot'];
    case 'lostLabel':return [objects({...toys,counts:[1,2]})+chart(toys,[1,2],{vertical:true,missing:shown?-1:1}),'One car and two balls.','Add the label'];
    case 'badKey':return [objects(shelf)+chart(shelf,[4],{key:shown?shelf.key:'● means one child'}),'What did we count?','Fix the key'];
    case 'size':return [chart(toys,[2,1],{large:!shown}),'Two car dots. One ball dot.','Make dots equal'];
    case 'allBooks':return [chart(books,[5,3]),shown?'5 + 3 = 8 books':'Count both rows.','Show the total'];
    case 'moreBooks':return [chart(books,[5,3],{matched:shown?3:0}),shown?'5 − 3 = 2 more books':'Match the dots in pairs.','Match dots'];
    case 'fewerBooks':return [chart(books,[5,shown?5:3],{matched:3}),shown?'3 + 2 = 5. They have read the same number.':'Tobi needs two more books.','Add two books'];
    case 'threeBooks':return [chart({...books,items:['Ada','Tobi','Amaka']},[5,3,2]),shown?'5 + 3 + 2 = 10 books':'Count each row once.','Show the total'];
    case 'switchVote':return [chart(votes,shown?[4,4]:[5,3]),shown?'4 + 4 = 8. The same eight friends voted.':'5 + 3 = 8 votes','Switch one vote'];
    case 'newVote':return [chart(votes,shown?[4,5]:[4,4]),shown?'4 + 5 = 9. Pear wins by one vote.':'Eight friends have voted.','Add a vote'];
  }
}
