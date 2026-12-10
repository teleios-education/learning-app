import { as, pick, written } from './practice.js';

export const station = (kind, data) => as('measurement-station', { kind, ...data });
export const ruler = (length, direction, offset = 2) => station('ruler', { length, direction, offset, unit:'cm' });
export const tool = (prompt, answer, options, hint) => pick(prompt, '', answer, options, hint);
export const unitFor = (subject, answer, options, hint) => tool(`Which unit would you use to measure ${subject}?`, answer, options, hint);
export const names = entries => entries.map(([name,value,icon]) => ({ name,value,icon }));
export const arrange = (entries, unit, objects, direction, reverse = false) => station('arrange', {
  items:names(entries), unit, objects, direction, reverse,
});
export const compareMeasures = (left, right, answer, hint) =>
  pick('Compare the measurements. Tap the sign that belongs in the box.', `${left} □ ${right}`, answer, ['<','=','>'], hint);
export const covers = (width,height,name = 'Rectangle') => ({ type:'rectangle', width,height,name, description:`${width} squares wide and ${height} squares high` });
export const circle = (width,name) => ({ type:'circle', width,name, description:`circle ${width} squares wide at its widest point` });
export const triangle = (width,height,name) => ({ type:'triangle', width,height,name, description:`triangle ${width} squares wide and ${height} squares high` });
export const patch = (rows,name = 'Patch') => ({ type:'patch', rows,name, description:rows.map(row => [...row].filter(n => n === '1').length).join(', ') + ' covered squares in each row' });
export const overlay = (first,second,correct) => station('garden', { shapes:[first,second], names:[first.name,second.name], correct });
export const tile = (rows,unit = 'cm²') => station('tiles', { rows,unit });
export const instrument = (kind,start,step,divisions,reading,unit,setup) => station('instrument', { instrument:kind, start,step,divisions,reading,unit,...setup });
export const explainUnits = (what, answer, wrong) => tool(what, answer, [wrong,answer], 'Think about what stayed the same and what changed.');
export const record = (prompt, answer, hint) => written(prompt, '', answer, hint);
