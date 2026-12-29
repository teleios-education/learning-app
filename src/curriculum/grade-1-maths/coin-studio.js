const teach=(title,text,scene)=>({title,text,scene});
const identify=(value,choices,back=false,angle=0)=>({kind:'identify',value,choices,back,angle,
  prompt:back?'Turn the coin over. Which label shows its value?':'Which label shows the value of this coin?'});
const trace=(value,paper,choices)=>({kind:'trace',value,paper,choices,
  prompt:'Trace the edge of the coin on the '+paper+' paper. Start at the dot.'});

const readNote=(value,choices,faces,options={})=>({kind:'note',value,choices,faces:faces??[],match:!!faces,back:true,...options,
  prompt:options.flip?'Tap Turn over. Then choose the value of the note.':options.back===false?'Say the value of this note. Choose its label.':'Look at the back of the note. How much is it worth? Choose its label.'});
const trade=(from,start,required,choices,prompt)=>({kind:'trade',from,start,required,choices,prompt,value:from.reduce((a,b)=>a+b,0)});

export const detective={
  id:'M11-L065',title:'Coin and Note Detective',short:'Coin and Note Detective',type:'coin-studio',art:['🪙','🔎','🖍️'],
  intro:'We pay for things with money.',model:'Let’s look at Nigerian coins and notes.',
  teaching:[
    teach('Money in Nigeria','We pay for things with money. In Nigeria we use naira and kobo. This coin says 50 kobo. We can write it as 50k.',{coin:'50k',label:'50k = 50 kobo'}),
    teach('Two sides, one coin','Will the coin still be worth 10 kobo if we turn it over? Tap Turn over to see the other side.',{coin:'10k',label:'10k = 10 kobo',flip:true}),
    teach('Look for the word','Both coins show 1. Look below the first 1 for kobo. Look above the other 1 for naira. We write one kobo as 1k and one naira as ₦1.',{pair:['1k','₦1']}),
    teach('One or two naira?','Look for the big number. The coin with a 2 is worth two naira. We write it as ₦2. The size of the picture can trick us.',{pair:['₦1','₦2']}),
    teach('How much is one naira?','One naira is worth 100 kobo. Two 50 kobo coins together are worth one naira.',{left:['50k','50k'],right:['₦1']}),
    teach('Trace and label','Watch the pencil draw around the coin. That’s tracing! We lift the coin and write 50k inside. That means fifty kobo.',{traceLesson:true}),
    teach('Look at the edge','The 10 kobo coin has small corners. Follow the edge past each corner. Then choose the 10k label.',{outline:'10k'}),
    teach('Meet the notes','A note is a flat piece of money. This one is worth five naira. Tap Turn over. The picture changes. The value stays the same.',{notes:[5]}),
    teach('Look for the number','This note is worth ten naira. The coin is worth ten kobo. Now tap ₦20. Find 20 on both sides of the note.',{notes:[10,20],compare:true}),
  ],
  guided:[identify('1k',['₦1','1k']),identify('₦1',['₦1','1k']),identify('10k',['1k','50k','10k'],true),
    identify('50k',['50k','10k','₦2']),identify('₦2',['₦1','₦2']),trace('₦2','brown',['₦1','₦2']),trace('₦2','white',['₦2','₦1']),
    readNote(10,['10k','₦10'],[20,10],{flip:true}),{kind:'note',value:20,choices:[10,20],select:true,prompt:'Which note is worth twenty naira? Choose it.'},readNote(5,['₦10','₦5'],null,{back:false})],
  check:[identify('₦2',['₦1','1k','₦2'],false,9),identify('1k',['1k','₦1','10k'],false,-12),
    identify('50k',['10k','50k','1k'],true),identify('₦1',['1k','10k','₦1'],false,12),identify('10k',['10k','1k','50k'],false,-9),
    trace('10k','brown',['1k','10k','50k']),trace('10k','white',['50k','1k','10k']),
    readNote(20,['₦5','₦20','₦10'],[20,5,10]),readNote(5,['₦10','₦20','₦5'],[10,5,20]),readNote(10,['₦10','10k','₦20'],[5,20,10])],
  retry:[identify('₦2',['₦2','₦1','50k'],true,-10),identify('1k',['10k','₦1','1k'],true,8),
    identify('50k',['50k','1k','10k'],false,-8),identify('₦1',['₦2','₦1','1k'],true,-10),identify('10k',['1k','10k','₦1'],true,12),
    trace('50k','brown',['50k','10k']),trace('50k','white',['10k','50k']),
    readNote(20,['₦20','₦10'],[5,20],{back:false}),readNote(5,['₦5','₦20'],[5,10],{back:false}),readNote(10,['10k','₦10'],[10,20],{back:false})],
};

