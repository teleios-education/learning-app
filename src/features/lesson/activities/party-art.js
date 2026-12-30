import {teachingPanel} from './survey-art.js';
import {strip,marks} from './model-art.js';
import {chart} from './picture-art.js';
import {clock,cake} from './picnic-art.js';
import {robotMap,followCommand} from './route-boards.js';

export const start={x:2,y:2,facing:0};
export const destination=(turn,steps)=>({x:2+turn*steps,y:2});
export const map=(robot,turn,steps)=>robotMap({robot,goal:destination(turn,steps)});
export const rows=(n,width)=>Array.from({length:n},()=>strip(marks('🪑',width))).join('');
export const votes=(a,b)=>chart({title:'Party snacks',key:'● means one vote',items:['Pear','Mango']},[a,b]);
export const shapes={circle:'🔵',square:'🟨',triangle:'🔺'};
export const pattern=(a,b,end)=>strip([a,b,a,b,end].map(k=>'<span class="party-shape" aria-label="'+(k||'missing')+'">'+(shapes[k]||'?')+'</span>').join(''));
export function guests(tens,ones){
  const group='<div class="party-ten">'+'<span>🙂</span>'.repeat(10)+'</div>';
  return '<div class="party-guests">'+group.repeat(tens)+marks('🙂',ones)+(tens+ones?'':'Who is coming?')+'</div>';
}
export function balloons(a,b,done){
  return strip(marks('🎈',a)+marks(done?'🎈':'○',b-a))+'<strong>'+a+' + '+(done?b-a:'?')+' = '+b+'</strong>';
}
export function partyDemo(scene,shown=false){
  const views={
    guests:[guests(1,shown?2:0),shown?'10 + 2 = 12 friends.':'Count 5 on top and 5 below.','Invite 2 more'],
    chairs:[rows(2,3)+(shown?strip('🪑') : ''),shown?'6 + 1 = 7. We need one more chair.':'3 + 3 = 6 chairs.','Invite a friend'],
    votes:[votes(4,2),shown?'Only dots count. Pears got 2 more votes. 4 − 2 = 2.':'Which fruit got more votes?','Compare the votes'],
    flags:[strip('🚩 ₦5　🚩 ₦5')+strip('Paid ₦15'),shown?'₦10 for the flags and ₦5 back make ₦15.':'₦5 + ₦5 = ₦10','Check the change'],
    pattern:[pattern('circle','triangle',shown?'circle':null),shown?'Circle starts the pair again.':'Look at the first two shapes.','Hang the next flag'],
    route:[map(shown?followCommand({...start,facing:1},{move:'forward',steps:1}):start,1,1),shown?'One quarter turn right. One step forward.':'Follow the arrow to the parcel.','Turn and move'],
    time:[clock(2,shown),shown?'Half past 2. The long hand points to 6.':'2 o’clock. The long hand points to 12.','Move half an hour'],
    cake:[cake(shown?4:2,false,false,0),shown?'4 equal parts. The green piece is a quarter.':'2 equal parts. The green piece is a half.','Cut both halves'],
    missing:[balloons(4,6,shown),shown?'We needed 2 more. 4 + 2 = 6.':'One balloon for each space.','Fill the spaces']
  };
  return teachingPanel(views[scene],shown);
}
