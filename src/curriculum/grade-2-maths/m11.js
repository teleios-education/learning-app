import { arrange, circle, compareMeasures, covers, explainUnits, overlay, patch, ruler, station, tile, tool, triangle, unitFor } from './measurement.js';

const lay = (name, length, sizes, units) => station('lay', { name,length,sizes,units });
const spans = ['small hand span','large hand span'];
const roomTape = length => station('ruler', { length, direction:'horizontal', offset:1, unit:'m' });
const smallLength = subject => unitFor(subject,'cm',['m','cm'],'Use centimetres for short objects you can hold.');
const roomLength = subject => unitFor(subject,'m',['cm','m'],'Metres are useful for longer distances, such as across a room.');
const lengthSign = (a,b,answer) => compareMeasures(a,b,answer,'Compare the lengths in the same unit. One metre is 100 centimetres.');
const bridges = (a,b,c, reverse = false) => arrange([['Blue bridge',a,'🌉'],['Green bridge',b,'🌉'],['Gold bridge',c,'🌉']],
  'cm','bridges', reverse ? 'tallest to shortest' : 'shortest to tallest', reverse);
const double = n => tool(`One bridge is ${n} cm tall. What is twice that height?`, `${2*n} cm`,
  [`${n+2} cm`, `${2*n} cm`, `${n} cm`], 'Twice means two times the same height.');
const half = n => tool(`One bridge is ${n} cm tall. What is half that height?`, `${n/2} cm`,
  [`${n} cm`, `${n*2} cm`, `${n/2} cm`], 'Half means one of two equal parts.');
const equalArea = explainUnits('Two shapes are different lengths and both cover ten squares. How do you know their areas are equal?',
  'They cover the same number of equally sized squares.', 'Any shapes with different lengths must have different areas.');
const sameTiles = explainUnits('Why should two people use the same size tile to compare floors?',
  'A large tile covers more than one small tile, so the counts only compare fairly with equal tiles.',
  'A tile covers the same area even if its sides are longer.');