const build=(amount,token,ways=1)=>({kind:'build',amount,token,ways,
  prompt:ways===2?'A toy costs '+amount+' kobo in our play shop. Put the exact price in the first wallet.':
    'Make '+amount+' kobo using '+token+' kobo coins.'});
const swap=(from,to,choices)=>({kind:'swap',from,to,choices,prompt:'Look at the top wallet. Which wallet below has the same amount of money?'});
export const exchanges={
  id:'M11-L111',title:'Same Money, Different Ways',short:'Same Money, Different Ways',type:'coin-studio',art:['👛','🪙','👛'],
  intro:'Let’s swap coins and notes.',model:'We can swap money and keep the same value.',
  teaching:[
    teach('Ada and Tobi','We use play coins in our pretend shop. The 5 kobo coin is from long ago. Who has more money?',{left:['10k'],right:['5k','5k'],guess:true}),
    teach('A fair swap','Ada has 10 kobo. Tobi has 5 kobo and 5 kobo. That makes 10 kobo too! Take away one coin from Tobi. What changes?',{left:['10k'],right:['5k','5k'],remove:true}),
    teach('Five little ones','Count five 1 kobo coins. They are worth the same as one 5 kobo coin.',{left:['5k'],right:Array(5).fill('1k')}),
    teach('Two ways to make 10','Both wallets have 10 kobo. Tap Swap to trade one 10 kobo coin for two 5 kobo coins. What stays the same?',{left:['10k'],right:['10k'],trade:true}),
    teach('Make one naira','Two 50 kobo coins make 100 kobo. That is one naira. You can swap them either way.',{left:['50k','50k'],right:['₦1']}),
    teach('Make two naira','One naira and one more naira make two naira. You can swap one 2 naira coin for two 1 naira coins.',{left:['₦2'],right:['₦1','₦1']}),
    teach('Swap small notes','Two five naira notes make ten naira. Tap Swap to see. Now choose ₦20. How many ten naira notes will you get?',{notes:[10,20],exchange:true}),
    teach('Make fifty naira','This note is worth fifty naira. Turn it over to see the back. Tap Swap. Count twenty, forty, fifty. Two twenties and a ten make fifty naira.',{notes:[50],exchange:true}),
    teach('Make one hundred naira','Two fifty naira notes make one hundred naira. Tap Swap to see. Tap Other design to see another hundred naira note.',{notes:[100],exchange:true}),
  ],
  guided:[build(5,1),build(10,5),build(15,null,2),swap(['₦1'],['50k','50k'],[['50k'],['50k','50k']]),
    swap(['₦2'],['₦1','₦1'],[['₦1','₦1'],['₦1']]),
    trade([20],[],[10,10],[5,10],'Make twenty naira with two notes. Tap a note twice or drag it twice.'),
    trade([50],[20,20],[10],[5,10,20],'You have two twenties. Add one note to make fifty naira.'),
    trade([100],[50],[50],[20,50],'You have fifty naira. Which note will make one hundred naira?')],
  check:[build(20,null,2),swap(['50k','50k'],['₦1'],[['₦2'],['1k'],['₦1']]),
    swap(['₦1','₦1'],['₦2'],[['₦1'],['₦2'],['50k']]),
    readNote(50,['₦5','₦50','₦20']),readNote(100,['₦100','₦10','₦50']),
    trade([20,10,20],[],[50],[20,50,100],'Choose one note worth the same as the three notes above.'),
    trade([100],[],[50,50],[10,20,50],'Swap one hundred naira for two notes. Choose both notes.')],
  retry:[build(10,null,2),swap(['₦1'],['50k','50k'],[['50k','50k'],['50k'],['1k']]),
    swap(['₦2'],['₦1','₦1'],[['50k','50k'],['₦1'],['₦1','₦1']]),
    readNote(50,['₦50','₦5'],null,{back:false}),readNote(100,['₦10','₦100'],null,{classic:true}),
    trade([10,20,20],[],[50],[50,10],'Choose one note with the same value as these three notes.'),
    trade([100],[50],[50],[50,10,20],'One fifty is here. Finish the swap for one hundred naira.')],
};
