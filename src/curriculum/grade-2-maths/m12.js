import { arrange, compareMeasures, explainUnits, instrument, names, record, station, tool, unitFor } from './measurement.js';

const balance = (items,correct) => station('balance', { items:names(items),correct });
const fruit = (a,b) => [['Orange',a,'🍊'],['Stone',b,'🪨']];
const bags = (a,b) => [['Small bag',a,'🛍️'],['Large bag',b,'🎒']];
const readingOrder = (a,b,c,unit = 'g') => arrange([['Orange',a,'🍊'],['Apple',b,'🍎'],['Pear',c,'🍐']],
  unit,'objects','lightest to heaviest');
const weightComparison = (a,b,answer) => compareMeasures(a,b,answer,'Compare the readings in the same unit. A bigger number means a heavier object.');
const capacityComparison = (a,b,answer) => compareMeasures(a,b,answer,'One litre equals 1,000 millilitres. Use the same unit before comparing.');
const useGrams = subject => unitFor(subject,'g',['kg','g'],'Use grams to measure small, light things.');
const useKilograms = subject => unitFor(subject,'kg',['g','kg'],'Use kilograms for heavier bags or people.');
const useMillilitres = subject => unitFor(subject,'ml',['l','ml'],'Millilitres are useful for small amounts of liquid.');
const useLitres = subject => unitFor(subject,'l',['ml','l'],'Litres are useful for larger amounts of liquid.');
const scale = (start,step,divisions,reading,unit = 'g') => instrument('scale', start,step,divisions,reading,unit,{zero:true});
const jug = (division,reading,movement) => instrument('jug',0,division,5,reading,'ml',{movement});
const temperature = (start,step,reading,movement) => instrument('thermometer',start,step,5,reading,'°C',{movement});
const capacity = (a,b,c) => station('cups', {
  vessels:[
    { name:'Tall jar', icon:'🫙', value:a, width:48, height:118 },
    { name:'Wide tub', icon:'🥣', value:b, width:82, height:62 },
    { name:'Tin', icon:'🥫', value:c, width:63, height:87 },
  ], unit:'cups', objects:'containers', direction:'least to most capacity',
});
const cupTool = tool('Which tool will give you an equal measure each time you fill the containers?', 'One cup',
  ['A ruler','A different bucket each time','One cup'], 'Use one cup and fill it to the same level each time.');
const capacityReason = explainUnits('Why can a short, wide tub hold more than a tall jar?',
  'Capacity depends on the space inside, including the width.', 'The taller container always holds more.');
const thermometerTool = tool('Which tool measures the temperature of the air?', 'Thermometer',
  ['Thermometer','Kitchen scale','Measuring jug'], 'A thermometer shows how warm or cold something is.');
const celsius = unitFor('the temperature of a room','°C',['kg','ml','°C'],'Use degrees Celsius for these temperatures.');
const roomEstimate = tool('Which is a sensible estimate for a cool room?', '18 °C',['18 °C','40 °C','2 °C'],
  'A cool room is a little below 20 °C. 40 °C is a hot day and 2 °C is close to fridge temperature.');
const warmer = (a,b) => tool(`Which temperature is warmer, ${a} °C or ${b} °C?`, `${Math.max(a,b)} °C`, [`${a} °C`,`${b} °C`],
  'The higher number of degrees Celsius is warmer.');
const liquids = (a,b,c,reverse = false) => arrange([['Blue jug',a,'🫗'],['Green jug',b,'🫗'],['Gold jug',c,'🫗']],
  'ml','jugs',reverse ? 'most to least liquid' : 'least to most liquid',reverse);

