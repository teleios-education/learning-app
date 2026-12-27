const cut=(shape,correct,fold=false)=>({kind:'cut',shape,correct,fold});
const set=(count,item)=>({kind:'set',count,item});
const strip=(length,correct)=>({...cut('ribbon',correct),length});
const notation=(parts,shape)=>({kind:'notation',parts,shape});
const pattern=start=>({kind:'pattern',start});

export const quarterQuest={
  id:'M07-L033',title:'Quarter Quest',short:'Quarter Quest',type:'quarters',art:['🗺️','🧭','🪙'],
  intro:'Fold a square map in half. Fold it in half again.',
  model:'Open the map. There are four equal parts. Each part is one quarter.',
  teaching:[
    {scene:'square',title:'A treasure map for four',text:'Four friends want equal pieces of this square map. I fold the map in half so the sides match.'},
    {scene:'twice',title:'Fold it again',text:'Now I fold the top down to meet the bottom. All four layers fit on top of each other.'},
    {scene:'open',title:'Open the map',text:'I see four parts of the same size. Each part is one quarter. I colour one quarter purple.'},
    {scene:'turn',title:'Turn the map',text:'I turn the map to the right. The purple piece moves. It is still one of four equal parts, so it is still a quarter.'},
    {scene:'unequal',title:'Are these quarters?',text:'I see four strips, but one is wider than the others. They are not quarters. All four strips must be the same size.'},
    {scene:'equal',title:'Four equal strips',text:'Now the strips match. Each strip is a quarter. I can make quarters with straight strips or with four little squares.'},
  ],
  guided:[cut('map',1,true),cut('paper',0)],
  check:[cut('square',0),cut('paper',1),cut('cake',1)],
  retry:[cut('map',1),cut('ribbon',0),cut('circle',0)],
};

export const fourPieces={
  id:'M07-L057',title:'Four Equal Pieces',short:'Four Equal Pieces',type:'quarters',art:['🍊','🎀','¼'],
  intro:'Share 12 buttons equally among four friends.',
  model:'Each friend gets 3 buttons. One quarter of 12 is 3.',
  teaching:[
    {scene:'share',title:'A button for each friend',text:'I give each of 4 friends one button at a time. After 3 turns, all 12 buttons are shared. One group of 3 is a quarter of 12.'},
    {scene:'double',title:'Put two shares together',text:'I put two groups together. 3 and 3 make 6. The other two groups also have 6. Two quarters make one half.'},
    {scene:'strip',title:'Half a ribbon',text:'I cut a ribbon into 4 equal parts. Each part has 2 squares. Two parts have 4 squares. That is half of all 8 squares.'},
    {scene:'fruit',title:'One whole orange',text:'I cut an orange in half. I cut each half in half again. I have 4 equal pieces. I can put them back together to make one orange.'},
    {scene:'bottom',title:'Count all the equal parts',text:'Look at the bottom number. It is called the denominator. The 2 means two equal parts. The 4 means four equal parts.'},
    {scene:'top',title:'Count the parts we chose',text:'The top number is called the numerator. The 1 means we chose one part. One out of two is a half. One out of four is a quarter.'},
    {scene:'pattern',title:'Follow the purple piece',text:'Each turn moves the purple piece one corner to the right, like the hands of a clock. It goes from the top left to the top right, then to the bottom right.'},
  ],
  guided:[set(12,'button'),strip(8,0),cut('orange',1),notation(2,'square'),notation(4,'circle'),pattern(0)],
  check:[strip(12,1),cut('circle',1),cut('lime',0),set(12,'counter'),notation(4,'square'),pattern(1)],
  retry:[strip(16,0),cut('square',0),cut('orange',1),set(8,'counter'),notation(4,'cake'),pattern(2)],
};
