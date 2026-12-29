export const panel=html=>'<div class="fm-panel ng-coins">'+html+'</div>';
export const actions=html=>'<div class="fm-actions">'+html+'</div>';
export const button=(action,label)=>`<button class="quiet" data-action="${action}">${label}</button>`;
export const pick=(i,label,icon='')=>`<button class="quiet" id="answer-${i}" data-answer="${i}" ${icon?'data-drag-icon="'+icon+'"':''}>${label}</button>`;
export const token=v=>'<span class="ng-token">'+v+'</span>';
export const wallet=(values,name='')=>`<div class="ng-wallet">${name?'<b>'+name+'</b>':''}<div>${values.map(token).join('')}</div></div>`;
export function line(low,high,count){
  return '<div class="kobo-jumps">'+low+Array.from({length:high-low},(_,i)=>
    '<span class="'+(i<count?'counted':'')+'">→</span>'+(low+i+1)).join('')+'</div>';
}
