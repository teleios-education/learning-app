import { circle, covers, patch, triangle } from './measurement.js';

const ask = (prompt, answer, hint, options) => ({ prompt, answer, hint, options });
const drawing = (question, kind, picture) => ({ ...question, measurePicture: { kind, picture } });
const unit = (object, answer, options, hint) => ask(`Which unit would you use for ${object}?`, answer,hint,options);
const explain = (unitName, object) => ask(`Two people use different-sized ${unitName} to measure the same ${object}. Why could the counts be different?`,
  'The smaller unit takes more repeats.', 'The endpoints stay the same. Think about the size of one unit.',
  ['The object gets shorter when you use a smaller unit.', 'The smaller unit takes more repeats.']);
const nearestLength = (length, direction, followUp) => ({
  ...drawing(ask('Measure the strip to the nearest centimetre. Read the ruler from zero.', Math.round(length),
    'Find the centimetre mark closest to the far end of the strip.'), 'ruler', { length,direction }),
  followUp,
});
const comparison = (left,right,sign,hint) => ask(`Which sign belongs in the box? ${left} □ ${right}`,sign,hint,['<','=','>']);
const lengthCompare = (a,b,sign,double) => ({
  ...comparison(a,b,sign,'Compare both lengths in the same unit. One metre is 100 centimetres.'),
  followUp: double ? ask(`What is twice ${double} cm?`, `${2*double} cm`, 'Add the same height again.',
    [`${double} cm`, `${2*double} cm`, `${double+2} cm`]) : undefined,
});
const surface = (shapes, answer) => drawing(ask('Which shape covers more area?', answer,
  'Look at the whole surface the shape covers, including how wide it is.', [...shapes.map(shape => shape.name), 'Same area']), 'garden', shapes);
const tiles = (rows, amount) => drawing(ask('Each grid square is 1 cm by 1 cm. How many square centimetres are shaded?',
  amount, 'Count the shaded squares, checking each row once.'), 'garden', [patch(rows,'Floor')]);
const order = (things, measures, units) => ask(
  `The ${things} measure ${measures.join(', ')} ${units}. Write those numbers from smallest to biggest, separated by commas.`,
  [...measures].sort((a,b) => a-b).join(','), `Compare the amounts in the same ${units} unit.`);
const reading = (kind,start,step,divisions,value,units) => drawing(
  ask(`Read the ${kind}. What is the nearest marked value in ${units}?`, start + Math.round((value-start)/step)*step,
    'Look at the marks on either side of the indicator. Choose the closer value.'),
  'scale', { kind,start,step,divisions,reading:value,unit:units },
);
const weighing = (start,step,divisions,value,object,answer) => ({
  ...reading('scale',start,step,divisions,value,'g'),
  followUp: unit(object,answer,['kg','g'],'Grams suit light objects. Kilograms suit heavier items.'),
});

export const measurementReview = {
  id:'G2-Q06', units:['M11','M12'], title:'Review measuring and comparing',
  slots:[
    [explain('hand spans','table'), explain('steps','garden path'), explain('arm lengths','bench')],
    [nearestLength(14.2,'slanted',unit('a pencil','cm',['m','cm'],'A pencil is short enough for centimetres.')),
      nearestLength(11.8,'vertical',unit('the width of a room','m',['cm','m'],'A room is several metres wide.')),
      nearestLength(16.1,'horizontal',unit('a shelf on a bookcase','cm',['m','cm'],'Use centimetres to give a precise measurement of a short length.'))],
    [lengthCompare('9 cm','18 cm','<',9), lengthCompare('100 cm','1 m','='),
      lengthCompare('16 cm','8 cm','>',8)],
    [surface([covers(4,3,'Wide bed'),covers(5,2,'Long bed')],'Wide bed'),
      surface([circle(4,'Blue circle'),circle(3,'Gold circle')],'Blue circle'),
      surface([triangle(4,3,'Blue triangle'),triangle(3,4,'Gold triangle')],'Same area')],
    [tiles(['11111','11111'],10), tiles(['0110','1111','0111','0010'],10), tiles(['1110','1111','1100'],9)],
    [order('fruit weights',[80,120,100],'g'), order('parcel weights',[110,75,95],'g'), order('toy weights',[150,70,120],'g')],
    [weighing(125,5,6,146,'a bag of potatoes','kg'), weighing(75,5,6,92,'an apple','g'),
      weighing(100,10,5,128,'a sack of rice','kg')],
    [order('three vessels',[4,2,3],'cups'), order('three buckets',[5,3,7],'cups'), order('three jars',[6,5,2],'cups')],
    [comparison('750 ml','1 l','<','One litre equals 1,000 millilitres.'), reading('jug',0,50,5,204,'ml'),
      comparison('1 l','1,000 ml','=','A thousand millilitres is exactly one litre.')],
    [reading('thermometer',10,5,5,21,'°C'), reading('thermometer',15,5,5,29,'°C'), reading('thermometer',15,1,6,18,'°C')],
  ],
};
