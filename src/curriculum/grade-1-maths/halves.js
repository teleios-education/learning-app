const cut=(shape,position,axis='vertical',fold=false)=>({kind:'cut',shape,position,axis,fold});
const share=(count,item)=>({kind:'share',count,item});
const ribbon=length=>({kind:'ribbon',length});
const symbol=(count,item)=>({...share(count,item),symbol:true});

export const halfWhole={
  id:'M07-L032',title:'Half of a whole',short:'Half of a whole',type:'halves',art:['🍕','📄','🍇'],
  intro:'Two friends share 8 grapes equally.',
  model:'Each friend gets 4 grapes. Each friend has half of the grapes.',
  teaching:[
    {scene:'grapes',title:'A snack for two',text:'I share 8 grapes between 2 friends. I give one to each friend until none are left. Each friend gets 4. That is half of 8.'},
    {scene:'whole',title:'One whole cake',text:'Now I have one paper cake. The whole cake means all of it. I want to give both friends the same amount.'},
    {scene:'fold',title:'Make the edges meet',text:'I fold the paper cake down the middle. One side fits exactly on top of the other. The two sides are equal.'},
    {scene:'shade',title:'One half',text:'I open the cake and colour one side. The two pieces are the same size. Each piece is one half.'},
    {scene:'uneven',title:'Is this fair?',text:'Look at this cut. One piece is bigger. These two pieces are not halves. I need to cut through the middle.'},
    {scene:'join',title:'Make it whole again',text:'I move the cut to the middle. Now the pieces match. I put the two halves together to make one whole cake.'},
  ],
  guided:[cut('pizza',0,'vertical',true),share(6,'grape')],
  check:[cut('paper',1,'horizontal'),cut('pizza',2),share(8,'berry')],
  retry:[cut('circle',2),cut('cake',0,'horizontal'),share(4,'grape')],
};

export const halfwayHelpers={
  id:'M07-L056',title:'Halfway Helpers',short:'Halfway Helpers',type:'halves',art:['🎀','🍊','🔵'],
  intro:'I share 8 buttons equally between 2 plates.',
  model:'One plate holds 4 buttons. Half of 8 is 4.',
  teaching:[
    {scene:'buttons',title:'Half the buttons',text:'I put 8 buttons on 2 plates. I give each plate 4. One plate holds half of the buttons.'},
    {scene:'bottom',title:'Look at the bottom number',text:'We write one half like this. The 2 at the bottom tells us there are two equal parts. Both plates have the same number of buttons.'},
    {scene:'top',title:'Look at the top number',text:'The 1 at the top tells us to choose one part. I choose one plate. Its 4 buttons are half of all 8 buttons.'},
    {scene:'fruit',title:'Half an orange',text:'I cut an orange through the middle. Both pieces are the same size. Either piece is half of the orange.'},
    {scene:'strip',title:'Find the middle',text:'I fold a ribbon so the ends meet. It is 6 squares long. The fold is 3 squares from each end. I put a flag there.'},
    {scene:'off',title:'Check both sides',text:'On this longer ribbon I see 3 squares on one side and 5 on the other. My flag is too far to the left.'},
    {scene:'match',title:'Two ways to see half',text:'I move the flag one square to the right. Now I see 4 squares on each side. Half of 8 squares is 4, just like half of 8 buttons.'},
  ],
  guided:[symbol(8,'button'),cut('orange',1,'vertical',true),ribbon(6)],
  check:[cut('square',0,'horizontal'),cut('orange',2,'horizontal'),ribbon(8),symbol(10,'counter')],
  retry:[cut('circle',1),cut('lime',0),ribbon(10),symbol(6,'counter')],
};