export const m11 = [
  {
    id:'G2-M11-L01', unitId:'M11', short:'Measure with hands, arms and steps', title:'Whose Hand Span?', type:'math-practice',
    art:['✋','📏','👣'],
    intro:'Measure the same table with different hand spans. Then measure a path with small and large steps.',
    model:'Lay each hand span right after the last, with no gaps. A small hand span covers less space than a large one. It takes more small hand spans to reach the same end.',
    guided:[lay('table',12,[2,3],spans), lay('runner mat',12,[3,4],['short arm strip','long arm strip']),
      lay('garden path',12,[2,4],['small step','large step'])],
    check:[lay('bench',20,[4,5],spans), explainUnits('Why did the two counts differ?',
      'The hand spans had different sizes. The bench stayed the same length.', 'The bench changed length between measurements.'),
      explainUnits('Why would two people use the same centimetre ruler?', 'Each centimetre is the same length on both rulers.', 'Every hand span is exactly one centimetre.')],
    retry:[lay('shelf',18,[3,6],spans), explainUnits('Why did the small hand span give the larger count?',
      'Each small hand span covered less of the same shelf.', 'A larger hand span needs more spaces to reach the end.'),
      explainUnits('What makes the two ruler measurements fair to compare?', 'Both rulers measure in the same-sized centimetres.', 'The people must have the same size hands.')],
  },
  {
    id:'G2-M11-L02', unitId:'M11', short:'Choose metres or centimetres', title:'Ribbon and Room Survey', type:'math-practice',
    art:['🎀','📏','🏠'],
    intro:'Choose a unit for each object. Line up a ruler and read horizontal, upright and slanting strips.',
    model:'Choose metres for a room and centimetres for a pencil. Put the zero mark at one end. Find the centimetre mark closest to the other end.',
    guided:[smallLength('a pencil'), roomLength('the width of a room'),
      tool('A pencil fits in your hand. Which is a sensible estimate for its length?', '15 cm',['3 m','15 cm','1 cm'],'Compare it with a ruler or the width of your hand.'),
      ruler(12,'horizontal'), roomTape(4.2), ruler(11.25,'vertical',-2), ruler(15.7,'slanted',1)],
    check:[roomLength('the length of a living room'), smallLength('a short crayon'), roomTape(5.3), ruler(13.2,'vertical'), ruler(14.3,'slanted',-2),
      explainUnits('Why start at the zero mark?', 'The numbered distance starts at zero.', 'The edge of every ruler is always its zero mark.')],
    retry:[roomLength('the width of a hall'), smallLength('a paintbrush'), roomTape(3.2), ruler(10.7,'vertical',-2), ruler(16.2,'slanted'),
      explainUnits('What should touch the start of the strip?', 'The ruler’s zero mark.', 'The ruler’s first numbered mark after zero.')],
  },
  {
    id:'G2-M11-L03', unitId:'M11', short:'Compare lengths and heights', title:'Bridge Heights', type:'math-practice',
    art:['🌉','📏','🚗'],
    intro:'Put the bridges in height order so each toy car can find a bridge.',
    model:'A bridge that is 20 cm high is twice the height of a 10 cm bridge. The 10 cm bridge is half as high. One metre and 100 centimetres name the same length.',
    guided:[bridges(20,10,15), lengthSign('10 cm','20 cm','<'), double(10), half(20), lengthSign('1 m','100 cm','=')],
    check:[bridges(18,9,12), lengthSign('9 cm','18 cm','<'), lengthSign('100 cm','1 m','='), double(9), half(18)],
    retry:[bridges(12,6,8,true), lengthSign('12 cm','6 cm','>'), lengthSign('1 m','90 cm','>'), double(6), half(12)],
  },
  {
    id:'G2-M11-L04', unitId:'M11', short:'Compare how much space shapes cover', title:'Cover the Garden', type:'math-practice',
    art:['🌱','🟨','🔺'],
    intro:'Compare garden shapes by laying them over each other. Find the patches that cover the most or least space.',
    model:'Area means the space a shape covers. A wide, short patch can cover as much space as a long, thin patch. Compare shapes on the same grid.',
    guided:[overlay(covers(5,2,'Long bed'),covers(2,5,'Tall bed'),2), overlay(covers(2,2,'Square'),covers(4,2),1),
      overlay(circle(3,'Blue circle'),circle(4,'Gold circle'),1), overlay(triangle(4,3,'Blue triangle'),triangle(4,2,'Gold triangle'),0)],
    check:[overlay(covers(5,2),covers(4,3,'Wide bed'),1), overlay(circle(4,'Blue circle'),circle(3,'Gold circle'),0),
      overlay(triangle(3,3,'Blue triangle'),triangle(4,4,'Gold triangle'),1),
      overlay(patch(['110','111','010']),covers(2,3,'Small mat'),2),
      arrange([['Rectangle',12,'▭'],['Square',9,'◼'],['Patch',6,'◩']],'squares','patches','smallest area to largest area'), equalArea],
    retry:[overlay(covers(4,2),covers(3,3,'Square bed'),1), overlay(circle(2,'Blue circle'),circle(3,'Gold circle'),1),
      overlay(triangle(4,4,'Blue triangle'),triangle(4,3,'Gold triangle'),0),
      overlay(patch(['110','111','011']),covers(2,4,'Small mat'),1),
      arrange([['Rectangle',8,'▭'],['Square',9,'◼'],['Patch',7,'◩']],'squares','patches','smallest area to largest area'), equalArea],
  },
  {
    id:'G2-M11-L05', unitId:'M11', short:'Count equal square tiles', title:'Tile the Floor', type:'math-practice',
    art:['🟩','🏠','📐'],
    intro:'Make a tiled floor for the toys. Use one tile per space, then compare the floor plans.',
    model:'A square that is 1 cm on each side covers one square centimetre. Cover every floor space once, with no gaps or overlaps. A 3 by 4 floor takes 12 equal square tiles.',
    guided:[tile(['1111','1111','1111']), sameTiles, tile(['11','11','11'],'square units')],
    check:[tile(['11111','11111']), tile(['0110','1111','0111','0010']), equalArea, sameTiles],
    retry:[tile(['1111','1111']), tile(['0110','1111','0110']), sameTiles],
  },
];