export const m12 = [
  {
    id:'G2-M12-L01', unitId:'M12', short:'Compare and order weights', title:'Balance the Fruit', type:'math-practice',
    art:['⚖️','🍊','🍎'],
    intro:'Put objects on a balance and see which one goes down. Use scale readings to put the fruit in weight order.',
    model:'Predict which feels heavier, then use a balance to check. Like a seesaw, the heavier side goes down. Equal weights keep it level.',
    guided:[balance(fruit(80,100),1), balance(bags(170,170),2), readingOrder(90,120,100),
      instrument('scale',0,1,5,3,'kg')],
    check:[balance(fruit(130,100),0), readingOrder(80,120,100), weightComparison('80 g','100 g','<'),
      weightComparison('120 g','100 g','>'), weightComparison('100 g','100 g','=')],
    retry:[balance(bags(110,90),0), readingOrder(105,115,95), weightComparison('95 g','105 g','<'),
      weightComparison('115 g','105 g','>'), weightComparison('95 g','95 g','=')],
  },
  {
    id:'G2-M12-L02', unitId:'M12', short:'Estimate and read grams and kilograms', title:'Kitchen Scales', type:'math-practice',
    art:['⚖️','🍏','🎒'],
    intro:'Help in the kitchen. Choose grams or kilograms, set the scale to zero, and record the closest marked reading.',
    model:'Grams are useful for an apple and kilograms for a large bag. A pointer at about 146 g is closest to 145 g when the scale is marked every 5 g.',
    guided:[useGrams('an apple'), useKilograms('a large bag of potatoes'),
      tool('Which is a sensible estimate for the mass of an apple?', '150 g',['5 g','5 kg','150 g'],'Think of how heavy an apple feels in your hand.'),
      scale(125,5,6,146), scale(0,1,6,4,'kg')],
    check:[useKilograms('a heavy bag of flour'), useGrams('a small plum'), scale(75,5,6,92),
      readingOrder(95,85,110), weightComparison('2 kg','1 kg','>')],
    retry:[useKilograms('a sack of rice'), useGrams('a single strawberry'), scale(100,10,5,128),
      readingOrder(135,115,145), weightComparison('3 kg','5 kg','<')],
  },
  {
    id:'G2-M12-L03', unitId:'M12', short:'Measure capacity with equal cups', title:'Fill the Buckets', type:'math-practice',
    art:['🪣','🫙','🥣'],
    intro:'Pick one cup as your measure. Pour equal cupfuls and find which container holds more.',
    model:'Capacity is how much a container can hold. A wide tub may hold more than a tall jar. Fill both with the same cup, to the same level each time.',
    guided:[cupTool, capacity(3,5,4), capacityReason],
    check:[cupTool, capacity(2,4,3), capacityReason],
    retry:[tool('What should you use to compare how much a tin and a bucket hold?', 'The same cup',
      ['The same cup','A centimetre ruler','A thermometer'],'Use a cup to pour the same amount each time.'), capacity(3,5,2), capacityReason],
  },
  {
    id:'G2-M12-L04', unitId:'M12', short:'Read millilitres and litres', title:'Mix the Juice', type:'math-practice',
    art:['🫗','🧃','🥤'],
    intro:'Make juice for a toy party. Read the measuring jug and compare the amount in each container.',
    model:'Millilitres tell how much liquid is in a small container. One litre is 1,000 millilitres. Read the line at eye level where the liquid meets the markings.',
    guided:[useLitres('how much a large bottle holds'), useMillilitres('how much a small cup holds'),
      tool('Which would help you measure 250 ml of juice?', 'Measuring jug',['Tape measure','Measuring jug','Balance'],'Choose a jug with millilitre marks.'),
      jug(50,250,50), liquids(150,250,200), capacityComparison('1 l','1,000 ml','=')],
    check:[useMillilitres('how much a teacup holds'), useLitres('how much a large bucket holds'), jug(100,310),
      liquids(500,250,400), record('One litre is how many millilitres?',1000,'One litre is a thousand millilitres.'), capacityComparison('750 ml','1 l','<')],
    retry:[useMillilitres('how much a juice box holds'), useLitres('how much a large watering can holds'), jug(100,395),
      liquids(300,600,450,true), capacityComparison('900 ml','1 l','<'), capacityComparison('1,000 ml','1 l','=')],
  },
  {
    id:'G2-M12-L05', unitId:'M12', short:'Estimate and read degrees Celsius', title:'Weather Watch', type:'math-practice',
    art:['🌡️','☀️','🧊'],
    intro:'Read a thermometer for a fridge, a room and a warm day. Look for the mark closest to the top of the coloured line.',
    model:'Temperature tells how warm or cold something is. Read the unit °C as degrees Celsius. A line at 21 °C is nearer 20 °C than 25 °C when the marks are five degrees apart.',
    guided:[thermometerTool, celsius, roomEstimate, temperature(0,1,4,1), temperature(18,1,21,1),
      temperature(10,5,31,5), temperature(10,5,21)],
    check:[thermometerTool, celsius, roomEstimate, temperature(10,5,23), warmer(18,23)],
    retry:[thermometerTool, celsius, temperature(15,5,29), warmer(17,26)],
  },
];
